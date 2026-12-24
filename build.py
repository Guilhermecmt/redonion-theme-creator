"""Joins everything in one page, the one GitHub Pages serves: python build.py -> index.html"""
import base64, json, os
R = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(R, 'assets')
b64 = lambda *p: base64.b64encode(open(os.path.join(A, *p), 'rb').read()).decode()
src = lambda n: open(os.path.join(R, 'src', n), encoding='utf-8').read()
def folder(d):
    return {os.path.relpath(os.path.join(r, f), os.path.join(A, d)).replace('\\', '/')[:-4]: b64(os.path.relpath(os.path.join(r, f), A)) for r, _, fs in sorted(os.walk(os.path.join(A, d))) for f in sorted(fs)}
FONTS = ('Rubik', 'Nunito', 'Exo2', 'Oswald', 'Jersey10')
files = dict(fonts={f: {w: b64(f'{f}-{w}.ttf') for w in (('Regular',) if f == 'Jersey10' else ('400', '500', '700'))} for f in FONTS}, licences={f: b64(f'OFL-{f}.txt') for f in FONTS}, symbols=folder('symbols'), tiles=folder('tiles'), logo=b64('logo-mask.png'), gs=b64('gs-symbols.png'))
page = src('page.html')
for mark, text in (('/*STYLE*/', src('style.css').replace('/*THUMBS*/', 'data:image/webp;base64,' + b64('starts.webp'))), ('/*FILES*/', json.dumps(files)), ('/*ENGINE*/', src('engine.js').replace('/*SCENES*/', src('scenes.js'))), ('/*APP*/', src('app.js').replace('/*STARTS*/', src('starts.js')).replace('/*SURPRISE*/', src('surprise.js')))):
    assert page.count(mark) == 1 and '</script' not in text and '</style' not in text, mark
    page = page.replace(mark, text)
out = os.path.join(R, 'index.html'); open(out, 'w', encoding='utf-8', newline='\n').write(page); print(out, len(page) // 1024, 'KB')
