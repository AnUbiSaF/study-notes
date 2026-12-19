from pathlib import Path
import shutil,json,re
root=Path.cwd()
assets=('unified-assets','unified-data')
manifest=json.loads((root/'subjects.json').read_text())
dest=root/'test'
if dest.exists(): shutil.rmtree(dest)
dest.mkdir()
ids=[s['id'] for s in manifest]
for rel in [*assets,*ids,'subjects.json','updates.json','index.html','favicon.ico','404.html']:
 p=root/rel
 if p.is_dir():shutil.copytree(p,dest/rel)
 else:shutil.copy2(p,dest/rel)
for p in root.iterdir():
 if p.is_dir() and re.search('[а-я]',p.name) and (p/'index.html').is_file():shutil.copytree(p,dest/p.name)
out=dest/'design-source';out.mkdir()
for name in ['build.py','reader.css','reader.js']:
 shutil.copy2(root.parent/('study-refresh-'+name),out/name)
css=(out/'reader.css').read_text()
(dest/'unified-assets/style.css').open('a').write('\n'+css+'\n')
app=dest/'unified-assets/app.js'
runtime=app.read_text()
needle='function openDoc(path,route)'
assert runtime.count(needle)==1 and runtime.count('mountCppTicketVersions(d);decorateTicketPreview(d);updateNextNavigation(d)')==1
runtime=runtime.replace(needle,(out/'reader.js').read_text()+'\n'+needle)
runtime=runtime.replace('mountCppTicketVersions(d);decorateTicketPreview(d);updateNextNavigation(d)','mountCppTicketVersions(d);decorateTicketPreview(d);mountStudyReading(d);updateNextNavigation(d)')
runtime=re.sub(r"studyStorageKey='[^']+'","studyStorageKey='tp26-study-reading-preview-dec19'",runtime)
app.write_text(runtime)
for p in dest.glob('**/index.html'):
 s=p.read_text()
 if 'unified-assets/app.js?' in s:
  s=re.sub(r'(unified-assets/(?:app.js|style.css)\?v=)[^"]+',r'\g<1>20261219reading',s)

  p.write_text(s)
for p in (dest/'unified-data').glob('*.json'):
 d=json.loads(p.read_bytes())
 for entry in d['docs']:
  assert not re.search(r'(?:^|/)(?:задачи|дз|личное|private)(?:/|\s|$)|positive_int|polynomial',entry['path'],re.I),p
 assert p.read_bytes()==(root/'unified-data'/p.name).read_bytes()
assert not (dest/'ticket-preview').exists() and not (dest/'scripts').exists()
print('Validated', len(ids), 'unaltered production data bundles')
