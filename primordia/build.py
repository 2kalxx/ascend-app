"""Puts src/ into the single page web/index.html (what the app shows and downloads)."""
import base64, json, pathlib, re
R = pathlib.Path(__file__).parent; src = R / 'src'
h = (src / 'index.html').read_text()
h, n = re.subn(r'<link[^>]*fonts\.g[^>]*>\s*', '', h)
f = base64.b64encode((src / 'fredoka.woff2').read_bytes()).decode()
h = h.replace('<style>', "<style>@font-face{font-family:Fredoka;font-weight:300 700;src:url(data:font/woff2;base64," + f + ")format('woff2')}\n", 1)
for name in ('engine', 'art', 'three.min', 'models3d', 'world3d', 'game'):
    js = (src / f'{name}.js').read_text(); tag = f'<script src="{name}.js"></script>'
    assert h.count(tag) == 1 and '</script' not in js, name
    h = h.replace(tag, '<script>' + js + '</script>')
v = int(re.search(r'PRIMORDIA_WEB_VERSION = (\d+)', h)[1])
assert v == json.loads((R / 'version.json').read_text())['web'], 'version.json "web" and PRIMORDIA_WEB_VERSION differ'
assert v >= int(re.search(r'BUNDLED_WEB = (\d+)', (R / 'android/src/com/alex/primordia/MainActivity.java').read_text())[1])
assert 'http://' not in re.sub(r'http://www\.w3\.org\S*', '', h) and '<link' not in h, 'page must work offline'
h = h.rstrip()
if not h.endswith('</html>'): h += '\n</html>'
(R / 'web/index.html').write_text(h + '\n'); print('web/index.html', len(h) // 1024, 'KB, version', v)
