"""Puts src/ into the single page web/index.html (what the app shows and downloads)."""
import json, pathlib, re
R = pathlib.Path(__file__).parent; h = (R / 'src/index.html').read_text()
for name in ('engine', 'app'):
    js = (R / f'src/{name}.js').read_text(); tag = f'<script src="{name}.js"></script>'
    assert h.count(tag) == 1 and '</script' not in js, name
    h = h.replace(tag, '<script>' + js + '</script>')
v = int(re.search(r'TRADEBRAIN_WEB_VERSION = (\d+)', h)[1])
assert v == json.loads((R / 'version.json').read_text())['web'], 'version.json "web" and TRADEBRAIN_WEB_VERSION differ'
assert v >= int(re.search(r'BUNDLED_WEB = (\d+)', (R / 'android/src/com/alex/tradebrain/MainActivity.java').read_text())[1])
(R / 'web/index.html').write_text(h.rstrip() + '\n'); print('web/index.html', len(h) // 1024, 'KB, version', v)
