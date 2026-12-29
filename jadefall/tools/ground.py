"""Fetches CC0 surface photos from Poly Haven and packs them small: ground.py <cache folder>"""
import sys, io, json, base64, pathlib, urllib.request, concurrent.futures as F
from PIL import Image
C = pathlib.Path(sys.argv[1]); T = {'grass': 'leafy_grass', 'leaves': 'forest_leaves_03', 'gravel': 'coral_gravel', 'snow': 'snow_02', 'stone': 'monastery_stone_floor', 'dirt': 'brown_mud_leaves_01', 'rock': 'rock_face_03', 'tile': 'grey_roof_tiles_02', 'bark': 'sakura_bark'}
def get(k):
    f = C / (k + '.jpg')
    if not f.exists():
        rq = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'asset-fetch/1.0'}), timeout=60).read(); d = json.loads(rq('https://api.polyhaven.com/files/' + T[k])); f.write_bytes(rq(next(d[q] for q in ('Diffuse', 'diffuse', 'diff', 'col_1', 'col_01', 'Color') if q in d)['1k']['jpg']['url']))
    im = Image.open(f).convert('RGB').resize((512, 512) if k not in ('bark', 'tile') else (256, 256), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'WEBP', quality=68); a = im.resize((1, 1), Image.BOX).getpixel((0, 0)); return k, dict(a=[round((q / 255) ** 2.2, 4) for q in a], d=base64.b64encode(b.getvalue()).decode())
with F.ThreadPoolExecutor(5) as p: r = dict(p.map(get, T))
o = pathlib.Path(__file__).parent.parent / 'web/pack/ground.js'; o.write_text('var SURF=' + json.dumps(r) + ';\n'); print(o.stat().st_size // 1024, 'KB', {k: v['a'] for k, v in r.items()})
