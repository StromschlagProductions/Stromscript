"""Lokale Testwerkstatt: Daten, Hintergrundaufträge und lesbare Ergebnisse."""
import http.client
import json
import queue
import threading
from dataclasses import dataclass

from .core import run
from .providers import (OllamaProvider, ModelError, ModelTimeout, ModelCancelled,
                        InvalidModelResponse)

TASK_LABELS = {
    'GEORGE: Dialog prüfen': 'dialogue',
    'GEORGE: Logik und Figurenwissen prüfen': 'continuity',
    'STEVEN: Hörbarkeit prüfen': 'audibility',
}


@dataclass(frozen=True)
class Example:
    title: str
    task: str
    text: str
    question: str


EXAMPLES = (
    Example('1 · Figurenstimmen und Umgangssprache', 'dialogue',
            'INT. KÜCHE – FRÜHER MORGEN\n'
            'ATMO: Kühlschrankbrummen, eine Uhr tickt.\n'
            'JULE: Nu mach ma halblang. Ick hab bloß den Schlüssel verlegt.\n'
            'DR. REHN: Sie haben den einzigen Zugang zum Archiv verloren. Das ist erheblich.\n'
            'JULE: Verlegt, Herr Doktor. Verloren is erst, wenn ick aufgebe.\n'
            'DR. REHN: Dann beginnen wir mit der letzten gesicherten Beobachtung.\n'
            'JULE: Aufm Küchentisch. Neben deinem kalten Kaffee.\n',
            'Ist der Dialog verständlich? Bewusste Umgangssprache und die unterschiedlichen Stimmen erhalten.'),
    Example('2 · Widerspruch im Figurenwissen', 'continuity',
            'SZENE 1 – KELLER\n'
            'ATMO: Ein Lüfter rauscht.\n'
            'MARA (allein): Der neue Türcode ist sieben-vier-neun. Nur ich kenne ihn.\n'
            'REGIE: Mara notiert den Code und vernichtet den Zettel. Sie teilt ihn niemandem mit.\n'
            'SZENE 2 – VOR DER VERRIEGELTEN TÜR, EINE MINUTE SPÄTER\n'
            'REGIE: Ben kommt zum ersten Mal hierher. Er hat Mara weder gehört noch gesprochen, '
            'keine Nachricht erhalten und den Code nicht anders erfahren.\n'
            'BEN: Sieben-vier-neun. Mara hat den Code eben geändert.\n'
            'SFX: Tastentöne. Die Tür öffnet sich.\n',
            'Prüfe, ob Bens Wissen durch eine Informationsquelle gedeckt ist. Keine neue Erklärung erfinden.'),
    Example('3 · Entscheidende Information nur sichtbar', 'audibility',
            'INT. SCHLEUSENRAUM – NACHT\n'
            'ATMO: Gleichmäßiges Lüfterrauschen.\n'
            'REGIE: Auf dem lautlosen Bildschirm wechselt die Anzeige von GRÜN auf ROT. '
            'Die Meldung lautet: SAUERSTOFF NOCH 30 SEKUNDEN. Dies ist das einzige Warnsignal.\n'
            'LEA: Alles wie vorhin?\n'
            'TOM: Ja. Wir warten.\n'
            'REGIE: Beide schauen nicht auf den Bildschirm.\n',
            'Kann der Hörer die drohende Gefahr erkennen? Welche akustische Vermittlung wäre sinnvoll?'),
)


def make_request(text, question, task):
    if task not in TASK_LABELS.values():
        raise ValueError('Bitte eine der drei Aufgaben wählen.')
    if not text.strip():
        raise ValueError('Bitte Text einfügen oder ein Beispiel auswählen.')
    return dict(version=1, assistant='STEVEN' if task == 'audibility' else 'GEORGE',
                task=task, instruction=question.strip() or 'Prüfe den Text für die gewählte Aufgabe. '
                'Nenne konkrete Textbelege, begründe Hinweise und benenne Unsicherheit.',
                scope='free', sources=[dict(id='eingabe', kind='text', text=text)], allow_script=False)


def format_result(response):
    data = response['result']
    lines = [f"{response['assistant']} · Unverbindliche Hinweise", f"Modell: {response['model']}", '']
    if response['mode'] == 'test-fixture':
        lines += ['SIMULATION – keine echte Modellantwort', '']
    if data['summary']:
        lines += ['Zusammenfassung / Interpretation', data['summary'], '']
    if not data['findings']:
        lines += ['Keine einzelnen Befunde geliefert. Das bestätigt keine Fehlerfreiheit.', '']
    for i, finding in enumerate(data['findings'], 1):
        lines += [f'Hinweis {i}', 'Textbeleg:', f'„{finding["anchor"]["quote"]}“',
                  '', 'Beobachtung:', finding['observation'], '', 'Begründung:', finding['reason'],
                  '', 'Unsicherheit:', finding['uncertainty']]
        if finding['alternative']:
            lines += ['', 'Mögliche Alternative:', finding['alternative']]
        lines += ['', '────────────────────────────────', '']
    for i, option in enumerate(data['options'], 1):
        lines += [f'Möglichkeit {i}', option['premise'], 'Folge: ' + option['consequence'],
                  'Unsicherheit: ' + option['uncertainty'], '']
    if data['questions']:
        lines += ['Offene Fragen', *['• ' + q for q in data['questions']], '']
    return '\n'.join(lines)


def error_message(error):
    # Niemals Exception-Text oder rohe Serverantworten anzeigen/protokollieren.
    if isinstance(error, ModelCancelled):
        return 'Abgebrochen. Es wurde keine Antwort übernommen.'
    if isinstance(error, ModelTimeout):
        return ('Zeitüberschreitung. Ollama hat nicht innerhalb von fünf Minuten geantwortet. '
                'Erneut versuchen oder ein kleineres installiertes Modell wählen.')
    if isinstance(error, InvalidModelResponse):
        return ('Die Modellantwort ist unvollständig oder verletzt den Antwortvertrag bzw. die Textbelege. '
                'Es wurde keine Teilantwort übernommen. Erneut versuchen oder ein anderes Modell wählen.')
    if isinstance(error, ModelError):
        return ('Ollama ist nicht erreichbar oder meldet einen Fehler. Ollama starten, '
                'Modellliste aktualisieren und die Prüfung erneut starten.')
    if isinstance(error, ValueError):
        return ('Die Anfrage ist zu groß oder ungültig. Bitte einen kürzeren Ausschnitt prüfen '
                '(Kontextgrenze: 30.000 Zeichen einschließlich interner Vorgaben).')
    return ('Die Prüfung konnte nicht abgeschlossen werden. Bitte erneut versuchen. '
            'Es wurde keine Antwort übernommen.')


class LocalService:
    """Produktiv fest auf IPv4-Loopback; anderer lokaler Port nur für Simulationen."""
    def __init__(self, base_url='http://127.0.0.1:11434'):
        self.base_url = base_url
        # Wiederverwendung derselben Adressvalidierung wie bei der Generierung.
        self.endpoint = OllamaProvider('model-list', base_url=base_url)

    def models(self, cancel):
        if cancel.is_set():
            raise ModelCancelled()
        connection = http.client.HTTPConnection(self.endpoint.host, self.endpoint.port, timeout=3)
        response = None
        try:
            connection.request('GET', '/api/tags')
            response = connection.getresponse()
            body = response.read(1_000_001)
            if response.status != 200 or len(body) > 1_000_000:
                raise ModelError()
            data = json.loads(body)
            if not isinstance(data, dict) or not isinstance(data.get('models'), list):
                raise ModelError()
            names = []
            for model in data['models']:
                if not isinstance(model, dict) or not isinstance(model.get('name'), str) or not model['name'].strip():
                    raise ModelError()
                names.append(model['name'])
            if cancel.is_set():
                raise ModelCancelled()
            return sorted(set(names), key=str.casefold)
        except (OSError, ValueError, http.client.HTTPException) as error:
            raise ModelError() from error
        finally:
            if response is not None:
                response.close()
            connection.close()

    def review(self, request, model, cancel):
        return run(request, OllamaProvider(model, base_url=self.base_url), cancel=cancel)


class Jobs:
    """Worker berühren keine Tk-Widgets. Ergebnisse nur im Hauptthread abholen."""
    def __init__(self):
        self.events = queue.Queue()
        self.cancel_event = None
        self.kind = None
        self.serial = 0

    @property
    def busy(self):
        return self.kind is not None

    def start(self, kind, work):
        if self.busy:
            return False
        self.serial += 1
        serial = self.serial
        event = threading.Event()
        self.cancel_event, self.kind = event, kind

        def worker():
            try:
                value, error = work(event), None
            except Exception as caught:
                value, error = None, caught
            self.events.put((serial, kind, event, value, error))
        threading.Thread(target=worker, daemon=True).start()
        return True

    def cancel(self):
        if self.cancel_event:
            self.cancel_event.set()

    def poll(self):
        try:
            serial, kind, event, value, error = self.events.get_nowait()
        except queue.Empty:
            return None
        if serial != self.serial:
            return None
        self.kind, self.cancel_event = None, None
        if event.is_set():
            return kind, None, ModelCancelled()
        return kind, value, error
