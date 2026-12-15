"""Lokale HTTP-Simulation, ausdrücklich kein echter Ollama-Modelltest."""
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import threading
import unittest
from contextlib import contextmanager
from george.core import run
from george.providers import (OllamaProvider, ModelRequest, ModelTimeout,
                              ModelCancelled, InvalidModelResponse, ModelError)


@contextmanager
def server(body, status=200, delay=0):
    captured = []
    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass
        def do_POST(self):
            captured.append((self.path, json.loads(self.rfile.read(int(self.headers['Content-Length'])))))
            threading.Event().wait(delay)
            try:
                self.send_response(status)
                self.end_headers()
                self.wfile.write(body)
            except (BrokenPipeError, ConnectionResetError):
                pass
    http = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
    thread = threading.Thread(target=http.serve_forever, daemon=True)
    thread.start()
    try:
        yield f'http://127.0.0.1:{http.server_port}', captured
    finally:
        http.shutdown()
        http.server_close()
        thread.join()


class TransportTests(unittest.TestCase):
    def test_chat_payload_and_completion(self):
        data = dict(done=True, model='installed-model', message=dict(content='Antwort'))
        with server(json.dumps(data).encode()) as (url, calls):
            result = OllamaProvider('chosen-model', base_url=url).generate(ModelRequest(
                [dict(role='user', content='Synthetischer Text')], format_schema={'type': 'object'}))
        self.assertEqual(result.content, 'Antwort')
        self.assertEqual(calls[0][0], '/api/chat')
        self.assertEqual(calls[0][1]['model'], 'chosen-model')
        self.assertEqual(calls[0][1]['format'], {'type': 'object'})
        self.assertFalse(calls[0][1]['stream'])
        self.assertEqual(len(calls), 1)

    def test_http_and_malformed_ollama(self):
        bad = [b'not-json', b'[]', b'{}', json.dumps(dict(done=False)).encode(),
               json.dumps(dict(done=True, model='m', message=dict(content=''))).encode(),
               json.dumps(dict(done=True, model='m', message=dict(thinking='nur intern'))).encode(),
               json.dumps(dict(done=True, done_reason='length', model='m', message=dict(content='Teil'))).encode()]
        for body in bad:
            with self.subTest(body=body), server(body) as (url, _):
                with self.assertRaises(InvalidModelResponse):
                    OllamaProvider('m', base_url=url).generate(ModelRequest([]))
        with server(b'private server error', status=503) as (url, _):
            with self.assertRaises(ModelError) as error:
                OllamaProvider('m', base_url=url).generate(ModelRequest([]))
            self.assertNotIn('private', str(error.exception))

    def test_timeout_and_inflight_cancel(self):
        with server(b'{}', delay=.4) as (url, _):
            with self.assertRaises(ModelTimeout):
                OllamaProvider('m', base_url=url).generate(ModelRequest([], timeout_seconds=.05))
        cancel = threading.Event()
        with server(b'{}', delay=.4) as (url, _):
            timer = threading.Timer(.05, cancel.set)
            timer.start()
            try:
                with self.assertRaises(ModelCancelled):
                    OllamaProvider('m', base_url=url).generate(ModelRequest([], timeout_seconds=2), cancel)
            finally:
                timer.join()

    def test_remote_and_bad_addresses_rejected(self):
        for url in ('https://127.0.0.1:11434', 'http://example.org:11434',
                    'http://user:password@localhost', 'http://localhost/api', 'http://localhost?q=1'):
            with self.assertRaises(ValueError):
                OllamaProvider('m', base_url=url)
        remote = OllamaProvider('m', base_url='http://example.org', allow_remote=True)
        r = dict(version=1, assistant='GEORGE', task='summary', instruction='Zusammenfassen', scope='free', sources=[])
        with self.assertRaises(ValueError):
            run(r, remote)


if __name__ == '__main__':
    unittest.main()
