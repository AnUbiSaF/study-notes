"""Generate route shells only. No vault, no cleanup, no deployment."""
from pathlib import Path
import json,re
BASE=Path(__file__).resolve().parents[1]
def read(path):
    return json.loads((BASE/path).read_text(encoding="utf-8"))
def main():
    source=(BASE/'src/index.html').read_text(encoding='utf-8')
    manifest=read('subjects.json')
    routes={'':''}
    for item in manifest:
        name=item['id']
        if name not in ['matan', 'algebra', 'topology', 'discrete', 'informatics', 'tp-intro']:
            raise ValueError(f'Bad subject id: {name}')
        bundle=read(f'unified-data/{name}.json')
        paths={d['path'] for d in bundle['docs']}
        assert paths=={d['path'] for d in item['documentsIndex']},name
        for path in [*paths,*bundle['assets']]:
            if '..' in Path(path).parts or path.startswith('/'):
                raise ValueError(f'Unexpected path in public catalog: {name} {path}')
        for path in bundle['assets']:
            if not (BASE/'unified-assets'/name/path).is_file():
                raise ValueError(f'Missing: {path}')
        routes[name]=name
    for route,name in routes.items():
        dest=BASE/route
        dest.mkdir(exist_ok=True)
        page=source.replace('__BASE__','../' if route else './').replace('__SUBJECT__',name)
        (dest/'index.html').write_text(page,encoding='utf-8')
    print(f'{len(routes)} pages, {sum(x["visible"] for x in manifest)} public entries')
if __name__=='__main__':
    main()
