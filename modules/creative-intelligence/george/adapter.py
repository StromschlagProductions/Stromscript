"""Lesende Projektion; kein Import-/Exportpfad für produktive Dateien."""
KINDS = {0: 'scene', 1: 'action', 2: 'role', 3: 'dialogue', 4: 'direction',
         5: 'atmosphere', 6: 'sfx', 7: 'music', 8: 'transition', 9: 'note', 10: 'direction'}


def sources_from_document(document, *, scene_id=None, selection=None):
    """selection = (block_id, start, end), Unicode-Codepoints, end exklusiv."""
    if (not isinstance(document, dict) or document.get('format') != 'stromscript' or
            type(document.get('version')) is not int or document['version'] not in (1, 2) or
            not isinstance(document.get('blocks'), list)):
        raise ValueError('Ungültiges Quelldokument')
    if scene_id is not None and selection is not None:
        raise ValueError('Szene oder Auswahl angeben')
    result, seen, current_scene = [], set(), None
    for block in document['blocks']:
        if not isinstance(block, dict):
            raise ValueError('Ungültiger Absatz')
        bid, kind, runs = block.get('id'), block.get('kind'), block.get('runs')
        if (not isinstance(bid, str) or not bid.strip() or bid in seen or
                type(kind) is not int or kind not in KINDS or not isinstance(runs, list)):
            raise ValueError('Ungültige Absatzstruktur')
        seen.add(bid)
        for item in runs:
            if (not isinstance(item, list) or len(item) not in (3, 4) or
                    not isinstance(item[0], str) or not all(type(v) is bool for v in item[1:])):
                raise ValueError('Ungültiger Textlauf')
        text = ''.join(item[0] for item in runs)
        if kind == 0:
            current_scene = bid
        entry = dict(id=bid, kind=KINDS[kind], text=text)
        if current_scene:
            entry['scene_id'] = current_scene
        result.append(entry)
    if scene_id is not None:
        if not any(s['id'] == scene_id and s['kind'] == 'scene' for s in result):
            raise ValueError('Szene fehlt')
        result = [s for s in result if s.get('scene_id') == scene_id]
    if selection is not None:
        if not isinstance(selection, (list, tuple)) or len(selection) != 3:
            raise ValueError('Auswahl benötigt Absatz-ID und Zeichenbereich')
        bid, start, end = selection
        selected = next((s for s in result if s['id'] == bid), None)
        if (selected is None or type(start) is not int or type(end) is not int or
                not 0 <= start < end <= len(selected['text'])):
            raise ValueError('Ungültige Textauswahl')
        selected['text'] = selected['text'][start:end]
        result = [selected]
    return result
