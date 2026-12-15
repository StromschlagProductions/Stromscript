"""Synthetische HTTP-/UI-Simulationen; kein Modell wird ausgeführt."""
from contextlib import contextmanager
import json
import gc
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import os
import threading
import time
import unittest
from george.providers import ModelError, ModelCancelled, ModelTimeout, InvalidModelResponse
from george.test_access import EXAMPLES, LocalService, Jobs, make_request, format_result, error_message


def model_answer():
    return dict(summary='Die Warnung wird nur visuell beschrieben.', findings=[dict(
        anchor=dict(source_id='eingabe', quote='SAUERSTOFF NOCH 30 SEKUNDEN'),
        observation='Die Warnung steht auf einem lautlosen Bildschirm.',
        reason='Der Hörer erhält hier keinen akustischen Hinweis.',
        uncertainty='Ein anderes Signal ist im Ausschnitt nicht beschrieben.',
        alternative='Ein stockender Atemluftstrom könnte die Gefahr vorbereiten.')],
        options=[], questions=['Soll der Hörer die Gefahr vor den Figuren erkennen?'], script=None)


@contextmanager
def simulated_ollama():
    state = dict(calls=[], names=['synthetisch-b:latest', 'synthetisch-a:latest'], status=200,
                 chat_status=200, delay=0, malformed=False)
    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass
        def do_GET(self):
            state['calls'].append(('GET', self.path, None))
            self.send_response(state['status'])
            self.end_headers()
            self.wfile.write(json.dumps(dict(models=[dict(name=n) for n in state['names']])).encode())
        def do_POST(self):
            payload = json.loads(self.rfile.read(int(self.headers['Content-Length'])))
            state['calls'].append(('POST', self.path, payload))
            threading.Event().wait(state['delay'])
            data = dict(done=True, model=payload['model'], message=dict(
                content='ungültig' if state['malformed'] else json.dumps(model_answer())))
            try:
                self.send_response(state['chat_status'])
                self.end_headers()
                self.wfile.write(json.dumps(data).encode())
            except (BrokenPipeError, ConnectionResetError):
                pass
    server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        yield LocalService(f'http://127.0.0.1:{server.server_port}'), state
    finally:
        server.shutdown()
        server.server_close()
        thread.join()


class AccessTests(unittest.TestCase):
    def test_examples_are_ready_without_metadata(self):
        self.assertEqual(len(EXAMPLES), 3)
        for e in EXAMPLES:
            request = make_request(e.text, '', e.task)
            self.assertFalse(request['allow_script'])
            self.assertNotIn('context', request)
            self.assertEqual(request['sources'][0]['text'], e.text)
        self.assertIn('Ick', EXAMPLES[0].text)
        self.assertIn('nicht anders erfahren', EXAMPLES[1].text)
        self.assertIn('einzige Warnsignal', EXAMPLES[2].text)
        with self.assertRaises(ValueError):
            make_request(' ', '', 'dialogue')

    def test_models_and_generation_reuse_transport(self):
        with simulated_ollama() as (service, state):
            cancel = threading.Event()
            names = service.models(cancel)
            self.assertEqual(names, ['synthetisch-a:latest', 'synthetisch-b:latest'])
            self.assertEqual(state['calls'], [('GET', '/api/tags', None)])
            result = service.review(make_request(EXAMPLES[2].text, '', 'audibility'), names[1], cancel)
            self.assertEqual(state['calls'][-1][2]['model'], names[1])
            self.assertEqual(state['calls'][-1][1], '/api/chat')
            rendered = format_result(result)
            for label in ('Textbeleg:', 'Begründung:', 'Unsicherheit:', 'Mögliche Alternative:'):
                self.assertIn(label, rendered)
            self.assertNotIn('source_id', rendered)
            state['status'] = 503
            with self.assertRaises(ModelError):
                service.models(cancel)

    def test_safe_distinct_error_messages(self):
        messages = []
        for error in (ModelCancelled('PRIVATE'), ModelTimeout('PRIVATE'),
                      InvalidModelResponse('PRIVATE'), ModelError('PRIVATE'), ValueError('PRIVATE')):
            messages.append(error_message(error))
        self.assertTrue(all('PRIVATE' not in m for m in messages))
        self.assertEqual(len(set(messages)), 5)

    def test_jobs_cancel_late_answer_and_restart(self):
        jobs = Jobs()
        started, release = threading.Event(), threading.Event()
        def work(cancel):
            started.set()
            release.wait(2)
            return 'späte Antwort'
        self.assertTrue(jobs.start('review', work))
        self.assertTrue(started.wait(1))
        self.assertFalse(jobs.start('review', work))
        jobs.cancel()
        release.set()
        result = self.wait_job(jobs)
        self.assertIsInstance(result[2], ModelCancelled)
        self.assertIsNone(result[1])
        self.assertTrue(jobs.start('review', lambda cancel: 'neu'))
        self.assertEqual(self.wait_job(jobs)[1], 'neu')

    def wait_job(self, jobs):
        deadline = time.monotonic() + 2
        while time.monotonic() < deadline:
            result = jobs.poll()
            if result:
                return result
            threading.Event().wait(.01)
        self.fail('Hintergrundauftrag nicht abgeschlossen')


@unittest.skipUnless(os.name == 'nt' or os.environ.get('DISPLAY'), 'Kein grafischer Bildschirm')
class WindowTests(unittest.TestCase):
    def setUp(self):
        import tkinter as tk
        from george.window import Window
        self.simulation = simulated_ollama()
        self.service, self.state = self.simulation.__enter__()
        self.root = tk.Tk()
        self.window = Window(self.root, self.service)
        self.wait_idle()

    def tearDown(self):
        if not self.window.closed:
            self.window.close()
        self.simulation.__exit__(None, None, None)
        del self.window, self.root
        gc.collect()  # Tk-Objekte ausschließlich im Hauptthread freigeben.

    def wait_idle(self):
        deadline = time.monotonic() + 3
        while self.window.jobs.busy and time.monotonic() < deadline:
            self.root.update()
            threading.Event().wait(.01)
        self.root.update()
        self.assertFalse(self.window.jobs.busy)

    def example(self, index):
        self.window.example.set(EXAMPLES[index].title)
        self.window.examples.event_generate('<<ComboboxSelected>>')
        self.root.update()

    def test_start_typing_examples_model_selection_and_result(self):
        w = self.window
        self.assertTrue(w.models_ready)
        self.assertEqual(w.model.get(), 'synthetisch-a:latest')
        self.assertEqual(self.state['calls'], [('GET', '/api/tags', None)])
        for i in range(3):
            self.example(i)
            self.assertEqual(w.input.get('1.0', 'end-1c'), EXAMPLES[i].text)
            self.assertEqual(w.task.get(), EXAMPLES[i].task)
        w.input.insert('end', '\nSFX: Lüftung stockt.')
        original = w.input.get('1.0', 'end-1c')
        w.model_box.current(1)
        w.question.delete('1.0', 'end')
        w.review_button.invoke()
        self.assertTrue(w.jobs.busy)
        self.wait_idle()
        self.assertEqual(self.state['calls'][-1][2]['model'], 'synthetisch-b:latest')
        self.assertIn('Textbeleg:', w.output.get('1.0', 'end'))
        self.assertIn('Unsicherheit:', w.output.get('1.0', 'end'))
        self.assertEqual(w.input.get('1.0', 'end-1c'), original)
        self.assertIn('abgeschlossen', w.status.get())
        self.assertEqual(len(self.state['calls']), 2)

    def test_connection_error_empty_models_reconnect(self):
        w = self.window
        self.state['status'] = 503
        w.refresh_button.invoke()
        self.wait_idle()
        self.assertFalse(w.models_ready)
        self.assertIn('nicht erreichbar', w.status.get())
        self.assertIn('disabled', w.review_button.state())
        self.state.update(status=200, names=[])
        w.refresh_button.invoke()
        self.wait_idle()
        self.assertIn('keine Modelle', w.status.get())
        self.state['names'] = ['synthetisch-neu:latest']
        w.refresh_button.invoke()
        self.wait_idle()
        self.assertTrue(w.models_ready)
        self.assertEqual(w.model.get(), 'synthetisch-neu:latest')

    def test_cancel_ui_responsive_and_repeat(self):
        w = self.window
        self.example(2)
        self.state['delay'] = .4
        w.review_button.invoke()
        pulse = []
        self.root.after(10, lambda: pulse.append(True))
        self.root.geometry('900x760')
        self.root.update()
        threading.Event().wait(.03)
        self.root.update()
        self.assertTrue(pulse, 'Ereignisschleife muss während Anfrage reagieren')
        w.cancel_button.invoke()
        self.assertIn('Abbruch angefordert', w.status.get())
        self.wait_idle()
        self.assertIn('Abgebrochen', w.status.get())
        self.assertNotIn('Textbeleg:', w.output.get('1.0', 'end'))
        self.state['delay'] = 0
        w.review_button.invoke()
        self.wait_idle()
        self.assertIn('Textbeleg:', w.output.get('1.0', 'end'))

    def test_invalid_and_failed_response_then_retry(self):
        w = self.window
        self.example(2)
        self.state['malformed'] = True
        w.review_button.invoke()
        self.wait_idle()
        self.assertIn('Antwortvertrag', w.status.get())
        self.state.update(malformed=False, chat_status=503)
        w.review_button.invoke()
        self.wait_idle()
        self.assertIn('Ollama', w.status.get())
        self.state['chat_status'] = 200
        w.review_button.invoke()
        self.wait_idle()
        self.assertIn('abgeschlossen', w.status.get())

    def test_close_cancels_and_new_window_starts_empty(self):
        import tkinter as tk
        from george.window import Window
        self.example(2)
        self.state['delay'] = .3
        self.window.review_button.invoke()
        cancel = self.window.jobs.cancel_event
        self.window.close()
        self.assertTrue(cancel.is_set())
        self.root = tk.Tk()
        self.window = Window(self.root, self.service)
        self.wait_idle()
        self.assertEqual(self.window.input.get('1.0', 'end-1c'), '')
        self.assertNotIn('SAUERSTOFF', self.window.output.get('1.0', 'end'))


if __name__ == '__main__':
    unittest.main()
