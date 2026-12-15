"""Einfaches Tk-Fenster, ohne Dateiablage oder Browserdienst."""
import tkinter as tk
from tkinter import ttk
from tkinter.scrolledtext import ScrolledText
from tkinter import font

from .providers import ModelCancelled
from .test_access import (TASK_LABELS, EXAMPLES, LocalService, Jobs,
                          make_request, format_result, error_message)


class Window:
    def __init__(self, root, service=None):
        self.root, self.service, self.jobs = root, service or LocalService(), Jobs()
        self.closed = False
        self.models_ready = False
        root.title('GEORGE und STEVEN · Lokale Testwerkstatt')
        root.geometry('1080x850')
        root.minsize(760, 640)
        default_font = font.nametofont('TkDefaultFont')
        default_font.configure(size=11)
        font.nametofont('TkTextFont').configure(size=11)
        root.option_add('*Font', default_font)
        root.columnconfigure(0, weight=1)
        root.rowconfigure(0, weight=1)
        frame = ttk.Frame(root, padding=16)
        frame.grid(sticky='nsew')
        frame.columnconfigure(0, weight=1)
        frame.rowconfigure(3, weight=3)
        frame.rowconfigure(9, weight=4)
        ttk.Label(frame, text='GEORGE und STEVEN', font=(default_font.actual('family'), 16, 'bold')).grid(sticky='w')
        ttk.Label(frame, text='Lokale Testwerkstatt · Hinweise bleiben unverbindlich. Keine automatische Umschreibung.').grid(row=1, sticky='w', pady=(3, 10))

        example_bar = ttk.Frame(frame)
        example_bar.grid(row=2, sticky='ew', pady=(0, 5))
        ttk.Label(example_bar, text='Szenen- oder Dialogtext').pack(side='left')
        self.example = tk.StringVar(value='Synthetisches Beispiel auswählen …')
        self.examples = ttk.Combobox(example_bar, textvariable=self.example, state='readonly',
                                     values=[e.title for e in EXAMPLES], width=43)
        self.examples.pack(side='right')
        self.examples.bind('<<ComboboxSelected>>', self.load_example)
        self.input = ScrolledText(frame, wrap='word', height=10, undo=True, padx=8, pady=8)
        self.input.grid(row=3, sticky='nsew')
        ttk.Label(frame, text='Autorenfrage (optional)').grid(row=4, sticky='w', pady=(9, 3))
        self.question = ScrolledText(frame, wrap='word', height=2, undo=True, padx=8, pady=5)
        self.question.grid(row=5, sticky='ew')

        tasks = ttk.Frame(frame)
        tasks.grid(row=6, sticky='ew', pady=(10, 4))
        self.task = tk.StringVar(value='dialogue')
        self.task_buttons = []
        for i, (label, task) in enumerate(TASK_LABELS.items()):
            button = ttk.Radiobutton(tasks, text=label, variable=self.task, value=task)
            button.grid(row=i, column=0, sticky='w', pady=2)
            self.task_buttons.append(button)
        controls = ttk.Frame(frame)
        controls.grid(row=7, sticky='ew', pady=(6, 4))
        controls.columnconfigure(1, weight=1)
        ttk.Label(controls, text='Installiertes Modell:').grid(row=0, column=0, padx=(0, 8))
        self.model = tk.StringVar()
        self.model_box = ttk.Combobox(controls, textvariable=self.model, state='readonly')
        self.model_box.grid(row=0, column=1, sticky='ew')
        self.refresh_button = ttk.Button(controls, text='Modelle aktualisieren', command=self.refresh)
        self.refresh_button.grid(row=0, column=2, padx=8)
        self.review_button = ttk.Button(controls, text='Prüfen', command=self.review)
        self.review_button.grid(row=0, column=3, padx=(0, 8))
        self.cancel_button = ttk.Button(controls, text='Abbrechen', command=self.cancel)
        self.cancel_button.grid(row=0, column=4)

        self.status = tk.StringVar(value='Ollama-Verbindung wird geprüft …')
        self.status_label = ttk.Label(frame, textvariable=self.status, wraplength=1000)
        self.status_label.grid(row=8, sticky='ew', pady=(4, 8))
        self.output = ScrolledText(frame, wrap='word', height=12, padx=10, pady=10, state='disabled')
        self.output.grid(row=9, sticky='nsew')
        self.set_output('Text einfügen oder eines der drei Beispiele auswählen.\n'
                        'Nur „Prüfen“ sendet Text und Autorenfrage an Ollama auf diesem Computer.\n'
                        'Antworten und Eingaben werden nicht automatisch gespeichert.')
        root.bind('<Escape>', lambda event: self.cancel())
        root.bind('<Control-Return>', lambda event: self.review())
        root.bind('<Configure>', self.resize)
        root.protocol('WM_DELETE_WINDOW', self.close)
        # Verhindert Tk-Tracebacks mit möglicherweise privaten Widgetinhalten.
        root.report_callback_exception = self.callback_error
        self.timer = root.after(50, self.poll)
        self.refresh()

    def resize(self, event):
        if event.widget is self.root:
            self.status_label.configure(wraplength=max(650, event.width - 45))

    def set_output(self, text):
        self.output.configure(state='normal')
        self.output.delete('1.0', 'end')
        self.output.insert('1.0', text)
        self.output.configure(state='disabled')

    def controls(self):
        busy = self.jobs.busy
        self.review_button.configure(state='disabled' if busy or not self.models_ready else 'normal')
        self.refresh_button.configure(state='disabled' if busy else 'normal')
        self.cancel_button.configure(state='normal' if busy else 'disabled')
        self.model_box.configure(state='disabled' if busy else 'readonly')
        self.examples.configure(state='disabled' if busy else 'readonly')
        for button in self.task_buttons:
            button.configure(state='disabled' if busy else 'normal')
        self.input.configure(state='disabled' if busy else 'normal')
        self.question.configure(state='disabled' if busy else 'normal')

    def load_example(self, event=None):
        if self.jobs.busy:
            return
        example = next((e for e in EXAMPLES if e.title == self.example.get()), None)
        if example is None:
            return
        self.input.delete('1.0', 'end')
        self.input.insert('1.0', example.text)
        self.question.delete('1.0', 'end')
        self.question.insert('1.0', example.question)
        self.task.set(example.task)
        self.set_output('Synthetisches Beispiel geladen. Noch keine Prüfung ausgeführt.')

    def refresh(self):
        if self.jobs.start('models', self.service.models):
            self.models_ready = False
            self.status.set('Verbindung prüfen und installierte Modelle abfragen … (lokal, ohne Texte)')
            self.controls()

    def review(self):
        if self.jobs.busy or not self.models_ready:
            return
        if self.model.get() not in self.model_box['values']:
            self.status.set('Bitte ein installiertes Modell auswählen.')
            return
        try:
            request = make_request(self.input.get('1.0', 'end-1c'), self.question.get('1.0', 'end-1c'), self.task.get())
        except ValueError:
            self.status.set('Bitte Text einfügen oder eines der Beispiele auswählen.')
            return
        model = self.model.get()
        service = self.service
        if self.jobs.start('review', lambda cancel: service.review(request, model, cancel)):
            self.status.set(f'Prüfung läuft mit {model}. Zeitgrenze: fünf Minuten. Abbrechen ist jederzeit möglich.')
            self.set_output('Prüfung läuft …\nDie vollständige Antwort wird nach Prüfung ihrer Textbelege angezeigt.')
            self.controls()

    def cancel(self):
        if self.jobs.busy:
            self.jobs.cancel()
            self.status.set('Abbruch angefordert … Die Antwort wird verworfen.')
            self.cancel_button.configure(state='disabled')

    def poll(self):
        if self.closed:
            return
        event = self.jobs.poll()
        if event:
            kind, value, error = event
            if kind == 'models':
                self.models_ready = error is None and bool(value)
                if error:
                    self.model_box.configure(values=())
                    self.model.set('')
                    self.status.set('Modellabfrage abgebrochen.' if isinstance(error, ModelCancelled) else
                                    'Ollama nicht erreichbar oder Modellliste ungültig. Ollama starten und „Modelle aktualisieren“ wählen.')
                else:
                    self.model_box.configure(values=value)
                    if self.model.get() not in value:
                        self.model.set(value[0] if value else '')
                    self.status.set(f'Ollama verbunden · {len(value)} installierte Modelle. Bereit.' if value else
                                    'Ollama verbunden, aber keine Modelle installiert. Ein Modell selbst in Ollama einrichten und danach aktualisieren.')
            elif error:
                self.status.set(error_message(error))
                self.set_output(error_message(error))
            else:
                self.status.set('Prüfung abgeschlossen. Unverbindliche Hinweise zum unveränderten Eingabetext.')
                self.set_output(format_result(value))
            self.controls()
        self.timer = self.root.after(50, self.poll)

    def callback_error(self, *args):
        self.jobs.cancel()
        self.status.set('Bedienfehler. Bitte Prüfung abbrechen oder das Fenster neu starten.')

    def close(self):
        self.closed = True
        self.jobs.cancel()
        self.root.after_cancel(self.timer)
        self.root.destroy()
