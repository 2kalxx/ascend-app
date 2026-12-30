"""src/ -> web/index.html. Figures and surfaces stay in web/pack/<name>-<hash>.js, so an update only downloads what changed."""
import base64, hashlib, json, pathlib, re
R = pathlib.Path(__file__).parent; src, pk = R / 'src', R / 'web/pack'
for f in sorted(pk.glob('*.js')):  # freshly made packs have no hash yet and replace the old ones
    if re.search(r'-[0-9a-f]{10}\.js$', f.name): continue
    for old in pk.glob(f.stem + '-??????????.js'): old.unlink()
    f.rename(pk / f'{f.stem}-{hashlib.sha256(f.read_bytes()).hexdigest()[:10]}.js')
packs = sorted(f.name for f in pk.glob('*.js'))
for n in packs: assert hashlib.sha256((pk / n).read_bytes()).hexdigest()[:10] == n[-13:-3], n
h = (src / 'index.html').read_text(); font = lambda n, f, w: f"@font-face{{font-family:'{n}';font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode((src / f).read_bytes()).decode()})format('woff2')}}\n"
h = h.replace('<style>', '<style>' + font('Philosopher', 'philosopher.woff2', 700) + font('Barlow Condensed', 'barlowcondensed.woff2', '400 700'), 1); assert h.count('<!--PACKS-->') == 1
h = h.replace('<!--PACKS-->', '<script>var PACK={}</script>' + ''.join(f'<script src="pack/{n}"></script>' for n in packs))
for name in ('three.min', 'faces', 'engine', 'plus', 'battle', 'models', 'figure', 'view', 'game', 'extra'):
    js = (src / f'{name}.js').read_text(); tag = f'<script src="{name}.js"></script>'; assert h.count(tag) == 1 and '</script' not in js.replace("'</script", ''), name; h = h.replace(tag, '<script>' + js + '</script>')
v = int(re.search(r'JADEFALL_WEB_VERSION = (\d+)', h)[1]); j = json.loads((R / 'version.json').read_text()); assert v == j['web'], 'version.json "web" and JADEFALL_WEB_VERSION differ'
j['packs'] = packs; (R / 'version.json').write_text(json.dumps(j, indent=2) + '\n'); h = h.rstrip(); assert h.endswith('</html>') and '<link' not in h
(R / 'web/index.html').write_text(h + '\n'); print('version', v, len(h) >> 10, 'KB page,', sum((pk / n).stat().st_size for n in packs) >> 10, 'KB in', len(packs), 'packs')
