"""Validate the active CI graph and reject native build/release paths."""
from pathlib import Path
import re
import sys

import yaml


def validate(root):
    errors = []
    workflows = root / '.github/workflows'
    native = re.compile(
        r'windows-(?:latest|20\d\d)|\bcargo\s+(?:build|test)|\bcmake\b|\bctest\b|'
        r'\bwindeployqt\b|\btauri\s+build|playwright\.tauri|'
        r'desktop-tauri/(?:stage|src-tauri)|publish-release\.py|'
        r'\bSTROMSCRIPT[^\s]*Windows[^\s]*\.zip', re.I)
    active = sorted([*workflows.glob('*.yml'), *workflows.glob('*.yaml')])
    if not active:
        errors.append('No active workflows found')
    for path in active:
        try:
            data = yaml.safe_load(path.read_text())
            assert isinstance(data, dict) and isinstance(data.get('jobs'), dict)
        except Exception as exc:
            errors.append(f'{path.name}: invalid workflow: {exc}')
            continue
        jobs = data['jobs']
        for name, job in jobs.items():
            if not isinstance(job, dict):
                errors.append(f'{path.name}/{name}: invalid job')
                continue
            deps = job.get('needs', [])
            if isinstance(deps, str):
                deps = [deps]
            for dep in deps:
                if dep not in jobs:
                    errors.append(f'{path.name}/{name}: missing dependency {dep}')
            # Check execution-bearing fields; historical prose is not executable.
            for field in [job.get('runs-on', ''), job.get('env', {}), job.get('steps', [])]:
                if native.search(str(field)):
                    errors.append(f'{path.name}/{name}: native Windows build/test/release path')
            for ref in re.findall(r'needs\.([a-zA-Z0-9_-]+)\.', str(job)):
                if ref not in deps:
                    errors.append(f'{path.name}/{name}: undeclared needs reference {ref}')
            for entry in [job, *job.get('steps', [])]:
                uses = entry.get('uses', '')
                if uses.startswith('./.github/workflows/') and not (root/uses[2:]).is_file():
                    errors.append(f'{path.name}/{name}: missing reusable workflow {uses}')
        if path.name == 'web-pages.yml':
            # main is an older product. Only the published branch may auto-deploy.
            events = data.get('on', data.get(True, {}))
            branches = events.get('push', {}).get('branches', [])
            if branches != ['feature/web-workplace-publication']:
                errors.append('web-pages.yml: unexpected publication branch')
            if set(jobs.get('deploy', {}).get('needs', [])) != {'build', 'browser-suite', 'finish', 'restore', 'browser-all-zooms'}:
                errors.append('web-pages.yml: deployment must depend on Web qualification only')
            # The split suite stays complete: both engines, every part, and no
            # publication from a new build without its success.
            suite = jobs.get('browser-suite', {})
            matrix = suite.get('strategy', {}).get('matrix', {})
            parts = matrix.get('part', [])
            if matrix.get('browser') != ['chromium', 'webkit'] or parts != list(range(1, len(parts) + 1)) or not parts \
                    or f'--shard=${{{{ matrix.part }}}}/{len(parts)}' not in str(suite.get('steps', [])):
                errors.append('web-pages.yml: browser suite is incomplete')
            if "needs.browser-suite.result == 'success'" not in str(jobs.get('deploy', {}).get('if', '')):
                errors.append('web-pages.yml: deployment without complete browser suite')
            declared = set(events.get('workflow_dispatch', {}).get('inputs', {}))
            for ref in re.findall(r'inputs\.([a-zA-Z0-9_]+)', path.read_text()):
                if ref not in declared:
                    errors.append(f'web-pages.yml: undeclared input {ref}')
    return errors


if __name__ == '__main__':
    problems = validate(Path(__file__).resolve().parents[1])
    if problems:
        print('\n'.join(problems), file=sys.stderr)
        raise SystemExit(1)
    print('Active workflows: valid job dependencies; no native Windows build or release paths.')
