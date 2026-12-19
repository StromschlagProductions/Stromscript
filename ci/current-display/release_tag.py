"""Bind a DEV release tag to the qualified source, without moving existing tags."""
import json
import re
import subprocess


def _api(repo, endpoint, *, fields=None, run=subprocess.run):
    method = 'POST' if fields is not None else 'GET'
    command = ['gh', 'api', '--include', '--method', method,
               f'repos/{repo}/{endpoint}']
    for key, value in (fields or {}).items():
        command.extend(['--raw-field', f'{key}={value}'])
    response = run(command, capture_output=True, text=True)
    headers, separator, body = response.stdout.replace('\r\n', '\n').partition('\n\n')
    status = re.match(r'^HTTP/\S+ (\d{3})(?:\s|$)', headers)
    if not separator or not status:
        raise RuntimeError(f'GitHub {method}: no verifiable HTTP response; no tag changed')
    code = int(status.group(1))
    try:
        payload = json.loads(body)
    except (ValueError, TypeError) as error:
        raise RuntimeError(f'GitHub {method} HTTP {code}: invalid JSON') from error
    if response.returncode and code < 400:
        raise RuntimeError(f'GitHub {method} HTTP {code}: command failed')
    return code, payload


def _verify(payload, source, tag):
    target = payload.get('object') if isinstance(payload, dict) else None
    if (not isinstance(payload, dict)
            or payload.get('ref') != f'refs/tags/{tag}'
            or not isinstance(target, dict)
            or target.get('type') != 'commit'
            or target.get('sha') != source):
        raise RuntimeError(f'Release tag {tag} does not name the qualified commit; refusing to move it')


def ensure_release_tag(repo, source, *, run=subprocess.run):
    """Create only after confirmed 404; permission/network failures fail closed.

    The caller must first qualify the package and pass its complete source SHA.
    A resumed artifact may have a different source from the workflow checkout.
    """
    if repo != 'StromschlagProductions/Stromscript' or not re.fullmatch(r'[a-f0-9]{40}', source):
        raise ValueError('Expected the STROMSCRIPT repository and a full qualified commit SHA')
    tag = 'v0.6.4-DEV-common-display-' + source[:8]
    endpoint = f'git/ref/tags/{tag}'
    status, payload = _api(repo, endpoint, run=run)
    if status == 200:
        _verify(payload, source, tag)
        return tag
    if status != 404:
        raise RuntimeError(f'Release tag lookup failed (HTTP {status}); no tag created')

    status, payload = _api(repo, 'git/refs', fields={
        'ref': f'refs/tags/{tag}', 'sha': source,
    }, run=run)
    if status == 201:
        _verify(payload, source, tag)
    elif status not in (409, 422):
        raise RuntimeError(f'Release tag creation failed (HTTP {status})')
    # Re-read after creation. Also covers another runner creating the same tag
    # between GET and POST, but never accepts a different commit in that race.
    status, payload = _api(repo, endpoint, run=run)
    if status != 200:
        raise RuntimeError(f'Release tag could not be verified (HTTP {status})')
    _verify(payload, source, tag)
    return tag
