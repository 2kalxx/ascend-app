"""Puts src/ into the single page web/index.html (what the app shows and downloads)."""
import base64, json, pathlib, re
R = pathlib.Path(__file__).parent; src = R / 'src'; h = (src / 'index.html').read_text(); b = lambda f: base64.b64encode((src / 'art' / f).read_bytes()).decode()
h = h.replace('<style>', '<style>' + ''.join("@font-face{font-family:Round;font-weight:%s;src:url(data:font/woff2;base64,%s)format('woff2')}" % (w, b(f'r{w}.woff2')) for w in ('500', '800')) + '\n', 1)
for name in ('data', 'strokes', 'teach', 'app'):
    js = (src / f'{name}.js').read_text(); tag = f'<script src="{name}.js"></script>'; assert h.count(tag) == 1 and '</script' not in js, name; h = h.replace(tag, '<script>' + js + '</script>')
h = h.replace('__HERO__', 'data:image/webp;base64,' + b('hero.webp')).replace('__AV__', 'data:image/webp;base64,' + b('av.webp'))
v = int(re.search(r'HANASO_WEB_VERSION = (\d+)', h)[1]); assert v == json.loads((R / 'version.json').read_text())['web'], 'version.json "web" and HANASO_WEB_VERSION differ'
assert not re.search(r'AIza[\w-]{20}|AQ\.[\w-]{20}', h), 'an API key must never be in the page'
(R / 'web').mkdir(exist_ok=True); (R / 'web/index.html').write_text(h.rstrip() + '\n'); print('web/index.html', len(h) // 1024, 'KB, version', v)
