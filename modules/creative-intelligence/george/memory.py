"""Optionales lokales Gedächtnis; run() hat keinen Zugriff auf diesen Speicher."""
import json
import sqlite3
from contextlib import contextmanager
from uuid import uuid4


class ConflictError(ValueError):
    pass


def _snapshot(value):
    if not isinstance(value, dict) or set(value) != {'confirmed', 'interpretations', 'suggestions'}:
        raise ValueError('Getrennte Gedächtnisbereiche erforderlich')
    if not all(isinstance(v, list) and all(isinstance(t, str) and t.strip() for t in v) for v in value.values()):
        raise ValueError('Ungültiger Gedächtnisinhalt')
    return json.dumps(value, ensure_ascii=False)


class Memory:
    def __init__(self, path):
        self.path = str(path)
        if self.path == ':memory:':
            raise ValueError('Dateipfad für dauerhaften Speicher erforderlich')
        with self._db() as db:
            db.executescript('''
                CREATE TABLE IF NOT EXISTS variants (
                    project TEXT NOT NULL, variant TEXT NOT NULL, revision INTEGER NOT NULL,
                    body TEXT NOT NULL, PRIMARY KEY(project, variant));
                CREATE TABLE IF NOT EXISTS proposals (
                    id TEXT PRIMARY KEY, project TEXT NOT NULL, variant TEXT NOT NULL,
                    base INTEGER NOT NULL, body TEXT NOT NULL, approved_by TEXT);
                CREATE TABLE IF NOT EXISTS revisions (
                    project TEXT NOT NULL, variant TEXT NOT NULL, revision INTEGER NOT NULL,
                    body TEXT NOT NULL, approved_by TEXT NOT NULL,
                    PRIMARY KEY(project, variant, revision));
            ''')

    @contextmanager
    def _db(self):
        db = sqlite3.connect(self.path, timeout=5)
        try:
            with db:
                yield db
        finally:
            db.close()

    def create(self, project_id, variant_id='main'):
        if not all(isinstance(x, str) and x.strip() for x in (project_id, variant_id)):
            raise ValueError('Projekt und Variante erforderlich')
        body = _snapshot(dict(confirmed=[], interpretations=[], suggestions=[]))
        with self._db() as db:
            db.execute('INSERT INTO variants VALUES (?,?,0,?)', (project_id, variant_id, body))
            db.execute('INSERT INTO revisions VALUES (?,?,0,?,?)', (project_id, variant_id, body, 'initial'))
        return self.context(project_id, variant_id)

    def context(self, project_id, variant_id):
        with self._db() as db:
            row = db.execute('SELECT revision,body FROM variants WHERE project=? AND variant=?',
                             (project_id, variant_id)).fetchone()
        if row is None:
            raise ValueError('Projektvariante nicht gefunden')
        return dict(project_id=project_id, variant_id=variant_id, revision=row[0], **json.loads(row[1]))

    def fork(self, project_id, source_variant, new_variant, *, expected_revision):
        if not isinstance(new_variant, str) or not new_variant.strip():
            raise ValueError('Variantenname erforderlich')
        with self._db() as db:
            db.execute('BEGIN IMMEDIATE')
            row = db.execute('SELECT revision,body FROM variants WHERE project=? AND variant=?',
                             (project_id, source_variant)).fetchone()
            if row is None or row[0] != expected_revision:
                raise ConflictError('Ausgangsvariante geändert oder nicht gefunden')
            db.execute('INSERT INTO variants VALUES (?,?,0,?)', (project_id, new_variant, row[1]))
            db.execute('INSERT INTO revisions VALUES (?,?,0,?,?)', (project_id, new_variant, row[1], 'fork'))
        return self.context(project_id, new_variant)

    def propose(self, project_id, variant_id, base_revision, snapshot):
        body = _snapshot(snapshot)
        proposal_id = str(uuid4())
        with self._db() as db:
            db.execute('BEGIN IMMEDIATE')
            row = db.execute('SELECT revision FROM variants WHERE project=? AND variant=?',
                             (project_id, variant_id)).fetchone()
            if row is None or row[0] != base_revision:
                raise ConflictError('Vorschlag gehört zu einem veralteten Stand')
            db.execute('INSERT INTO proposals VALUES (?,?,?,?,?,NULL)',
                       (proposal_id, project_id, variant_id, base_revision, body))
        return proposal_id

    def proposal(self, proposal_id):
        with self._db() as db:
            row = db.execute('SELECT project,variant,base,body,approved_by FROM proposals WHERE id=?',
                             (proposal_id,)).fetchone()
        if row is None:
            raise ValueError('Vorschlag nicht gefunden')
        return dict(id=proposal_id, project_id=row[0], variant_id=row[1], base_revision=row[2],
                    snapshot=json.loads(row[3]), approved_by=row[4])

    def approve(self, proposal_id, *, project_id, variant_id, approved_by, explicit_approval=False):
        if explicit_approval is not True or not isinstance(approved_by, str) or not approved_by.strip():
            raise ValueError('Ausdrückliche Autorenfreigabe erforderlich')
        with self._db() as db:
            db.execute('BEGIN IMMEDIATE')
            row = db.execute('SELECT project,variant,base,body,approved_by FROM proposals WHERE id=?',
                             (proposal_id,)).fetchone()
            if row is None or (row[0], row[1]) != (project_id, variant_id):
                raise ValueError('Vorschlag gehört nicht zu dieser Projektvariante')
            if row[4] is not None:
                raise ConflictError('Vorschlag bereits übernommen')
            changed = db.execute('UPDATE variants SET revision=revision+1,body=? '
                                 'WHERE project=? AND variant=? AND revision=?',
                                 (row[3], project_id, variant_id, row[2])).rowcount
            if changed != 1:
                raise ConflictError('Projektstand inzwischen geändert')
            db.execute('INSERT INTO revisions VALUES (?,?,?,?,?)',
                       (project_id, variant_id, row[2] + 1, row[3], approved_by))
            db.execute('UPDATE proposals SET approved_by=? WHERE id=?', (approved_by, proposal_id))
        return self.context(project_id, variant_id)
