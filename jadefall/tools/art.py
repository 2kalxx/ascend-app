"""Collects the downloaded free art into web/pack/art.js: art.py <download folder>. Sources and licences: CREDITS.md"""
import sys, io, json, base64, glob, pathlib
import numpy as np
from PIL import Image, ImageFilter
W = pathlib.Path(sys.argv[1]); one = lambda p: sorted(glob.glob(str(W / p)))[0]; op = lambda p: Image.open(one(p)).convert('RGBA')
def url(im, q=82): b = io.BytesIO(); im.save(b, 'WEBP', quality=q); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def fit(im, s): im = im.copy(); im.thumbnail((s, s), Image.LANCZOS); o = Image.new('RGBA', (s, s)); o.paste(im, ((s - im.width) // 2, (s - im.height) // 2)); return o
A, B = (W / 'ic.txt').read_text().split('\n'), (W / 'ic2.txt').read_text().split('\n'); icon = lambda n: Image.open(W / (A[n - 1] if n < 1000 else B[n - 1001])).convert('RGBA')
SK = [[9, 64, 10, 2], [41, 60, 1122, 1007], [84, 120, 99, 109], [11, 92, 13, 16], [8, 90, 4, 63], [98, 14, 80, 74], [36, 108, 83, 78]]
IC = {f'sk{c}{k}': icon(n) for c, r in enumerate(SK) for k, n in enumerate(r)} | {k: icon(n) for k, n in dict(sword=1016, bow=1004, staff=87, spear=1133, umbrella=40, dodge=24, awk=65, char=6, grow=25, enh=1022, skill=1008, power=118, daily=1068, inst=100, arena=16, boss=116, mark=26, s0=1015, s2=1024, s3=1053, s4=1026, s5=1028, s6=1042, s7=1018, s8=1058, s9=1100).items()}
IC['arrows'] = icon(1006); IC['blade'] = icon(1016); IC['s1'] = op('dl/armor-icons*/armor.png').crop((10, 262, 53, 317)); IC = {k: url(fit(v, 112)) for k, v in IC.items()}
def pale(im, a=.45): x = np.asarray(im, 'f4').copy(); l = x[..., :3] @ [.35, .5, .15]; x[..., :3] = x[..., :3] * (1 - a) + (l[..., None] * [1.25, 1.12, .82]) * a; return Image.fromarray(x.clip(0, 255).astype('u1'), 'RGBA')
S = op('dl/ruby-gold*/readyframes_assets.png'); UI = {k: url(pale(S.crop(b)).resize(z, Image.LANCZOS), 90) for k, b, z in [('frame', (547, 290, 734, 477), (96, 96)), ('gem', (896, 64, 1024, 192), (112, 112)), ('disc', (896, 202, 1024, 311), (128, 128)), ('ruby', (779, 198, 885, 312), (64, 68))]}
UI['plate'] = url(pale(op('dl/golden-dialog/Menu_2_0.png'), .55), 90); p = op('dl/rpg-gui*/x*/paper background.png').convert('RGB'); p.thumbnail((512, 512)); UI['paper'] = url(p, 74)
T = {}
for k, n, s in [('small', 'tree_small_02', 512), ('jac', 'jacaranda_tree', 512), ('fir', 'fir_tree_01', 512), ('isle', 'island_tree_01', 512), ('grass', 'grass_medium_01', 256), ('bush', 'shrub_02', 256), ('fern', 'fern_02', 256)]:
    im = Image.open(W / f'sprites/{n}.png').convert('RGBA').resize((s, s), Image.LANCZOS); T[k] = url(im, 78)
C = []
for n in (4, 5, 6, 7): g = 255 - np.asarray(op(f'dl/4-sum*/x*/circle{n}.png').convert('L').filter(ImageFilter.MinFilter(5)).resize((400, 400), Image.LANCZOS)); C.append(url(Image.fromarray(np.dstack([np.full((400, 400, 3), 255, 'u1'), g]), 'RGBA'), 70))
wing = [url(op(f'dl/angel*/x*/{f}/{n}.png').resize((561, 225), Image.LANCZOS), 84) for f, n in (('3', '04'), ('1', '05'), ('2', '05'), ('5', '05'), ('6', '05'), ('7', '05'))]
def seq(p, n, cell):
    F = [Image.open(f).convert('RGBA') for f in sorted(glob.glob(str(W / p)), key=lambda f: int(f.rsplit('_', 1)[1][:-4]))]; F = [F[round(i * (len(F) - 1) / (n - 1))] for i in range(n)]; bb = np.array([f.getbbox() or (999, 999, 0, 0) for f in F]); b = (*bb[:, :2].min(0), *bb[:, 2:].max(0)); o = Image.new('RGBA', (cell[0] * n, cell[1]))
    for i, f in enumerate(F): x = np.asarray(f.crop([int(v) for v in b]).resize(cell, Image.LANCZOS)).copy(); x[..., :3] = np.clip(x[..., :3].max(2) * 1.15, 0, 255)[..., None]; o.paste(Image.fromarray(x, 'RGBA'), (i * cell[0], 0))
    return [url(o, 72), n]
FX = dict(bolt=seq('dl/2d-spell*/x*/fx1_blue_topEffect/*.png', 10, (96, 200)), boom=seq('dl/2d-spell*/x*/fx7_energyBall/*.png', 10, (160, 160)), fire=seq('dl/2d-spell*/x*/fx2_swordFire/*.png', 10, (200, 100)), ball=seq('dl/2d-spell*/x*/fx8_lighteningBall/*.png', 10, (160, 160)))
def leaf(): x = np.asarray(op(tx + 'leaf.png').convert('RGB'), 'f4'); n = len(x) // 6; c = x[2:n - 2, 2:n - 2]; a = np.clip(c.max(2) * 3 - 60, 0, 255); return url(Image.fromarray(np.dstack([c, a]).astype('u1'), 'RGBA').resize((64, 64), Image.LANCZOS), 85)
tx = 'dl/free-mega*/x*/*/Assets/*/Texture/'; al = lambda n, s: (lambda g: url(Image.merge('RGBA', [Image.new('L', g.size, 255)] * 3 + [g]), 76))(op(tx + n).convert('RGB').convert('L').resize((s, s), Image.LANCZOS)); TX = dict(cloud=al('realcloud 1.png', 256), star=al('shape3.png', 256), ray=al('ray2.png', 128), leaf=leaf())
r = lambda n: Image.open(one(f'dl/mountain-skyboxes/x*/*/Ryfjallet/{n}.jpg')).convert('RGB').resize((1024, 1024), Image.LANCZOS); a, b = r('negz'), r('negx'); sky = Image.new('RGB', (2048, 660)); sky.paste(a.crop((0, 0, 1024, 660)), (0, 0)); sky.paste(b.crop((0, 0, 1024, 660)), (1024, 0)); sky.save(W / 'skytest.png'); sky = url(sky.crop((330, 90, 1580, 652)), 80)
gi = json.load(open(W / 'gi/package/icons.json'))['icons']; GL = {k: gi[v]['body'] for k, v in dict(coin='two-coins', ingot='gold-bar', x='cancel', set='cog', gift='present', dice='dice-six-faces-five', cam='binoculars', time='hourglass', up='upgrade').items() if v in gi}
j = 'var ART=' + json.dumps(dict(icon=IC, ui=UI, tree=T, circle=C, wing=wing, fx=FX, tex=TX, glyph=GL)) + ';var SKY=' + json.dumps(sky) + ';\n'; (pathlib.Path(__file__).parent.parent / 'web/pack/art.js').write_text(j); print('art', len(j) >> 10, 'KB', {k: len(json.dumps(v)) >> 10 for k, v in dict(icon=IC, ui=UI, tree=T, circle=C, wing=wing, fx=FX, tex=TX, sky=sky).items()}, list(GL))
