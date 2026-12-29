"""Turns the CC0 VRoid sample avatars into game figures: one skeleton, one mesh, one painted texture each.
usage: heroes.py <folder with the unpacked .vrm files> <output folder> [names]"""
import json, struct, sys, io, math, glob, pathlib
import numpy as np
from PIL import Image, ImageFilter
SRC, OUT = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
BONES = ['hips', 'spine', 'chest', 'neck', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR', 'hair', 'skF', 'skB', 'skL', 'skR', 'shL', 'shR']
PARENT = [-1, 0, 1, 2, 3, 22, 5, 6, 23, 8, 9, 0, 11, 12, 0, 14, 15, 4, 0, 0, 0, 0, 2, 2]; BI = {b: k for k, b in enumerate(BONES)}
MAP = {'hips': 'hips', 'spine': 'spine', 'chest': 'chest', 'upperChest': 'chest', 'neck': 'neck', 'head': 'head', 'leftEye': 'head', 'rightEye': 'head', 'jaw': 'head'}
for s, c in (('left', 'L'), ('right', 'R')):
    MAP.update({s + 'Shoulder': 'sh' + c, s + 'UpperArm': 'arm' + c, s + 'LowerArm': 'fore' + c, s + 'Hand': 'hand' + c, s + 'UpperLeg': 'leg' + c, s + 'LowerLeg': 'shin' + c, s + 'Foot': 'foot' + c, s + 'Toes': 'foot' + c})
def rot(axis, a):
    c, s = math.cos(a), math.sin(a); x, y, z = axis; m = np.eye(4); m[:3, :3] = [[c + x*x*(1-c), x*y*(1-c) - z*s, x*z*(1-c) + y*s], [y*x*(1-c) + z*s, c + y*y*(1-c), y*z*(1-c) - x*s], [z*x*(1-c) - y*s, z*y*(1-c) + x*s, c + z*z*(1-c)]]; return m
class Vrm:
    cache = {}
    def __new__(cls, name):
        if name not in cls.cache: o = super().__new__(cls); o.load(name); cls.cache[name] = o
        return cls.cache[name]
    def load(self, name):
        b = open(next(SRC.rglob(name + '.vrm')), 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; self.j = j = json.loads(b[20:20 + n]); self.bin = b[28 + n:]; N = j['nodes']; self.par = {c: k for k, x in enumerate(N) for c in x.get('children', [])}
        loc = []
        for x in N:
            m = np.eye(4); q = x.get('rotation', [0, 0, 0, 1]); X, Y, Z, W = q; m[:3, :3] = np.array([[1 - 2*(Y*Y + Z*Z), 2*(X*Y - Z*W), 2*(X*Z + Y*W)], [2*(X*Y + Z*W), 1 - 2*(X*X + Z*Z), 2*(Y*Z - X*W)], [2*(X*Z - Y*W), 2*(Y*Z + X*W), 1 - 2*(X*X + Y*Y)]]) * np.array(x.get('scale', [1, 1, 1])); m[:3, 3] = x.get('translation', [0, 0, 0]); loc.append(m)
        def world(k): return loc[k] if k not in self.par else world(self.par[k]) @ loc[k]
        self.rest = [world(k) for k in range(len(N))]; self.hum = {h['bone']: h['node'] for h in j['extensions']['VRM']['humanoid']['humanBones']}; inv = {v: k for k, v in self.hum.items()}
        self.b = {}; # node -> our bone
        for k in range(len(N)):
            q = k
            while q is not None and q not in inv: q = self.par.get(q)
            h = inv.get(q, 'hips'); s = 'L' if h.startswith('left') else 'R'; self.b[k] = MAP.get(h) or 'hand' + s
        # a grip: curl every finger around the hand's length axis
        cur = [None] * len(N)
        def go(k, m):
            t = loc[k]; h = inv.get(k, '')
            if any(f in h for f in ('Index', 'Middle', 'Ring', 'Little')): t = t @ rot((0, 0, 1), (1.15 if 'Proximal' in h else 1.25 if 'Inter' in h else .7) * (1 if h.startswith('left') else -1))
            elif 'Thumb' in h: t = t @ rot((0, 1, 0), .5 * (1 if h.startswith('left') else -1))
            cur[k] = m @ t
            for c in N[k].get('children', []): go(c, cur[k])
        for r in [k for k in range(len(N)) if k not in self.par]: go(r, np.eye(4))
        self.cur = cur; self.img = {}
    def acc(self, k):
        a = self.j['accessors'][k]; v = self.j['bufferViews'][a['bufferView']]; t = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']]; c = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride', 0) or np.dtype(t).itemsize * c
        r = np.ndarray((a['count'], c), t, self.bin, o, (st, np.dtype(t).itemsize)); return r.copy()
    def image(self, mat):
        t = self.j['materials'][mat].get('pbrMetallicRoughness', {}).get('baseColorTexture'); k = self.j['textures'][t['index']]['source']
        if k not in self.img: v = self.j['bufferViews'][self.j['images'][k]['bufferView']]; o = v.get('byteOffset', 0); self.img[k] = Image.open(io.BytesIO(self.bin[o:o + v['byteLength']])).convert('RGBA')
        return self.img[k]
    def parts(self, want):
        for n in self.j['nodes']:
            if 'mesh' not in n: continue
            sk = self.j['skins'][n['skin']]; ibm = self.acc(sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1); M = np.array([self.cur[q] @ ibm[k] for k, q in enumerate(sk['joints'])]); bones = np.array([BI[self.b[q]] for q in sk['joints']])
            for p in self.j['meshes'][n['mesh']]['primitives']:
                mat = p['material']; name = self.j['materials'][mat]['name']
                if not want(name): continue
                A = p['attributes']; J = self.acc(A['JOINTS_0']).astype(int); W = self.acc(A['WEIGHTS_0']).astype(float); W /= np.maximum(W.sum(1, keepdims=True), 1e-9); P = self.acc(A['POSITION']); Nn = self.acc(A['NORMAL']); T = np.einsum('vk,vkij->vij', W, M[J])
                P = np.einsum('vij,vj->vi', T, np.c_[P, np.ones(len(P))])[:, :3] * [-1, 1, -1]; Nn = np.einsum('vij,vj->vi', T[:, :3, :3], Nn) * [-1, 1, -1]; Nn /= np.maximum(np.linalg.norm(Nn, axis=1, keepdims=True), 1e-9); w = np.zeros((len(P), len(BONES)))
                for k in range(4): np.add.at(w, (np.arange(len(P)), bones[J[:, k]]), W[:, k])
                idx = self.acc(p['indices']).reshape(-1, 3).astype(int); use = np.unique(idx); re = np.full(len(P), -1); re[use] = np.arange(len(use))
                yield dict(name=name, P=P[use], N=Nn[use], uv=self.acc(A['TEXCOORD_0'])[use].astype(float), W=w[use], idx=re[idx], img=self.image(mat))
    def joint(self, b): h = [k for k, v in MAP.items() if v == b][0]; h = {'chest': 'chest'}.get(b, h); return self.rest[self.hum[h]][:3, 3] * [-1, 1, -1]
def hexc(h): return np.array([int(h[k:k + 2], 16) for k in (1, 3, 5)], float) / 255
def lum(a): return a[..., 0] * .3 + a[..., 1] * .59 + a[..., 2] * .11
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mixc(a, b, t): return a * (1 - t[..., None]) + b * t[..., None]
def raster(part, size):  # position and normal for every texel, a little wider than each triangle
    h = w = size; pos = np.zeros((h, w, 3)); nor = np.zeros((h, w, 3)); hit = np.zeros((h, w), bool); uv = part['uv'] % 1.0001 * [w, h]
    for t in part['idx']:
        a, b, c = uv[t]; x0, y0 = np.floor(np.minimum(np.minimum(a, b), c) - 1.5).astype(int); x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c) + 1.5).astype(int); x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, w), min(y1, h); d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(d) < 1e-9 or x1 <= x0 or y1 <= y0: continue
        Y, X = np.mgrid[y0:y1, x0:x1] + .5; u = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / d; v = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / d; q = 1 - u - v; e = 2.2 / max(math.sqrt(abs(d)), 1); inside = (u > -e) & (v > -e) & (q > -e); strict = (u >= 0) & (v >= 0) & (q >= 0); s = np.s_[y0:y1, x0:x1]; put = inside & (strict | ~hit[s])
        for A, V in ((pos, part['P']), (nor, part['N'])): A[s][put] = (u[..., None] * V[t[0]] + v[..., None] * V[t[1]] + q[..., None] * V[t[2]])[put]
        hit[s] |= put
    return pos, nor, hit
def flowers(p2, cell, seed, size=.5):  # a scattered five-petal pattern on a plane; returns petal mask, heart mask, random tone
    g = np.floor(p2 / cell); best = np.zeros(p2.shape[:-1]); core = best.copy(); tone = best.copy()
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            c = g + [dx, dy]; r = lambda k: np.modf(np.abs(np.sin(c[..., 0] * 127.1 + c[..., 1] * 311.7 + seed * 17.3 + k * 74.7) * 43758.5453))[0]; o = (c + .5 + np.stack([r(1) - .5, r(2) - .5], -1) * .7) * cell; d = p2 - o; R = np.hypot(d[..., 0], d[..., 1]); a = np.arctan2(d[..., 1], d[..., 0]) + r(3) * 6.28; rad = cell * size * (.45 + .55 * r(4)) * (r(5) > .3); ca = np.abs(np.cos(a * 2.5)); edge = rad * (.5 + .5 * ca ** .6 - .13 * np.clip(ca - .93, 0, 1) / .07); m = 1 - ss(edge * .86, edge * 1.0 + 1e-6, R); m = np.where(rad > 0, m, 0); put = m > best; best = np.where(put, m, best); tone = np.where(put, r(6), tone); core = np.where(put, 1 - ss(rad * .12, rad * .2 + 1e-6, R), core)
    return best, core, tone
def paint(part, o, J, size=1024):  # cloth colours come from where a texel sits on the body, light and folds from the original texture
    pos, nor, hit = raster(part, size); im = np.asarray(part['img'].resize((size, size), Image.LANCZOS), float) / 255; L = lum(im); ref = np.percentile(L[hit], 88) if hit.any() else 1; sh = np.clip(L / ref, .25, 1.08)[..., None]; x, y, z = pos[..., 0], pos[..., 1], pos[..., 2]; waist, neck, arm = J['spine'][1], J['neck'][1], J['armL']; A, B, C, D = (hexc(o[k]) for k in ('main', 'second', 'trim', 'inner')); col = np.broadcast_to(A, pos.shape).copy()
    on_arm = (np.abs(x) > arm[0] + .035) & (y > arm[1] - .22); f = z > np.interp(y, [waist, neck], [0, -.02])
    q = np.where(on_arm[..., None], np.stack([np.abs(x) * 1.0, np.arctan2(y - arm[1], z - arm[2]) * .07], -1), np.stack([np.arctan2(x, z) * .19, y], -1)); m, c, t = flowers(q, o.get('cell', .075), o.get('seed', 1)); low = np.where(on_arm, ss(arm[0] + .1, arm[0] + .42, np.abs(x)), ss(waist + .25, waist - .35, y))
    col = mixc(col, B, low * o.get('grad', .85)); m2, c2, t2 = flowers(q + 3.3, o.get('cell', .075) * .55, 9, .42); fl = o.get('flower', .9); col = mixc(col, mixc(np.broadcast_to(hexc(o['fl1']), pos.shape), hexc(o['fl2']), t2), m2 * fl * .55 * low); col = mixc(col, mixc(np.broadcast_to(hexc(o['fl1']), pos.shape), hexc(o['fl2']), t), m * fl * (.25 + .75 * low)); col = mixc(col, hexc('#ffe9a8'), c * m * fl)
    if o.get('kimono', 1):  # crossed collar: left over right
        e = lambda s: s * x * 1.05 + (neck + .015 - y) * -.52; body = ~on_arm & f & (y > waist - .02); d1 = e(1) ; d2 = e(-1); vneck = np.maximum(d1, d2)
        for d, over in ((d2, 0), (d1, 1)):
            band = body & (np.abs(d + .035) < .024) & (over | (d1 > -.03)); line = body & (np.abs(np.abs(d + .035) - .024) < .004) & (over | (d1 > -.03)); col = np.where(band[..., None], C, col); col = np.where(line[..., None], hexc(o['line']), col)
        opening = body & (d1 > -.008) & (d2 > -.008) & (y > waist + .1); col = np.where(opening[..., None], D, col)
    obi = ~on_arm & (y < waist + .125) & (y > waist - .02)
    if o.get('obi'):
        k = (y - waist + .02) / .145; ob = np.broadcast_to(hexc(o['obi']), pos.shape); st = np.abs(np.sin(np.arctan2(x, z) * 14 + y * 60)) ** 8; ob = mixc(ob, C, st * .35); ob = np.where((np.abs(k - .5) < .1)[..., None], hexc(o['line']), ob); ob = np.where(((k < .07) | (k > .93))[..., None], C, ob); col = np.where(obi[..., None], ob, col)
    if o.get('plates'):  # painted armour for the chest: rows of scales
        zone = ~on_arm & (y < neck - .05) & (y > waist + .1); row = np.floor((y - waist) / .035); u = np.modf(np.abs(np.arctan2(x, z) * 9 + row * .5))[0]; v = np.modf((y - waist) / .035)[0]; sc = np.clip(1.15 - np.abs(u - .5) * .5 - v * .55, .35, 1.2); ar = hexc(o['plates']) * sc[..., None]; ar = np.where((v < .12)[..., None], hexc(o['line']), ar); col = np.where(zone[..., None], ar, col)
    cuff = on_arm & (np.abs(x) > J['handL'][0] - .055); col = np.where(cuff[..., None], C, col)
    out = np.clip(col * (.42 + .62 * sh), 0, 1); a = im[..., 3:]; return Image.fromarray((np.concatenate([out, a], -1) * 255).astype('u1'), 'RGBA')
def tint(img, dark, light, power=1.0):  # recolours hair, trousers or shoes and keeps the drawn strands
    a = np.asarray(img, float) / 255; L = lum(a); m = a[..., 3] > .1; lo, hi = (np.percentile(L[m], 3), np.percentile(L[m], 97)) if m.any() else (0, 1); t = np.clip((L - lo) / max(hi - lo, .02), 0, 1) ** power; shine = np.clip((t - .8) / .2, 0, 1) ** 2 * .35; return Image.fromarray((np.concatenate([mixc(mixc(np.broadcast_to(hexc(dark), a.shape[:2] + (3,)), hexc(light), t), np.ones(3), shine * (power > 1)), a[..., 3:]], -1) * 255).astype('u1'), 'RGBA')
def iris(img, c):
    a = np.asarray(img, float) / 255; L = lum(a); t = np.clip(L * 1.25, 0, 1); d = hexc(c) * .28; col = mixc(np.broadcast_to(d, a.shape[:2] + (3,)), hexc(c), ss(.15, .6, t)); col = mixc(col, np.array([1, .94, 1.]), ss(.7, 1, t) * .7); return Image.fromarray((np.clip(np.concatenate([col, a[..., 3:]], -1), 0, 1) * 255).astype('u1'), 'RGBA')
def cloth_tex(o, size=1024):  # fabric for the long skirt and the sleeves: u around, v downwards
    v, u = np.mgrid[0:size, 0:size] / size; A, B, C = (hexc(o[k]) for k in ('skirt', 'second', 'trim')); col = mixc(np.broadcast_to(A, (size, size, 3)), B, ss(.3, 1, v) * o.get('grad', .85)); P2 = np.stack([u * 3, v * 1.35], -1); m, c, t = flowers(P2, .17, 5, .55); m2, c2, t2 = flowers(P2 + 7, .085, 8, .45); fl = o.get('flower', .9); k = (.08 + .92 * ss(.3, .95, v)) * fl; col = mixc(col, mixc(np.broadcast_to(hexc(o['fl1']), col.shape), hexc(o['fl2']), t2), m2 * k * .6); col = mixc(col, mixc(np.broadcast_to(hexc(o['fl1']), col.shape), hexc(o['fl2']), t), m * k); col = mixc(col, hexc('#ffe9a8'), c * m * k); col = np.where((v > .955)[..., None], C, col); col = np.where((np.abs(v - .945) < .008)[..., None], hexc(o['line']), col); fold = .86 + .14 * np.cos(u * math.pi * 2 * 14) - .08 * (1 - ss(0, .15, v)); return Image.fromarray((np.clip(np.concatenate([col * fold[..., None], np.ones((size, size, 1))], -1), 0, 1) * 255).astype('u1'), 'RGBA')
def grid(P, uvs, W, closed, img, name):  # rows x columns of points to one double-sided part
    r, c = P.shape[:2]; idx = [];
    for j in range(r - 1):
        for k in range(c - 1): a, b = j * c + k, j * c + k + 1; idx += [[a, a + c, b], [b, a + c, b + c]]
    idx = np.array(idx); V = P.reshape(-1, 3); fn = np.cross(V[idx[:, 1]] - V[idx[:, 0]], V[idx[:, 2]] - V[idx[:, 0]]); N = np.zeros_like(V)
    for k in range(3): np.add.at(N, idx[:, k], fn)
    if closed: N = N.reshape(r, c, 3); s = N[:, 0] + N[:, -1]; N[:, 0] = N[:, -1] = s; N = N.reshape(-1, 3)
    N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); return dict(name=name, P=V, N=N, uv=uvs.reshape(-1, 2), W=W.reshape(-1, len(BONES)), idx=idx, img=img)
def skirt(o, J, top, bottom, r0, r1, img, slit=0, rows=9, cols=49):
    P = np.zeros((rows, cols, 3)); W = np.zeros((rows, cols, len(BONES))); uv = np.zeros((rows, cols, 2)); c0 = J['hips'][2]
    for j in range(rows):
        v = j / (rows - 1); y = top + (bottom - top) * v; r = r0 + (r1 - r0) * v ** .8
        for k in range(cols):
            u = k / (cols - 1); a = math.pi + u * 2 * math.pi if not slit else slit * (1 - v * 0) + u * (2 * math.pi - 2 * slit); f = 1 + .055 * v * math.cos(a * 12) + .02 * v * math.cos(a * 5); P[j, k] = [math.sin(a) * r * f * 1.08, y, math.cos(a) * r * f * .93 + c0 - .01 * v]; uv[j, k] = [u, v]; s, c = math.sin(a), math.cos(a); w = np.array([max(c, 0), max(-c, 0), max(s, 0), max(-s, 0)]) ** 1.5; w /= w.sum(); g = min(1, v * 1.6); W[j, k, 0] = 1 - g; W[j, k, [BI['skF'], BI['skB'], BI['skL'], BI['skR']]] = w * g
    return grid(P, uv, W, not slit, img, 'skirt')
def sleeve(o, J, s, img, length=.34):  # a wide kimono sleeve that falls behind the forearm
    c = 'L' if s > 0 else 'R'; a, h = J['fore' + c], J['hand' + c]; rows, cols = 9, 15; P = np.zeros((rows, cols, 3)); W = np.zeros((rows, cols, len(BONES))); uv = np.zeros((rows, cols, 2)); x0 = abs(a[0]) - .1; x1 = abs(h[0]) - .015
    for j in range(rows):
        v = j / (rows - 1); x = x0 + (x1 - x0) * v; d = length * v ** 1.3
        for k in range(cols):
            t = k / (cols - 1) * 2 * math.pi; r = .052 + .012 * v; y, z = math.cos(t) * r, math.sin(t) * r; e = max(0, -math.cos(t - .0)) ** .8; P[j, k] = [s * (x + .01 * e), a[1] + y - d * e * .62, a[2] + z * (1 - .45 * e * v) - d * e * .72]; uv[j, k] = [k / (cols - 1), .12 + v * .86]; q = ss(x0, abs(a[0]) + .05, x); W[j, k, BI['fore' + c]] = q; W[j, k, BI['arm' + c]] = 1 - q
    return grid(P, uv, W, True, img, 'sleeve')
def build(name, o):
    v = Vrm(o['body']); J = {b: v.joint(b) for b in MAP.values()}; drop = o.get('drop', ()); parts = [p for p in v.parts(lambda n: 'HAIR' not in n and not any(d in n for d in drop))]
    if o.get('hair'):
        hv = Vrm(o['hair']); hh = hv.joint('head'); hp = [p for p in hv.parts(lambda n: 'HAIR' in n and not any(d in n for d in o.get('hdrop', ())))]; k = o.get('hscale', 1)
        for p in hp: p = dict(p); p['P'] = (p['P'] - hh) * k + J['head']; p['W'] = np.zeros_like(p['W']); p['W'][:, BI['head']] = 1; parts.append(p)
    out = []; made = {}
    for p in parts:
        n = p['name']; src = id(p['img']), n; p = dict(p, P=p['P'].copy(), W=p['W'].copy())
        if 'HAIR' in n: p['img'] = tint(p['img'].resize((256, 256), Image.LANCZOS), *o['hairc'], 2.1); p['size'] = 256; w = ss(J['neck'][1] + .04, J['neck'][1] - .2, p['P'][:, 1]) * .95; p['W'][:, BI['hair']] = w; p['W'][:, BI['head']] = 1 - w
        elif 'EyeIris' in n: p['img'] = iris(p['img'].resize((256, 256), Image.LANCZOS), o['eye']); p['size'] = 256
        elif 'FaceBrow' in n: p['img'] = tint(p['img'], o['hairc'][0], o['hairc'][0]); p['size'] = 256
        elif 'SKIN' in n:
            p['size'] = 512
            if o.get('skin'): a = np.asarray(p['img'].resize((512, 512), Image.LANCZOS), float) / 255; a = a.copy(); a[..., :3] *= hexc(o['skin']); p['img'] = Image.fromarray((np.clip(a, 0, 1) * 255).astype('u1'), 'RGBA')
            if o.get('tights') and 'Body' in n:  # dark leggings, always, whatever the skirt does
                pos, _, hit = raster(p, 512); a = np.asarray(p['img'].resize((512, 512), Image.LANCZOS), float) / 255; on = hit & (pos[..., 1] < J['hips'][1] + .16) & (np.abs(pos[..., 0]) < .4); sh = np.clip(lum(a) / .85, .5, 1.1)[..., None]; a = np.where(on[..., None], np.concatenate([hexc(o['tights']) * sh * 1.6, np.ones(a.shape[:2] + (1,))], -1), a); p['img'] = Image.fromarray((np.clip(a, 0, 1) * 255).astype('u1'), 'RGBA')
        elif any(k in n for k in ('Tops', 'Onepice')): p['img'] = paint(p, o, J); p['size'] = 1024
        elif 'Bottoms' in n: p['img'] = tint(p['img'], *o['pants']); p['size'] = 256
        elif 'Shoes' in n: p['img'] = tint(p['img'], *o['shoes']); p['size'] = 256
        else: p['size'] = 256
        p['img'] = made.setdefault(src, p['img'])  # parts of one material share one picture
        if any(k in n for k in ('Onepice', 'Tops')) :  # what hangs below the waist follows the skirt bones
            y = p['P'][:, 1]; g = ss(J['hips'][1] + .02, J['hips'][1] - .16, y) * (np.abs(p['P'][:, 0]) < .5); a = np.arctan2(p['P'][:, 0], p['P'][:, 2]); s, c = np.sin(a), np.cos(a); w = np.maximum(np.stack([c, -c, s, -s], 1), 0) ** 1.5; w /= w.sum(1, keepdims=True); p['W'] *= (1 - g)[:, None]
            for k, b in enumerate(('skF', 'skB', 'skL', 'skR')): p['W'][:, BI[b]] += w[:, k] * g
        out.append(p)
    ct = cloth_tex(o)
    if o.get('long'):
        for p in out:
            if any(k in p['name'] for k in ('Onepice', 'Tops')): cut = J['hips'][1] + o['long'].get('cut', -.02); p['idx'] = p['idx'][~((p['P'][p['idx']][:, :, 1] < cut).all(1) & (np.abs(p['P'][p['idx']][:, :, 0]) < .5).all(1))]
    if o.get('long'): L = o['long']; out.append(dict(skirt(o, J, J['hips'][1] + L.get('top', .13), L.get('hem', .1), L.get('r0', .118), L.get('r1', .36), ct, L.get('slit', 0)), size=512))
    if o.get('sleeves'): out += [dict(sleeve(o, J, s, ct, o['sleeves']), size=512) for s in (1, -1)]
    # grown-up proportions: longer legs, smaller head
    hy, ny = J['hips'][1], J['head'][1]; leg, hs = o.get('leg', 1.1), o.get('head', .9)
    def tall(P): P = P.copy(); y = P[:, 1]; P[:, 1] = np.where(y < hy, y * leg, y + hy * (leg - 1)); return P
    piv = tall(J['head'][None])[0]; JJ = {b: tall(p[None])[0] for b, p in J.items()}
    for p in out: h = p['W'][:, BI['head']] + p['W'][:, BI['hair']]; q = tall(p['P']); p['P'] = q + (q - piv) * ((hs - 1) * h)[:, None]
    JJ['hair'] = JJ['head'] + [0, .0, -.05]; w = JJ['hips'] + [0, .05, 0]
    for b, d in (('skF', [0, 0, .1]), ('skB', [0, 0, -.1]), ('skL', [.1, 0, 0]), ('skR', [-.1, 0, 0])): JJ[b] = w + d
    pack(name, out, JJ, o)
def pack(name, parts, J, o):  # one texture sheet, one mesh
    uniq = {}; AW = 2048; boxes = []
    for p in parts: uniq.setdefault(id(p['img']), [p['img'], p['size'], 0])[2] = 1
    items = sorted(uniq.items(), key=lambda q: -q[1][1]); free = [(0, 0, 1024), (1024, 0, 1024)] + [(k * 1024, 1024, 1024) for k in range(2)]; place = {}
    for k, (im, s, _) in items:
        free.sort(key=lambda f: (f[2], f[1], f[0])); f = next(q for q in free if q[2] >= s); free.remove(f); x, y, w = f
        while w > s: w //= 2; free += [(x + w, y, w), (x, y + w, w), (x + w, y + w, w)]
        place[k] = (x, y, s)
    H = max(y + s for x, y, s in place.values()); H = 1024 if H <= 1024 else 2048; sheet = np.zeros((H, AW, 4), 'u1')
    for k, (im, s, _) in items:
        a = np.asarray(im.resize((s, s), Image.LANCZOS)).copy(); al = a[..., 3] > 8; b = Image.fromarray(a[..., :3])  # spread colour under the transparent pixels so no dark rims appear
        fill = np.asarray(Image.fromarray(np.where(al[..., None], a[..., :3], 0).astype('u1')).filter(ImageFilter.GaussianBlur(6)), float); wt = np.asarray(Image.fromarray((al * 255).astype('u1')).filter(ImageFilter.GaussianBlur(6)), float)[..., None] / 255; a[..., :3] = np.where(al[..., None], a[..., :3], np.clip(fill / np.maximum(wt, .02), 0, 255)); x, y, _ = place[k]; sheet[y:y + s, x:x + s] = a
    P, N, UV, JI, WT, I = [], [], [], [], [], []; base = 0
    for p in parts:
        x, y, s = place[id(p['img'])]; u = np.clip(p['uv'] - np.floor(np.minimum(p['uv'].min(0), 0)) * 0, 0, 1) if p['uv'].min() >= -.01 and p['uv'].max() <= 1.01 else p['uv'] % 1; u = (u * (s - 2) + 1 + [x, y]) / [AW, H]; o4 = np.argsort(-p['W'], 1)[:, :4]; w4 = np.take_along_axis(p['W'], o4, 1); w4 /= np.maximum(w4.sum(1, keepdims=True), 1e-9)
        P.append(p['P']); N.append(p['N']); UV.append(u); JI.append(o4); WT.append(w4); I.append(p['idx'] + base); base += len(p['P'])
    P, N, UV, JI, WT, I = map(np.concatenate, (P, N, UV, JI, WT, I)); open(OUT / (name + '.bin'), 'wb').write(b''.join(q.tobytes() for q in (P.astype('<f4'), N.astype('<f4'), UV.astype('<f4'), WT.astype('<f4'), I.astype('<u4'), JI.astype('u1')))); Image.fromarray(sheet, 'RGBA').save(OUT / (name + '.webp'), quality=84, alpha_quality=80, method=6, exact=True)
    json.dump({'name': name, 'n': len(P), 'tri': len(I), 'bones': BONES, 'parent': PARENT, 'joints': [[round(float(q), 4) for q in J[b]] for b in BONES]}, open(OUT / (name + '.json'), 'w')); print(name, len(P), 'points', len(I), 'triangles', sheet.shape, (OUT / (name + '.webp')).stat().st_size // 1024, 'KB')
exec(open(pathlib.Path(__file__).parent / 'wardrobe.py').read())
if __name__ == '__main__':
    for n in sys.argv[3:] or HERO: build(n, HERO[n])
