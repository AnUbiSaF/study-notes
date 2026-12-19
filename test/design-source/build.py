from pathlib import Path
import shutil,json,re
root=Path.cwd()
if not (root/'.git').exists() or not (root/'unified-data').is_dir():
 raise SystemExit('Run from a GitHub Pages working tree root')
source=Path(__file__).resolve().parent
def source_file(name):
 p=source/name
 return p if p.exists() else source/('study-refresh-'+name)
inputs={name:source_file(name).read_bytes() for name in ('build.py','reader.css','reader.js')}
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
 (out/name).write_bytes(inputs[name])
css=(out/'reader.css').read_text()
(dest/'unified-assets/style.css').open('a').write('\n'+css+'\n')
app=dest/'unified-assets/app.js'
runtime=app.read_text()
needle='function openDoc(path,route)'
assert runtime.count(needle)==1 and runtime.count('mountCppTicketVersions(d);decorateTicketPreview(d);updateNextNavigation(d)')==1
runtime=runtime.replace(needle,(out/'reader.js').read_text()+'\n'+needle)
runtime=runtime.replace('mountCppTicketVersions(d);decorateTicketPreview(d);updateNextNavigation(d)','mountCppTicketVersions(d);decorateTicketPreview(d);mountStudyReading(d);updateNextNavigation(d)')
runtime=re.sub(r"studyStorageKey='[^']+'","studyStorageKey='tp26-study-reading-preview-dec19'",runtime)
old="function openDoc(path,route)"
assert runtime.count(old)==1
runtime=runtime.replace(old,"function openDoc(path,route,card)")
old="typesetMath(content,function(){if(restoreY>0)window.scrollTo(0,restoreY)})"
assert runtime.count(old)==1
runtime=runtime.replace(old,"let matchedCard=restoreStudyCard(card,true);typesetMath(content,function(){if(!matchedCard&&restoreY>0)window.scrollTo(0,restoreY)})")
old="if(h.indexOf('#doc/')===0)openDoc(decodeURIComponent(h.slice(5)),false);"
assert runtime.count(old)==1
runtime=runtime.replace(old,"if(h.indexOf('#doc/')===0){const route=h.slice(5).split('/card/');openDoc(decodeURIComponent(route[0]),false,route[1]);}")
old="content.querySelectorAll('a[href^=\"#doc/\"]').forEach(function(a){a.onclick"
assert runtime.count(old)==1
runtime=runtime.replace(old,"content.querySelectorAll('a[href^=\"#doc/\"]:not(.reading-card-version):not(.reading-version-tabs a)').forEach(function(a){a.onclick")
first=runtime.index(" var active=manifest.filter",runtime.index("function renderPortal"))
feed=runtime.index(" var feed=updates.length",first)
content=runtime.index(" content.innerHTML=",feed)
stop=runtime.index(" wireSavedRemovals(content,renderPortal);",content)
runtime=runtime[:first]+" var active=manifest.filter(s=>s.status!=='completed'),completed=manifest.filter(s=>s.status==='completed');\n"+runtime[feed:content]+" content.innerHTML=renderSemesterPortal(active,completed,feed);\n"+runtime[stop:]
start=runtime.index(" var lectureCount=visible.filter",runtime.index("function home(){"))
stop=runtime.index("\n}\nfunction favoritesPage",start)
runtime=runtime[:start]+" content.innerHTML=renderSemesterSubject(subject,visible);"+runtime[stop:]
# Portal returns before subject-only helper declarations; helpers here must initialize first.
old="function renderPortal(){"
assert runtime.count(old)==1
source=(out/'reader.js').read_text()
helper,reader=source.split("const outlineQueryByDoc=",1)
runtime=runtime.replace(old,helper+"\n"+old)
assert runtime.count(source)==1
runtime=runtime.replace(source,"const outlineQueryByDoc="+reader,1)
app.write_text(runtime)
for p in dest.glob('**/index.html'):
 s=p.read_text()
 if 'unified-assets/app.js?' in s:
  s=re.sub(r'(unified-assets/(?:app.js|style.css)\?v=)[^"]+',r'\g<1>20261219index',s)

  p.write_text(s)
for p in (dest/'unified-data').glob('*.json'):
 d=json.loads(p.read_bytes())
 for entry in d['docs']:
  assert not re.search(r'(?:^|/)(?:задачи|дз|личное|private)(?:/|\s|$)|positive_int|polynomial',entry['path'],re.I),p
 assert p.read_bytes()==(root/'unified-data'/p.name).read_bytes()
assert not (dest/'ticket-preview').exists() and not (dest/'scripts').exists()
print('Validated', len(ids), 'unaltered production data bundles')
