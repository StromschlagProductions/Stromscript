"""Ein JSON-Aufruf über stdin, kein Server und kein automatisches Speichern."""
import argparse
import json
import sys
import threading

from .core import run, TASKS, GUIDES
from .providers import OllamaProvider, ModelError


def main():
    parser = argparse.ArgumentParser(description='GEORGE / STEVEN lokal testen')
    parser.add_argument('--model', help='Bewusst gewähltes, bereits lokal installiertes Ollama-Modell')
    parser.add_argument('--timeout', type=float, default=300)
    parser.add_argument('--text', help='Freier Text für einen direkten Test ohne JSON-Datei')
    parser.add_argument('--task', choices=TASKS, default='summary')
    parser.add_argument('--instruction', default='Untersuche den übergebenen Text für die gewählte Aufgabe.')
    parser.add_argument('--guide', choices=GUIDES)
    parser.add_argument('--script', action='store_true', help='Skripttext ausdrücklich anfordern')
    args = parser.parse_args()
    cancel = threading.Event()
    try:
        if args.text is not None:
            request = dict(version=1, assistant='STEVEN' if args.task == 'audibility' else 'GEORGE',
                           task=args.task, instruction=args.instruction, scope='free',
                           sources=[dict(id='free-text', kind='text', text=args.text)],
                           guide=args.guide, allow_script=args.script)
        else:
            raw = sys.stdin.buffer.read(1_000_001)
            if len(raw) > 1_000_000:
                raise ValueError('Anfrage zu groß')
            request = json.loads(raw)
        provider = OllamaProvider(args.model) if args.model else None
        result = run(request, provider, cancel=cancel, timeout_seconds=args.timeout)
        print(json.dumps({'ok': True, 'result': result}, ensure_ascii=False))
        return 0
    except KeyboardInterrupt:
        cancel.set()
        print(json.dumps({'ok': False, 'error': 'cancelled'}, ensure_ascii=False))
        return 130
    except (ValueError, TypeError, KeyError, ModelError, OSError):
        # Keine Prompts, Antworttexte oder Dateinamen in Fehlerprotokollen.
        print(json.dumps({'ok': False, 'error': 'invalid_request_or_model_failure'}, ensure_ascii=False))
        return 1


if __name__ == '__main__':
    sys.exit(main())
