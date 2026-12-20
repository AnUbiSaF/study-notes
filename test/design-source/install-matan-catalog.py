"""Install the experimental catalog into an existing test/ build."""
from pathlib import Path
root = Path(__file__).resolve().parent
test = root.parent
app = test / 'unified-assets/app.js'
runtime = app.read_text()
needle = 'function categoryPage(category,route)'
marker = '// Compact exam catalog. Content is read from the existing exam and colloquium notes.'
if marker in runtime:
    raise SystemExit('Catalog already installed')
assert runtime.count(needle) == 1
runtime = runtime.replace(needle, (root / 'matan-catalog.js').read_text() + '\n' + needle)
runtime = runtime.replace(needle + '{', needle + "{if(subject.id==='matan'&&category==='Экзамен'){matanCatalogPage(route);return}")
app.write_text(runtime)
page = test / 'matan/index.html'
html = page.read_text()
html = html.replace('</head>', '<link rel="stylesheet" href="../design-source/matan-catalog.css?v=3">\n</head>')
html = html.replace('app.js?v=20261219inline','app.js?v=20261220catalog3')
page.write_text(html)
