import copy
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import threading
import unittest

from george import run, Memory, ConflictError
from george.adapter import sources_from_document
from george.core import TASKS, GUIDES
from george.providers import (FakeProvider, InvalidModelResponse, ModelCancelled,
                              ModelTimeout, ModelError, ModelResponse)

ROOT = Path(__file__).resolve().parents[1]


def request():
    return json.loads((ROOT / 'examples/station.json').read_text(encoding='utf-8'))


def answer():
    return dict(summary='Nuri geht, Ada wartet.', findings=[dict(
        anchor=dict(source_id='u1', quote='Die Warnlampe wird rot.'),
        observation='Die Farbe ist im Hörspiel nicht unmittelbar wahrnehmbar.',
        reason='Die Information steht hier nur in der ungesprochenen Beschreibung.',
        uncertainty='Ein anderes Geräusch könnte sie bereits vermitteln.',
        alternative='Ein Relais könnte aussetzen; die Konsequenz bleibt zu prüfen.')],
        options=[], questions=['Muss der Hörer die Warnstufe jetzt kennen?'], script=None)


class CreativeTests(unittest.TestCase):
    def test_offline_is_honest_and_read_only(self):
        r = request()
        original = copy.deepcopy(r)
        out = run(r)
        self.assertEqual(r, original)
        self.assertEqual(out['mode'], 'rules')
        self.assertIn('keine semantische', out['result']['summary'])
        self.assertEqual(out['result']['findings'][0]['anchor']['source_id'], 'u1')
        self.assertFalse(out['result']['options'])
        self.assertIsNone(out['result']['script'])

    def test_all_tasks_and_optional_guides(self):
        for task in TASKS:
            r = request()
            r.update(assistant='STEVEN' if task == 'audibility' else 'GEORGE', task=task)
            data = answer()
            if task in ('ideas', 'next'):
                data['options'] = [dict(id=str(n), premise=f'Weg {n}', consequence='Andere Folge',
                                        uncertainty='Unbestätigt') for n in range(2)]
            for guide in (None, *GUIDES) if task != 'audibility' else (None,):
                r['guide'] = guide
                out = run(r, FakeProvider([json.dumps(data)]))
                self.assertEqual(out['status'], 'unconfirmed')
                self.assertEqual(out['mode'], 'test-fixture')

    def test_context_manifest_and_separation(self):
        r = request()
        r['context'] = dict(project_id='p', variant_id='nur-traum', revision=4,
                            confirmed=['Ada ist allein.'], interpretations=['Nuri könnte gelogen haben.'],
                            suggestions=['Eine zweite Pumpe erwägen.'])
        r['cards'] = [dict(id='A-test', version=1, principle='Klang trägt Information', risks='Überdeutlichkeit')]
        provider = FakeProvider([json.dumps(answer())])
        out = run(r, provider)
        payload = json.loads(provider.requests[0].messages[1]['content'])
        self.assertEqual(payload['context'], r['context'])
        self.assertEqual(out['manifest']['variant_id'], 'nur-traum')
        self.assertEqual(out['manifest']['revision'], 4)
        self.assertEqual(out['manifest']['cards'], [dict(id='A-test', version=1)])
        self.assertEqual(out['manifest']['source_ids'], ['s1', 'a1', 'd1', 'u1', 'd2'])

    def test_context_never_silently_truncated(self):
        p = FakeProvider([])
        with self.assertRaises(ValueError):
            run(request(), p, max_context_chars=30)
        self.assertEqual(p.requests, [])

    def test_untrusted_or_malformed_response_rejected(self):
        invalid = [None, [], {}, 'Skripttext', {**answer(), 'confirmed': ['neuer Kanon']}]
        wrong_quote = answer()
        wrong_quote['findings'][0]['anchor']['quote'] = 'Nicht vorhanden'
        wrong_source = answer()
        wrong_source['findings'][0]['anchor']['source_id'] = 'anderes-projekt'
        script = {**answer(), 'script': 'ADA: Neuer Text.'}
        empty_uncertainty = answer()
        empty_uncertainty['findings'][0]['uncertainty'] = ''
        for data in [*invalid, wrong_quote, wrong_source, script, empty_uncertainty]:
            with self.subTest(data=data), self.assertRaises(InvalidModelResponse):
                run(request(), FakeProvider([json.dumps(data)]))
        with self.assertRaises(InvalidModelResponse):
            run(request(), FakeProvider(['kein JSON']))

    def test_script_requires_explicit_request(self):
        r = request()
        r['allow_script'] = True
        data = {**answer(), 'script': 'SFX: Tür fällt ins Schloss.'}
        self.assertEqual(run(r, FakeProvider([json.dumps(data)]))['result']['script'], data['script'])

    def test_few_separate_options(self):
        r = request()
        r.update(assistant='GEORGE', task='next')
        data = answer()
        option = dict(id='a', premise='Die Pumpe stoppt.', consequence='Ada muss handeln.', uncertainty='Idee')
        for options in ([], [option], [option, option], [dict(option, id=str(n)) for n in range(4)]):
            data['options'] = options
            with self.assertRaises(InvalidModelResponse):
                run(r, FakeProvider([json.dumps(data)]))

    def test_failure_does_not_change_request(self):
        r = request()
        original = copy.deepcopy(r)
        for error in (ModelTimeout('timeout'), ModelError('offline'), ModelCancelled('cancel')):
            with self.assertRaises(type(error)):
                run(r, FakeProvider([error]))
            self.assertEqual(r, original)
        cancel = threading.Event()
        cancel.set()
        with self.assertRaises(ModelCancelled):
            run(r, cancel=cancel)
        for timeout in (0, float('nan'), float('inf'), -1):
            with self.assertRaises(ValueError):
                run(r, timeout_seconds=timeout)

    def test_late_cancel_discards_answer(self):
        cancel = threading.Event()
        class Late(FakeProvider):
            def generate(self, request, event=None):
                cancel.set()
                return ModelResponse(json.dumps(answer()), 'test')
        with self.assertRaises(ModelCancelled):
            run(request(), Late([]), cancel=cancel)

    def test_invalid_requests(self):
        for patch in (dict(allow_script='true'), dict(sources=[{}, {}]), dict(assistant='OTHER'),
                      dict(guide='mandatory'), dict(scope='unknown'), dict(context={}), dict(task='dialogue')):
            with self.assertRaises(ValueError):
                run({**request(), **patch})

    def test_cli_no_leaks(self):
        out = subprocess.run([sys.executable, '-m', 'george'], input=json.dumps(request()),
                             text=True, capture_output=True, cwd=ROOT)
        self.assertEqual(out.returncode, 0)
        self.assertTrue(json.loads(out.stdout)['ok'])
        bad = subprocess.run([sys.executable, '-m', 'george'], input='private-invalid-JSON',
                             text=True, capture_output=True, cwd=ROOT)
        self.assertEqual(bad.returncode, 1)
        self.assertNotIn('private', bad.stdout + bad.stderr)
        self.assertFalse(json.loads(bad.stdout)['ok'])

    def test_read_only_document_adapter(self):
        doc = dict(format='stromscript', version=2, private='NEVER SEND', blocks=[
            dict(id='s1', kind=0, runs=[['NACHT', False, False]]),
            dict(id='d1', kind=3, runs=[['Ick ', True, False, True], ['bin hier.', False, False]]),
            dict(id='s2', kind=0, runs=[]), dict(id='d2', kind=3, runs=[['Morgen.', False, False]])])
        original = copy.deepcopy(doc)
        self.assertEqual([s['id'] for s in sources_from_document(doc, scene_id='s1')], ['s1', 'd1'])
        self.assertEqual(sources_from_document(doc, selection=('d1', 4, 7))[0]['text'], 'bin')
        self.assertNotIn('NEVER SEND', json.dumps(sources_from_document(doc)))
        self.assertEqual(doc, original)
        for selection in (('d1', -1, 4), ('missing', 0, 1), ('d1', 0, 100)):
            with self.assertRaises(ValueError):
                sources_from_document(doc, selection=selection)


class MemoryTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.path = Path(self.temp.name) / 'memory.sqlite3'
        self.m = Memory(self.path)
        self.m.create('project')
        self.snapshot = dict(confirmed=['Nuri ist gegangen.'], interpretations=['Ada fürchtet sich.'],
                             suggestions=['Ein fernes Horn erwägen.'])

    def tearDown(self):
        self.temp.cleanup()

    def test_explicit_approval_restart_and_variant_isolation(self):
        self.m.create('other')
        self.m.fork('project', 'main', 'alternative', expected_revision=0)
        p = self.m.propose('project', 'main', 0, self.snapshot)
        self.assertEqual(self.m.context('project', 'main')['confirmed'], [])
        self.assertEqual(self.m.proposal(p)['snapshot'], self.snapshot)
        with self.assertRaises(ValueError):
            self.m.approve(p, project_id='project', variant_id='main', approved_by='Autor')
        with self.assertRaises(ValueError):
            self.m.approve(p, project_id='other', variant_id='main', approved_by='Autor', explicit_approval=True)
        self.m.approve(p, project_id='project', variant_id='main', approved_by='Autor', explicit_approval=True)
        reopened = Memory(self.path)
        self.assertEqual(reopened.context('project', 'main')['confirmed'], self.snapshot['confirmed'])
        self.assertEqual(reopened.context('project', 'alternative')['confirmed'], [])
        self.assertEqual(reopened.context('other', 'main')['confirmed'], [])
        self.assertEqual(reopened.proposal(p)['approved_by'], 'Autor')
        with self.assertRaises(ConflictError):
            self.m.approve(p, project_id='project', variant_id='main', approved_by='Autor', explicit_approval=True)

    def test_stale_proposals_and_scope_are_rejected(self):
        p1 = self.m.propose('project', 'main', 0, self.snapshot)
        p2 = self.m.propose('project', 'main', 0, dict(confirmed=['Andere Wahrheit'], interpretations=[], suggestions=[]))
        self.m.approve(p1, project_id='project', variant_id='main', approved_by='Autor', explicit_approval=True)
        with self.assertRaises(ConflictError):
            self.m.approve(p2, project_id='project', variant_id='main', approved_by='Autor', explicit_approval=True)
        with self.assertRaises(ConflictError):
            self.m.fork('project', 'main', 'stale', expected_revision=0)
        with self.assertRaises(ConflictError):
            self.m.propose('project', 'main', 0, self.snapshot)
        self.assertEqual(self.m.context('project', 'main')['confirmed'], self.snapshot['confirmed'])


if __name__ == '__main__':
    unittest.main()
