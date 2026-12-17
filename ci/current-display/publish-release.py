"""Existing GitHub DEV route; publish only the jointly qualified immutable ZIP."""
import hashlib, json, os, pathlib, re, subprocess
from verify_package import verify

source=os.environ.get('STROM_QUALIFIED_SOURCE',os.environ['GITHUB_SHA']);repo=os.environ['GITHUB_REPOSITORY']
assert re.fullmatch('[a-f0-9]{40}',source) and repo=='StromschlagProductions/Stromscript'
folder=pathlib.Path('release-assets');metadata=verify(folder,source=source)
archive=folder/metadata['archive'];tag='v0.6.4-DEV-common-display-'+source[:8]
notes=pathlib.Path('ci/current-display/RELEASE_NOTES.md').read_text()+'\n\nProgrammstand: `'+source+'`\n'
pathlib.Path('release-notes.md').write_text(notes)
# An immutable resumed product can predate this workflow's own commit. Verify
# the existing approved tag first; never ask the job token to retarget it.
ref=json.loads(subprocess.check_output(['gh','api',f'repos/{repo}/git/ref/tags/{tag}']))
assert ref['object']['sha']==source
existing=subprocess.run(['gh','release','view',tag,'--repo',repo],capture_output=True)
if existing.returncode:
    subprocess.run(['gh','release','create',tag,'--repo',repo,'--verify-tag','--prerelease',
      '--title','STROMSCRIPT DEV – gemeinsamer aktueller Web-/Windows-Stand',
      '--notes-file','release-notes.md'],check=True)
release=json.loads(subprocess.check_output(['gh','api',f'repos/{repo}/releases/tags/{tag}']))
assert not release['draft'] and release['prerelease']
required=[archive,folder/(archive.name+'.sha256'),folder/'STROMSCRIPT-build.json']
assert required[1].read_text(encoding='utf-8-sig').split()[0]==metadata['zipSHA256']
existingNames={a['name'] for a in release['assets']}
missing=[str(p) for p in required if p.name not in existingNames]
if missing:subprocess.run(['gh','release','upload',tag,'--repo',repo,*missing],check=True)
release=json.loads(subprocess.check_output(['gh','api',f'repos/{repo}/releases/tags/{tag}']))
asset=next(a for a in release['assets'] if a['name']==archive.name)
public=pathlib.Path('public-download');public.mkdir(exist_ok=True)
subprocess.run(['curl','--fail','--location','--retry','5','--retry-all-errors','--retry-delay','3',
  '--output',str(public/archive.name),asset['browser_download_url']],check=True)
(public/'STROMSCRIPT-build.json').write_text(json.dumps(metadata))
verify(public,'public-extracted',source=source)
result={**metadata,'tag':tag,'releaseURL':release['html_url'],'windowsURL':asset['browser_download_url'],
  'anonymousDownload':True,'zipCRC':True,'allManifestFilesVerified':True,'freshExtractionVerified':True}
pathlib.Path('release-publication.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result))
