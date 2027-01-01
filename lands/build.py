"""Puts src/ into the single page web/index.html (what the app shows and downloads)."""
import base64, json, pathlib, re
R = pathlib.Path(__file__).parent; src = R / 'src'; h = (src / 'index.html').read_text()
f = base64.b64encode((src / 'fredoka.woff2').read_bytes()).decode()
h = h.replace('<style>', "<style>@font-face{font-family:Fredoka;font-weight:300 700;src:url(data:font/woff2;base64," + f + ")format('woff2')}\n", 1)
for name in ('three.min', 'icons', 'engine', 'view', 'life', 'sound', 'hub', 'journey', 'game'):
    js = (src / f'{name}.js').read_text(); tag = f'<script src="{name}.js"></script>'
    assert h.count(tag) == 1 and '</script' not in js, name
    h = h.replace(tag, '<script>' + js + '</script>')
v = int(re.search(r'LANDS_WEB_VERSION = (\d+)', h)[1])
assert v == json.loads((R / 'version.json').read_text())['web'], 'version.json "web" and LANDS_WEB_VERSION differ'
assert v >= int(re.search(r'BUNDLED_WEB = (\d+)', (R / 'android/src/com/alex/lands/MainActivity.java').read_text())[1])
assert '<link' not in h, 'page must work offline'
(R / 'web/index.html').write_text(h.rstrip() + '\n'); print('web/index.html', len(h) // 1024, 'KB, version', v)
