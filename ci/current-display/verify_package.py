"""Validate the immutable current product archive; optionally extract for testing."""
import hashlib, json, os, pathlib, re, sys, zipfile

def verify(folder, destination=None, source=None):
    folder=pathlib.Path(folder)
    metadata=json.loads((folder/'STROMSCRIPT-build.json').read_text(encoding='utf-8-sig'))
    commit=source or os.environ['GITHUB_SHA']
    assert re.fullmatch('[a-f0-9]{40}',commit) and metadata['sourceCommit']==commit
    name=metadata['archive']
    assert name=='STROMSCRIPT-DEV-Windows-x64-'+commit[:8]+'.zip'
    archive=folder/name
    assert hashlib.sha256(archive.read_bytes()).hexdigest()==metadata['zipSHA256']
    with zipfile.ZipFile(archive) as z:
        assert z.testzip() is None
        names=z.namelist()
        assert len(names)==len(set(names))
        for item in names:
            path=pathlib.PurePosixPath(item)
            assert not path.is_absolute() and '..' not in path.parts and '\\' not in item
            assert not re.search(r'(?i)(stromscript-gdi|^gdi/|Qt[56].*\.dll$|\.zip$|client_secret|oauth.*\.json$)',item)
        assert z.read('VERSION.txt').decode('utf-8-sig').strip()=='Build-Commit: '+commit
        assert hashlib.sha256(z.read('STROMSCRIPT.exe')).hexdigest()==metadata['exeSHA256']
        manifest=json.loads(z.read('PACKAGE-CONTENTS.json').decode('utf-8-sig'))
        assert manifest['sourceCommit']==commit and manifest['renderer']=='shared-browser-dom'
        files={entry['path']:entry['sha256'] for entry in manifest['files']}
        assert len(files)==len(manifest['files'])
        assert set(n for n in names if not n.endswith('/'))==set(files)|{'PACKAGE-CONTENTS.json'}
        for item,digest in files.items():
            assert hashlib.sha256(z.read(item)).hexdigest()==digest,item
        if destination:
            target=pathlib.Path(destination)
            assert not target.exists(), 'Extraction must use a fresh directory'
            z.extractall(target)
            for item,digest in files.items():
                assert hashlib.sha256((target/item).read_bytes()).hexdigest()==digest
    return metadata

if __name__=='__main__':
    print(json.dumps(verify(sys.argv[1],sys.argv[2] if len(sys.argv)>2 else None)))
