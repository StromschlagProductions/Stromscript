"""Offline checks: API faults must never become permission to retarget a release."""
import json
import subprocess
import unittest
from unittest.mock import Mock

from release_tag import ensure_release_tag

REPO = 'StromschlagProductions/Stromscript'
SOURCE = '12345678' + 'a' * 32
TAG = 'v0.6.4-DEV-common-display-12345678'


def ref(source=SOURCE, kind='commit'):
    return {'ref': f'refs/tags/{TAG}', 'object': {'type': kind, 'sha': source}}


def response(status, payload, *, returncode=None):
    return subprocess.CompletedProcess([], int(status >= 400) if returncode is None else returncode,
        f'HTTP/2.0 {status} Status\r\nContent-Type: application/json\r\n\r\n{json.dumps(payload)}\n', '')


class ReleaseTagTests(unittest.TestCase):
    def test_existing_correct_tag_is_read_only(self):
        run = Mock(return_value=response(200, ref()))
        self.assertEqual(ensure_release_tag(REPO, SOURCE, run=run), TAG)
        self.assertEqual(run.call_count, 1)
        self.assertIn('GET', run.call_args.args[0])

    def test_missing_tag_is_bound_to_full_qualified_source_and_verified(self):
        run = Mock(side_effect=[response(404, {}), response(201, ref()), response(200, ref())])
        self.assertEqual(ensure_release_tag(REPO, SOURCE, run=run), TAG)
        post = run.call_args_list[1].args[0]
        self.assertIn('POST', post)
        self.assertIn(f'sha={SOURCE}', post)
        self.assertIn(f'ref=refs/tags/{TAG}', post)
        self.assertEqual(run.call_count, 3)
        self.assertFalse(any('PATCH' in call.args[0] or 'DELETE' in call.args[0]
                             for call in run.call_args_list))

    def test_existing_wrong_commit_or_annotated_tag_is_never_changed(self):
        for payload in [ref('b' * 40), ref(kind='tag'), {}, []]:
            with self.subTest(payload=payload):
                run = Mock(return_value=response(200, payload))
                with self.assertRaises(RuntimeError):
                    ensure_release_tag(REPO, SOURCE, run=run)
                self.assertEqual(run.call_count, 1)

    def test_lookup_failures_do_not_create(self):
        for status in (401, 403, 429, 500):
            with self.subTest(status=status):
                run = Mock(return_value=response(status, {}))
                with self.assertRaises(RuntimeError):
                    ensure_release_tag(REPO, SOURCE, run=run)
                self.assertEqual(run.call_count, 1)

    def test_network_failure_does_not_create(self):
        run = Mock(return_value=subprocess.CompletedProcess([], 1, '', 'connection lost'))
        with self.assertRaises(RuntimeError):
            ensure_release_tag(REPO, SOURCE, run=run)
        self.assertEqual(run.call_count, 1)

    def test_malformed_json_does_not_create(self):
        run = Mock(return_value=subprocess.CompletedProcess([], 1, 'HTTP/2.0 404 Error\n\nnot JSON', ''))
        with self.assertRaises(RuntimeError):
            ensure_release_tag(REPO, SOURCE, run=run)
        self.assertEqual(run.call_count, 1)

    def test_failed_command_with_success_headers_does_not_create(self):
        run = Mock(return_value=response(200, ref(), returncode=1))
        with self.assertRaises(RuntimeError):
            ensure_release_tag(REPO, SOURCE, run=run)
        self.assertEqual(run.call_count, 1)

    def test_creation_permission_error_stops(self):
        run = Mock(side_effect=[response(404, {}), response(403, {})])
        with self.assertRaises(RuntimeError):
            ensure_release_tag(REPO, SOURCE, run=run)
        self.assertEqual(run.call_count, 2)

    def test_creation_race_accepts_only_same_commit(self):
        for status in (409, 422):
            with self.subTest(status=status):
                run = Mock(side_effect=[response(404, {}), response(status, {}), response(200, ref())])
                self.assertEqual(ensure_release_tag(REPO, SOURCE, run=run), TAG)

    def test_creation_or_race_with_wrong_commit_stops(self):
        for status in (201, 422):
            with self.subTest(status=status):
                run = Mock(side_effect=[response(404, {}), response(status, ref('b' * 40)),
                                       response(200, ref('b' * 40))])
                with self.assertRaises(RuntimeError):
                    ensure_release_tag(REPO, SOURCE, run=run)

    def test_created_tag_must_be_readable_afterward(self):
        run = Mock(side_effect=[response(404, {}), response(201, ref()), response(404, {})])
        with self.assertRaises(RuntimeError):
            ensure_release_tag(REPO, SOURCE, run=run)

    def test_rejects_abbreviated_source_or_other_repository_before_any_request(self):
        for repo, source in [(REPO, SOURCE[:8]), (REPO, 'x' * 40), ('other/repo', SOURCE)]:
            with self.subTest(repo=repo, source=source):
                run = Mock()
                with self.assertRaises(ValueError):
                    ensure_release_tag(repo, source, run=run)
                run.assert_not_called()


if __name__ == '__main__':
    unittest.main()
