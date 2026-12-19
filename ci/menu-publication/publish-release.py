"""Publish the approved DEV archive, then verify its anonymous public download."""
import hashlib, json, os, re, subprocess, urllib.request, zipfile
from pathlib import Path
source = os.environ['GITHUB_SHA']
repo = os.environ['GITHUB_REPOSITORY']
assert re.fullmatch('[a-f0-9]{40}', source)
assert repo == 'StromschlagProductions/Stromscript'
folder = Path('release-assets')
name = 'STROMSCRIPT-DEV-Story-Room-Menue-Windows-x64.zip'
archive = folder / name
metadata = json.loads((folder / 'STROMSCRIPT-build.json').read_text(encoding='utf-8-sig'))
assert metadata['sourceCommit'] == source
def verify(path):
    assert hashlib.sha256(path.read_bytes()).hexdigest() == metadata['zipSHA256']
    with zipfile.ZipFile(path) as z:
        assert z.testzip() is None
        assert z.read('VERSION.txt').decode('utf-8-sig').strip() == 'Build-Commit: ' + source
        assert hashlib.sha256(z.read('STROMSCRIPT.exe')).hexdigest() == metadata['exeSHA256']
        manifest = json.loads(z.read('PACKAGE-CONTENTS.json').decode('utf-8-sig'))
        assert manifest['sourceCommit'] == source
        assert len([n for n in z.namelist() if not n.endswith('/')]) == len(manifest['files']) + 1
        for item in manifest['files']:
            assert hashlib.sha256(z.read(item['path'])).hexdigest() == item['sha256'], item['path']
verify(archive)
tag = 'v0.6.4-DEV-story-room-menu-' + source[:8]
notes = Path('ci/menu-publication/RELEASE_NOTES.md').read_text() + '\n\nProgrammstand: `' + source + '`\n'
Path('release-notes.md').write_text(notes)
existing = subprocess.run(['gh','release','view',tag,'--repo',repo], capture_output=True)
if existing.returncode:
    subprocess.run(['gh','release','create',tag,'--repo',repo,'--target',source,'--prerelease','--title','STROMSCRIPT DEV – Story Room und aufgeräumtes Dateimenü','--notes-file','release-notes.md',str(archive),str(folder/(name+'.sha256')),str(folder/'STROMSCRIPT-build.json')], check=True)
release = json.loads(subprocess.check_output(['gh','api',f'repos/{repo}/releases/tags/{tag}']))
assert not release['draft'] and release['prerelease']
ref = json.loads(subprocess.check_output(['gh','api',f'repos/{repo}/git/ref/tags/{tag}']))
assert ref['object']['sha'] == source
asset = next(a for a in release['assets'] if a['name'] == name)
public = Path('public-download.zip')
subprocess.run(['curl','--fail','--location','--retry','5','--retry-all-errors','--retry-delay','3','--output',str(public),asset['browser_download_url']], check=True)
verify(public)
result = {'sourceCommit':source,'tag':tag,'releaseURL':release['html_url'],'windowsURL':asset['browser_download_url'],'zipSHA256':metadata['zipSHA256'],'exeSHA256':metadata['exeSHA256'],'anonymousDownload':True,'zipCRC':True,'allManifestFilesVerified':True}
Path('release-publication.json').write_text(json.dumps(result, indent=2)+'\n')
print(json.dumps(result))
