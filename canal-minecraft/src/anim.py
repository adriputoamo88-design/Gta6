# -*- coding: utf-8 -*-
"""Escenas 3D animadas de bloques (todo dibujado por código, diseño propio del canal).

- Cámara isométrica (misma orientación que art.cube).
- Islas flotantes de bloques.
- Personaje articulado de cajas (minero del canal) y mobs genéricos.
- Partículas, objetos que caen, rayos, lluvia, explosiones, antorchas, portales, haces de luz.
- Plantillas de escena: mine, build, torch, explode, mob, walk, craft.
"""
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

import art
from art import tex, sprite, cube, add_glow, GOLD, WHITE, INK

CY = math.cos(math.radians(45)); SY = math.sin(math.radians(45))
CP = math.cos(math.radians(30)); SP = math.sin(math.radians(30))
LIGHT = np.array([0.55, 1.0, 0.1]); LIGHT = LIGHT / np.linalg.norm(LIGHT)


def clamp(p): return max(0.0, min(1.0, p))
def ease(p): p = clamp(p); return 1 - (1 - p) ** 3
def back(p):
    p = clamp(p); c = 1.9; return 1 + (c + 1) * (p - 1) ** 3 + c * (p - 1) ** 2
def bounce(p):
    p = clamp(p); n, d = 7.5625, 2.75
    if p < 1 / d: return n * p * p
    if p < 2 / d: p -= 1.5 / d; return n * p * p + 0.75
    if p < 2.5 / d: p -= 2.25 / d; return n * p * p + 0.9375
    p -= 2.625 / d; return n * p * p + 0.984375


class Cam:
    """Proyección isométrica. Coordenadas del mundo en bloques; el centro del bloque está en enteros."""
    def __init__(self, bs, ox, oy):
        self.bs = bs; self.s = bs / 2 / 1.75; self.ox, self.oy = ox, oy

    def p(self, x, y, z):
        X, Y, Z = 2 * x, 2 * y, 2 * z
        xr = X * CY - Z * SY; zr = X * SY + Z * CY
        yr = Y * CP - zr * SP; d = Y * SP + zr * CP
        return self.ox + xr * self.s, self.oy - yr * self.s, d

    def depth(self, x, y, z):
        return (2 * y) * SP + ((2 * x) * SY + (2 * z) * CY) * CP


def cam_normal_depth(n):
    return n[1] * SP + (n[0] * SY + n[2] * CY) * CP


_BLK = {}


def blk(top, side, bs, dark=0.0):
    k = (top, side, bs, round(dark, 2))
    if k not in _BLK:
        im = cube(top, side, bs)
        if dark:
            a = np.array(im).astype(np.float32); a[..., :3] *= (1 - dark); im = Image.fromarray(a.clip(0, 255).astype(np.uint8), "RGBA")
        _BLK[k] = im
    return _BLK[k]


def paste_c(dst, im, x, y):
    dst.alpha_composite(im, (int(round(x - im.width / 2)), int(round(y - im.height / 2)))) if 0 <= int(round(x - im.width / 2)) and 0 <= int(round(y - im.height / 2)) and int(round(x - im.width / 2)) + im.width <= dst.width and int(round(y - im.height / 2)) + im.height <= dst.height else dst.paste(im, (int(round(x - im.width / 2)), int(round(y - im.height / 2))), im)


GROUNDS = {
    "grass": (("grass_top", "grass_side"), "dirt", "stone"),
    "stone": (("stone", None), "stone", "deepslate"),
    "deep": (("deepslate", None), "deepslate", "deepslate"),
    "ice": (("snow", None), "packed_ice", "packed_ice"),
    "nether": (("netherrack", None), "netherrack", "netherrack"),
    "end": (("end_stone", None), "end_stone", "end_stone"),
    "sand": (("sand", None), "sandstone", "sandstone"),
    "sculk": (("sculk", None), "deepslate", "deepslate"),
    "mycelium": (("mycelium_top", "mycelium_side"), "dirt", "stone"),
    "badlands": (("red_sand", None), "terracotta", "terracotta"),
}


class Island:
    """Isla flotante estática (capa y<=0) prerenderizada en una imagen."""
    def __init__(self, cam, size, kind="grass", nx=3, nz=3, dark=0.0, seed=3, holes=(), water=(), lava=()):
        self.cam = cam; rnd = random.Random(seed)
        top, mid, low = GROUNDS[kind]
        blocks = []
        for x in range(-nx, nx + 1):
            for z in range(-nz, nz + 1):
                if (x, z) in holes: continue
                t = ("water", None) if (x, z) in water else (("lava", None) if (x, z) in lava else top)
                blocks.append((x, 0, z, t))
                edge = abs(x) == nx or abs(z) == nz
                if not (edge and rnd.random() < 0.35): blocks.append((x, -1, z, (mid, None)))
                if abs(x) < nx - 1 and abs(z) < nz - 1 and rnd.random() < 0.8: blocks.append((x, -2, z, (low, None)))
                if abs(x) < nx - 2 and abs(z) < nz - 2 and rnd.random() < 0.5: blocks.append((x, -3, z, (low, None)))
        blocks.sort(key=lambda b: cam.depth(b[0], b[1], b[2]))
        self.img = Image.new("RGBA", size, (0, 0, 0, 0))
        for (x, y, z, (t, s)) in blocks:
            sx, sy, _ = cam.p(x, y, z)
            im = blk(t, s, cam.bs, dark)
            self.img.alpha_composite(im, (int(sx - im.width / 2), int(sy - im.height / 2)))
        sh = self.img.getchannel("A").filter(ImageFilter.GaussianBlur(18)).point(lambda v: int(v * 0.35))
        glow = Image.new("RGBA", size, (0, 0, 0, 0)); glow.putalpha(sh)
        base = Image.new("RGBA", size, (0, 0, 0, 0)); base.alpha_composite(glow, (0, 14)); base.alpha_composite(self.img)
        self.img = base


# ================================================================ personaje y mobs de cajas
SKINS = {
    "minero": dict(skin=(232, 184, 146), shirt=(232, 112, 40), pants=(96, 70, 48), boots=(46, 36, 30), helmet=(250, 204, 40),
                   eyes=(34, 34, 44), hair=(90, 56, 30)),
    "zombi": dict(skin=(98, 150, 86), shirt=(86, 96, 104), pants=(62, 62, 74), boots=(48, 48, 56), eyes=(24, 34, 24), hair=(66, 104, 58)),
    "ahogado": dict(skin=(86, 156, 150), shirt=(60, 112, 120), pants=(46, 84, 96), boots=(36, 60, 70), eyes=(160, 240, 255), hair=(50, 110, 100)),
    "saqueador": dict(skin=(128, 134, 132), shirt=(58, 58, 66), pants=(40, 40, 48), boots=(30, 30, 34), eyes=(40, 70, 50), hair=(36, 36, 40)),
    "aldeano": dict(skin=(196, 146, 112), shirt=(118, 84, 58), pants=(118, 84, 58), boots=(84, 60, 44), eyes=(40, 130, 60), hair=(92, 62, 40)),
    "momificado": dict(skin=(176, 150, 104), shirt=(132, 112, 78), pants=(104, 88, 62), boots=(80, 66, 46), eyes=(52, 40, 24), hair=(140, 116, 80)),
    "esqueleto_wither": dict(skin=(52, 54, 58), shirt=(40, 42, 46), pants=(34, 36, 40), boots=(24, 24, 28), eyes=(14, 14, 16), hair=(44, 46, 50)),
    "frostbite": dict(skin=(140, 182, 212), shirt=(214, 232, 248), pants=(108, 140, 172), boots=(70, 96, 130), eyes=(120, 224, 255), hair=(242, 248, 255)),
}


def _part_boxes(sk):
    B = [
        ("leg_l", (-2, 0, -4), (4, 12, 4), sk["pants"], (0, 12, -2)),
        ("leg_r", (-2, 0, 0), (4, 12, 4), sk["pants"], (0, 12, 2)),
        ("body", (-2, 12, -4), (4, 12, 8), sk["shirt"], None),
        ("arm_l", (-2, 12, -8), (4, 12, 4), sk["shirt"], (0, 22, -6)),
        ("arm_r", (-2, 12, 4), (4, 12, 4), sk["shirt"], (0, 22, 6)),
        ("head", (-4, 24, -4), (8, 8, 8), sk["skin"], (0, 24, 0)),
    ]
    if sk.get("helmet"):
        B.append(("helmet", (-4.6, 29.4, -4.6), (9.2, 3.4, 9.2), sk["helmet"], (0, 24, 0)))
    return B


def _decals(name, sk):
    D = {}
    side = ("+x", "-x", "+z", "-z")
    if name in ("arm_l", "arm_r"):
        for f in side: D.setdefault(f, []).append((0, 0.72, 1, 1, sk["skin"]))
        D["-y"] = [(0, 0, 1, 1, sk["skin"])]
    if name in ("leg_l", "leg_r"):
        for f in side: D.setdefault(f, []).append((0, 0.75, 1, 1, sk["boots"]))
    if name == "body":
        D["+x"] = [(0, 0.82, 1, 1, sk["pants"]), (0.0, 0.0, 0.18, 0.82, sk["pants"]), (0.82, 0.0, 1.0, 0.82, sk["pants"])] if sk.get("helmet") else []
    if name == "head":
        e = sk["eyes"]; w = (245, 245, 245)
        D["+x"] = [(0.125, 0.44, 0.375, 0.62, w), (0.625, 0.44, 0.875, 0.62, w),
                   (0.25, 0.44, 0.375, 0.62, e), (0.625, 0.44, 0.75, 0.62, e),
                   (0.36, 0.74, 0.64, 0.8, tuple(int(c * 0.6) for c in sk["skin"]))]
        if sk.get("hair") and not sk.get("helmet"):
            D["+y"] = [(0, 0, 1, 1, sk["hair"])]
            for f in side: D.setdefault(f, []).append((0, 0, 1, 0.22, sk["hair"]))
            D["-x"].append((0, 0, 1, 0.55, sk["hair"])) if "-x" in D else None
        elif sk.get("hair"):
            for f in ("-x", "+z", "-z"): D.setdefault(f, []).append((0, 0.0, 1, 0.3, sk["hair"]))
    if name == "helmet":
        D["+x"] = [(0.36, 0.15, 0.64, 0.85, (255, 250, 200))]
    return D


def _face_corners(mn, sz):
    x0, y0, z0 = mn; x1, y1, z1 = x0 + sz[0], y0 + sz[1], z0 + sz[2]
    return {
        "+x": ((1, 0, 0), [(x1, y1, z0), (x1, y1, z1), (x1, y0, z1), (x1, y0, z0)]),
        "-x": ((-1, 0, 0), [(x0, y1, z1), (x0, y1, z0), (x0, y0, z0), (x0, y0, z1)]),
        "+y": ((0, 1, 0), [(x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)]),
        "-y": ((0, -1, 0), [(x0, y0, z1), (x1, y0, z1), (x1, y0, z0), (x0, y0, z0)]),
        "+z": ((0, 0, 1), [(x1, y1, z1), (x0, y1, z1), (x0, y0, z1), (x1, y0, z1)]),
        "-z": ((0, 0, -1), [(x0, y1, z0), (x1, y1, z0), (x1, y0, z0), (x0, y0, z0)]),
    }


def _shade(col, n):
    k = 0.58 + 0.42 * max(0.0, float(np.dot(n, LIGHT)))
    return tuple(int(c * k) for c in col)


class Figure:
    """Humanoide de cajas. pose: dict con ángulos (rad) arm_l, arm_r, leg_l, leg_r, head."""
    def __init__(self, skin="minero", scale=1.0, held=None, shield=False, aura=None):
        self.sk = SKINS[skin] if isinstance(skin, str) else skin
        self.scale = scale; self.held = held; self.shield = shield; self.aura = aura
        self.boxes = _part_boxes(self.sk)
        self.dec = {b[0]: _decals(b[0], self.sk) for b in self.boxes}

    def draw(self, dst, cam, pos, yaw, pose, alpha=1.0, flash=0.0):
        SS = 2
        cyw, syw = math.cos(math.radians(yaw)), math.sin(math.radians(yaw))
        k = self.scale / 16.0
        def world(p):
            x, y, z = p
            return (pos[0] + (x * cyw - z * syw) * k, pos[1] + y * k, pos[2] + (x * syw + z * cyw) * k)
        def rotl(p, piv, a):
            if not piv or not a: return p
            dx, dy = p[0] - piv[0], p[1] - piv[1]
            return (piv[0] + dx * math.cos(a) - dy * math.sin(a), piv[1] + dx * math.sin(a) + dy * math.cos(a), p[2])
        def rotv(n, a):
            if not a: return n
            return (n[0] * math.cos(a) - n[1] * math.sin(a), n[0] * math.sin(a) + n[1] * math.cos(a), n[2])
        polys = []; hand = None; lhand = None
        for (name, mn, sz, col, piv) in self.boxes:
            a = pose.get("head" if name == "helmet" else name, 0.0)
            faces = _face_corners(mn, sz)
            cpos = world(rotl((mn[0] + sz[0] / 2, mn[1] + sz[1] / 2, mn[2] + sz[2] / 2), piv, a))
            bd = cam.depth(*cpos)
            for fk, (n, cs) in faces.items():
                nl = rotv(n, a); nw = (nl[0] * cyw - nl[2] * syw, nl[1], nl[0] * syw + nl[2] * cyw)
                if cam_normal_depth(nw) <= 1e-3: continue
                pts = [cam.p(*world(rotl(c, piv, a)))[:2] for c in cs]
                polys.append((bd, pts, _shade(col, nw), [(u0, v0, u1, v1, _shade(dc, nw)) for (u0, v0, u1, v1, dc) in self.dec[name].get(fk, [])]))
            if name == "arm_r":
                sh = cam.p(*world(rotl((0, 22, 6), piv, a)))[:2]; hd = cam.p(*world(rotl((0.5, 12.5, 6), piv, a)))
                hand = (sh, hd[:2], hd[2])
            if name == "arm_l":
                hd = cam.p(*world(rotl((1.5, 13, -6), piv, a))); lhand = (hd[:2], hd[2])
        xs = [p[0] for _, ps, _, _ in polys for p in ps]; ys = [p[1] for _, ps, _, _ in polys for p in ps]
        if not xs: return
        pad = int(cam.bs * 0.9 * self.scale) + 20
        x0, y0 = int(min(xs)) - pad, int(min(ys)) - pad; x1, y1 = int(max(xs)) + pad, int(max(ys)) + pad
        W_, H_ = x1 - x0, y1 - y0
        can = Image.new("RGBA", (W_ * SS, H_ * SS), (0, 0, 0, 0)); d = ImageDraw.Draw(can)
        def L(p): return ((p[0] - x0) * SS, (p[1] - y0) * SS)
        def bil(pts, u, v):
            a_ = (pts[0][0] + (pts[1][0] - pts[0][0]) * u, pts[0][1] + (pts[1][1] - pts[0][1]) * u)
            b_ = (pts[3][0] + (pts[2][0] - pts[3][0]) * u, pts[3][1] + (pts[2][1] - pts[3][1]) * u)
            return (a_[0] + (b_[0] - a_[0]) * v, a_[1] + (b_[1] - a_[1]) * v)
        polys.sort(key=lambda q: q[0])
        for bd, pts, col, decs in polys:
            d.polygon([L(p) for p in pts], fill=col + (255,))
            for (u0, v0, u1, v1, dc) in decs:
                q = [bil(pts, u0, v0), bil(pts, u1, v0), bil(pts, u1, v1), bil(pts, u0, v1)]
                d.polygon([L(p) for p in q], fill=dc + (255,))
            d.line([L(p) for p in pts + [pts[0]]], fill=(0, 0, 0, 60), width=SS)
        im = can.resize((W_, H_), Image.LANCZOS)
        # objeto en la mano derecha (sprite girado siguiendo el brazo)
        if self.held and hand:
            (sx, sy), (hx, hy), _ = hand
            ang = math.degrees(math.atan2(hy - sy, hx - sx))
            S = int(cam.bs * 0.62 * self.scale)
            sp = sprite(self.held, S)
            rot = sp.rotate(-(ang + 45), resample=Image.BICUBIC, expand=True)
            # el mango (abajo-izquierda del sprite) va en la mano
            cxs, cys = sp.width / 2, sp.height / 2; gx, gy = sp.width * 0.16, sp.height * 0.82
            th = math.radians(ang + 45); vx, vy = gx - cxs, gy - cys
            rx, ry = vx * math.cos(th) - vy * math.sin(th), vx * math.sin(th) + vy * math.cos(th)
            px, py = hx - x0 - (rot.width / 2 + rx), hy - y0 - (rot.height / 2 + ry)
            im.alpha_composite(rot, (int(px), int(py))) if px >= 0 and py >= 0 and px + rot.width <= im.width and py + rot.height <= im.height else im.paste(rot, (int(px), int(py)), rot)
        if self.shield and lhand:
            S = int(cam.bs * 0.55 * self.scale); sp = sprite("shield", S)
            (hx, hy), _ = lhand
            im.paste(sp, (int(hx - x0 - S / 2), int(hy - y0 - S * 0.6)), sp)
        if flash > 0:
            wh = Image.new("RGBA", im.size, (255, 255, 255, 0)); wh.putalpha(im.getchannel("A").point(lambda v: int(v * flash)))
            im.alpha_composite(wh)
        if self.aura:
            g = Image.new("RGBA", im.size, self.aura + (0,)); g.putalpha(im.getchannel("A").filter(ImageFilter.GaussianBlur(10)).point(lambda v: min(255, int(v * 1.2))))
            g.alpha_composite(im); im = g
        if alpha < 1:
            im.putalpha(im.getchannel("A").point(lambda v: int(v * alpha)))
        dst.paste(im, (x0, y0), im)


class Cat:
    """Gato de cajas (diseño genérico)."""
    def __init__(self, col=(232, 150, 60)):
        self.col = col

    def draw(self, dst, cam, pos, yaw, t):
        f = Figure.__new__(Figure); f.scale = 1.0; f.held = None; f.shield = False; f.aura = None
        c = self.col; dk = tuple(int(v * 0.7) for v in c)
        tail = 0.4 * math.sin(t * 3)
        f.sk = dict(eyes=(60, 200, 80), skin=c)
        f.boxes = [("body", (-6, 4, -2.5), (12, 5, 5), c, None), ("head", (5, 6, -3), (5, 5, 6), c, None),
                   ("leg1", (-5, 0, -2.5), (2, 4, 2), dk, None), ("leg2", (-5, 0, 0.5), (2, 4, 2), dk, None),
                   ("leg3", (3, 0, -2.5), (2, 4, 2), dk, None), ("leg4", (3, 0, 0.5), (2, 4, 2), dk, None),
                   ("tail", (-12, 7, -0.75), (6, 1.5, 1.5), dk, (-6, 8, 0)), ("ear1", (7, 11, -2.5), (2, 1.5, 1.5), dk, None),
                   ("ear2", (7, 11, 1), (2, 1.5, 1.5), dk, None)]
        f.dec = {b[0]: {} for b in f.boxes}
        f.dec["head"] = {"+x": [(0.1, 0.3, 0.35, 0.5, (60, 200, 80)), (0.65, 0.3, 0.9, 0.5, (60, 200, 80)), (0.4, 0.6, 0.6, 0.75, (240, 160, 170))]}
        f.draw(dst, cam, pos, yaw, {"tail": tail})


# ================================================================ partículas y efectos
class Particles:
    def __init__(self, cam, seed=1):
        self.cam = cam; self.ps = []; self.rnd = random.Random(seed)

    def burst(self, t0, pos, colors, n=26, speed=3.2, up=3.5, size=(6, 13), life=(0.6, 1.2), g=-9.0):
        r = self.rnd
        for _ in range(n):
            v = (r.uniform(-1, 1) * speed, r.uniform(0.3, 1.0) * up, r.uniform(-1, 1) * speed)
            self.ps.append(dict(t0=t0, p=pos, v=v, c=r.choice(colors), s=r.randint(*size), life=r.uniform(*life), g=g))

    def smoke(self, t0, pos, n=12, col=(70, 70, 74)):
        r = self.rnd
        for _ in range(n):
            self.ps.append(dict(t0=t0 + r.uniform(0, 0.2), p=(pos[0] + r.uniform(-0.6, 0.6), pos[1], pos[2] + r.uniform(-0.6, 0.6)),
                                v=(r.uniform(-0.4, 0.4), r.uniform(0.6, 1.6), r.uniform(-0.4, 0.4)), c=col, s=r.randint(26, 46),
                                life=r.uniform(0.9, 1.6), g=0.0, smoke=True))

    def draw(self, dst, t):
        d = ImageDraw.Draw(dst)
        for q in self.ps:
            a = t - q["t0"]
            if a < 0 or a > q["life"]: continue
            x = q["p"][0] + q["v"][0] * a; y = q["p"][1] + q["v"][1] * a + 0.5 * q["g"] * a * a; z = q["p"][2] + q["v"][2] * a
            sx, sy, _ = self.cam.p(x, y, z)
            k = 1 - a / q["life"]
            if q.get("smoke"):
                s = q["s"] * (0.6 + 0.8 * (1 - k)); c = q["c"] + (int(150 * k),)
                d.rectangle([sx - s / 2, sy - s / 2, sx + s / 2, sy + s / 2], fill=c)
            else:
                s = max(2, q["s"] * (0.4 + 0.6 * k))
                d.rectangle([sx - s / 2, sy - s / 2, sx + s / 2, sy + s / 2], fill=tuple(q["c"]) + (255,))


def tex_colors(name, n=6):
    a = np.array(tex(name)).reshape(-1, 3)
    idx = np.random.default_rng(1).choice(len(a), n, replace=False)
    return [tuple(int(v) for v in a[i]) for i in idx]


def draw_item(dst, cam, pos, t, name, S, spin=True, glow=None):
    bob = 0.12 * math.sin(t * 3.2)
    sx, sy, _ = cam.p(pos[0], pos[1] + bob, pos[2])
    sp = sprite(name, S)
    if glow: sp = add_glow(sp, glow, 12, 0.9)
    if spin:
        w = max(4, int(sp.width * abs(math.cos(t * 2.6))))
        sp = sp.resize((w, sp.height), Image.NEAREST)
    shx, shy, _ = cam.p(pos[0], 0.52, pos[2])
    sd = ImageDraw.Draw(dst); sd.ellipse([shx - S * 0.3, shy - S * 0.08, shx + S * 0.3, shy + S * 0.08], fill=(0, 0, 0, 70))
    dst.alpha_composite(sp, (int(sx - sp.width / 2), int(sy - sp.height / 2))) if sx - sp.width / 2 >= 0 and sy - sp.height / 2 >= 0 else dst.paste(sp, (int(sx - sp.width / 2), int(sy - sp.height / 2)), sp)


def lightning(dst, p0, p1, seed, alpha=1.0):
    r = random.Random(seed)
    pts = [p0]; n = 9
    for i in range(1, n):
        f = i / n
        pts.append((p0[0] + (p1[0] - p0[0]) * f + r.uniform(-40, 40), p0[1] + (p1[1] - p0[1]) * f))
    pts.append(p1)
    lay = Image.new("RGBA", dst.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    d.line(pts, fill=(180, 210, 255, int(255 * alpha)), width=18)
    lay = lay.filter(ImageFilter.GaussianBlur(10))
    d = ImageDraw.Draw(lay); d.line(pts, fill=(255, 255, 255, int(255 * alpha)), width=6)
    dst.alpha_composite(lay)


def rain(dst, t, seed=2, n=90, col=(170, 190, 255, 150)):
    r = random.Random(seed); d = ImageDraw.Draw(dst); W_, H_ = dst.size
    for _ in range(n):
        x0 = r.uniform(0, W_ + 200); sp = r.uniform(900, 1400); ph = r.uniform(0, H_)
        y = (ph + t * sp) % (H_ + 100) - 50; x = x0 - (y * 0.25)
        d.line([(x, y), (x - 8, y + 34)], fill=col, width=3)


# ================================================================ escenas
class Scene:
    """Base: isla + objetos dinámicos ordenados por profundidad + zoom lento de cámara."""
    def __init__(self, sc, th, dur, W, H, bs=190, nx=2, nz=2, kind="grass", dark=0.0, oy=0.5, **kw):
        self.sc, self.th, self.dur = sc, th, dur
        oy = sc.get("oy", oy)  # altura de la isla en pantalla (más alto = más abajo), para no pisar los textos
        bs = sc.get("bs", bs)
        nx, nz = sc.get("nx", nx), sc.get("nz", nz)  # tamaño de la isla (2 = 5x5; 1 = 3x3, para ver el mob más grande)
        dark = sc.get("dark", dark if dark else (0.28 if th.get("music") == "noche" else 0.0))
        self.W, self.H = W, H
        self.cam = Cam(bs, W / 2, H * oy)
        self.island = Island(self.cam, (W, H), kind, nx, nz, dark=dark, holes=kw.get("holes", ()), water=kw.get("water", ()), lava=kw.get("lava", ()))
        self.parts = Particles(self.cam)
        self.sfx = []
        self.dark = dark

    def objects(self, t):
        return []

    def overlay(self, lay, t):
        pass

    def frame(self, t):
        lay = Image.new("RGBA", (self.W, self.H), (0, 0, 0, 0))
        # entrada: la isla sube desde abajo
        p = ease(t / 0.5)
        lay.alpha_composite(self.island.img, (0, int((1 - p) * 120)))
        objs = self.objects(t)
        objs.sort(key=lambda o: o[0])
        for _, fn in objs: fn(lay)
        self.parts.draw(lay, t)
        self.overlay(lay, t)
        if p < 1:
            lay.putalpha(lay.getchannel("A").point(lambda v: int(v * p)))
        z = 1 + 0.05 * clamp(t / max(1.0, self.dur))
        if z > 1.001:
            w, h = int(self.W * z), int(self.H * z)
            big = lay.resize((w, h), Image.BILINEAR)
            lay = big.crop(((w - self.W) // 2, (h - self.H) // 2, (w - self.W) // 2 + self.W, (h - self.H) // 2 + self.H))
        return lay

    def block_obj(self, x, y, z, top, side=None, dy=0.0, dark=None, scale=1.0, alpha=1.0):
        cam = self.cam; d = cam.depth(x, y, z)
        def fn(lay):
            sx, sy, _ = cam.p(x, y + dy, z)
            im = blk(top, side, cam.bs, self.dark if dark is None else dark)
            if scale != 1.0:
                im = im.resize((max(1, int(im.width * scale)), max(1, int(im.height * scale))), Image.BILINEAR)
            if alpha < 1:
                im = im.copy(); im.putalpha(im.getchannel("A").point(lambda v: int(v * alpha)))
            lay.alpha_composite(im, (int(sx - im.width / 2), int(sy - im.height / 2)))
        return (d, fn)


def walk_pose(t, speed=6.0, amp=0.6):
    s = math.sin(t * speed)
    return dict(leg_l=amp * s, leg_r=-amp * s, arm_l=-0.5 * amp * s, arm_r=0.5 * amp * s)


class Mine(Scene):
    """El minero pica un bloque: grietas, se rompe, partículas y caen objetos."""
    def __init__(self, sc, th, dur, W, H):
        kind = sc.get("ground", "stone")
        super().__init__(sc, th, dur, W, H, kind=kind)
        self.block = sc.get("block", ("deep_diamond_ore", None))
        self.drop = sc.get("drop", "diamond"); self.count = sc.get("count", 1)
        self.fig = Figure("minero", held=sc.get("tool", "pick_diamond"))
        self.tb = sc.get("break_t", min(dur * 0.55, 3.2))
        self.bpos = (1, 1, 0); self.cpos = (-0.6, 0.5, 0.2)
        self.parts.burst(self.tb, self.bpos, tex_colors(self.block[0]), n=34)
        self.sfx += [(self.tb, "break"), (self.tb + 0.35, "pop")]
        k = 0.5
        while k < self.tb - 0.1:
            self.sfx.append((k, "click")); k += 0.42
        self.label = art.text_img(f"+{self.count}" if self.count > 1 else "+1", art.SILK, 70, fill=GOLD, glow=(0, 0, 0), glow_r=8) if sc.get("plus", True) else None

    def objects(self, t):
        o = []
        if t < self.tb:
            st = min(9, int(10 * clamp((t - 0.4) / max(0.3, self.tb - 0.5))))
            top = self.block[0] + (f"#c{st}" if st > 0 else "")
            side = (self.block[1] + (f"#c{st}" if st > 0 else "")) if self.block[1] else None
            sh = 0.03 * math.sin(t * 40) if t > 0.4 else 0
            o.append(self.block_obj(self.bpos[0] + sh, self.bpos[1], self.bpos[2], top, side))
        swing = 0.0
        if t > 0.4 and t < self.tb + 0.1:
            ph = ((t - 0.4) % 0.42) / 0.42
            swing = 2.5 - 1.9 * (ph * 2 if ph < 0.5 else 2 - ph * 2)
        else:
            swing = 0.3 + 0.1 * math.sin(t * 2)
        pose = dict(arm_r=swing, arm_l=0.15 * math.sin(t * 2), head=-0.1)
        cp = self.cpos; cam = self.cam
        o.append((cam.depth(*cp) + 0.5, lambda lay, pose=pose: self.fig.draw(lay, cam, cp, 0, pose)))
        if t >= self.tb:
            for i in range(self.count):
                a = t - self.tb - i * 0.12
                if a < 0: continue
                off = ((i % 2) * 0.5 - 0.25, (i // 2) * 0.4 - 0.2)
                hy = 1.0 + 1.4 * (1 - bounce(a / 0.8))
                pos = (self.bpos[0] + off[0], hy, self.bpos[2] + off[1])
                o.append((cam.depth(*pos), lambda lay, pos=pos, a=a: draw_item(lay, cam, pos, a, self.drop, int(cam.bs * 0.42), glow=(255, 255, 255) if self.drop in ("diamond", "emerald") else None)))
        return o

    def overlay(self, lay, t):
        if self.label and t > self.tb + 0.35:
            p = back((t - self.tb - 0.35) / 0.4)
            sx, sy, _ = self.cam.p(self.bpos[0] + 0.6, 2.4 + 0.3 * clamp((t - self.tb) / 1.5), self.bpos[2])
            im = self.label.resize((max(1, int(self.label.width * p)), max(1, int(self.label.height * p))), Image.BILINEAR)
            lay.alpha_composite(im, (int(sx - im.width / 2), int(sy - im.height / 2)))


LIGHTS = {"glowstone": (1.0, False), "torch": (0.75, True), "lantern": (0.85, True), "glass_lit": (0.6, False), "sea_lantern": (1.0, False)}  # radio relativo, parpadea


class Build(Scene):
    """Los bloques caen uno a uno y forman una estructura. effect: portal, beam, obsidian.
    night=0.75: escena de noche; los bloques de luz (piedra luminosa, antorchas, faroles, ventanas encendidas)
    abren un círculo de luz cálida en la oscuridad, aunque queden tapados (luz escondida).
    Tipos extra: (x, y, z, "carpet", textura) alfombra; (x, y, z, "lantern", n) farol colgado de n bloques de cadena.
    Redstone sencilla: (x, y, z, "door") puerta de hierro de 2 bloques (bisagra a la izquierda, se abre hacia -z);
    (x, y, z, "plate"[, "wood"]) placa de presión; (x, y, z, "button") botón en la cara +z del bloque (x, y, z).
    walkers=[dict(skin, path=[(frac, x, z[, yaw]), ...], press=[frac...], punch=[frac...], held)]: personajes que
    caminan (frac = fracción de la duración). La puerta se abre mientras alguien pisa una placa o durante 1 s tras
    pulsar el botón (press). punch: golpea la puerta con la mano (no pasa nada)."""
    def __init__(self, sc, th, dur, W, H):
        self.night = sc.get("night", 0.0)
        if self.night: sc = dict(sc, dark=sc.get("dark", 0.0))
        super().__init__(sc, th, dur, W, H, kind=sc.get("ground", "grass"), nx=sc.get("nx", 2), nz=sc.get("nz", 2),
                         bs=sc.get("bs", 190), lava=tuple(sc.get("lava", ())), water=tuple(sc.get("water", ())))
        self.blocks = sc["blocks"]
        self.drop = sc.get("drop", 3.0)  # desde cuántos bloques de altura caen (menos en construcciones altas, para no pasar por el texto)
        n = len(self.blocks); end = sc.get("end_frac", 0.6) * dur
        self.times = [0.5 + i * (end - 0.5) / max(1, n - 1) for i in range(n)] if n > 1 else [0.6]
        pre = sc.get("prebuilt", 0)  # los primeros «pre» bloques ya están puestos (True: todos)
        pre = n if pre is True else pre
        self.times = [-1.0] * pre + ([0.5 + i * (end - 0.5) / max(1, n - pre - 1) for i in range(n - pre)] if n - pre > 1 else [0.6] * (n - pre))
        if sc.get("at"):  # at=[frac, ...]: momento exacto de cada bloque que no está ya puesto
            self.times = [-1.0] * pre + [f * dur for f in sc["at"]]
        # (x, y, z, "water", "fill"): el agua aparece sola (se rellena), sin caer ni sonar a bloque
        self.sfx += [(tt + 0.25, "place") for b, tt in zip(self.blocks, self.times) if tt >= 0 and not (len(b) > 4 and b[4] == "fill")]
        self.effect = sc.get("effect"); self.t_fx = self.times[-1] + 0.5
        if self.effect: self.sfx.append((self.t_fx, "ding"))
        self.fig = Figure("minero", held=sc.get("tool")) if sc.get("char", True) else None
        self.cpos = tuple(sc.get("char_pos", (-1.6, 0.5, 1.6)))
        # char_path=[(frac, x, y, z), ...]: el minero se mueve; al bajar cae con gravedad (salto al vacío) y al subir va
        # a velocidad constante (columna de burbujas). char_depth: cuánto se adelanta al dibujarlo (dentro de una columna).
        self.cpath = [(f * dur, x, y, z) for f, x, y, z in sc.get("char_path", [])]
        self.cdepth = sc.get("char_depth", 0.5)
        # splash=[frac, ...]: salpicadura de agua a los pies del minero en ese momento
        for f in sc.get("splash", []):
            p = self.char_at(f * dur)[0]
            self.parts.burst(f * dur, (p[0], p[1] + 0.1, p[2]), [(90, 150, 255), (150, 200, 255), (230, 245, 255)], n=34, speed=1.6, up=4.5, size=(6, 12), life=(0.4, 0.8), g=-12.0)
            self.sfx.append((f * dur, "splash"))
        # bubbles=(x, z, y0, y1): columna de burbujas (arena de almas debajo): suben desde y0 hasta y1
        bub = sc.get("bubbles")
        if bub:
            bx, bz, y0, y1 = bub; r = random.Random(11); h = y1 - y0; tt = self.times[-1] + 0.3
            self.sfx.append((tt, "splash"))
            while tt < dur:
                self.parts.burst(tt, (bx + r.uniform(-0.32, 0.32), y0, bz + r.uniform(-0.32, 0.32)), [(240, 250, 255), (180, 225, 255), (130, 195, 250)],
                                 n=1, speed=0.04, up=0.6, size=(8, 14), life=(h / 3.4, h / 3.0), g=4.0)
                tt += 0.045
        self.cat = Cat() if sc.get("cat") else None
        # objetos sueltos que caen (p. ej. a la lava). burn=True: se queman y desaparecen.
        self.items = []
        for it in sc.get("items", []):
            it = dict(it); it.setdefault("t0", 0.6)
            if it.get("burn"):
                it["tb"] = it["t0"] + it.get("burn_after", 1.2)
                p = (it["pos"][0], it["pos"][1] + 0.15, it["pos"][2])
                self.parts.burst(it["tb"], p, [(255, 140, 30), (255, 205, 70), (230, 70, 20)], n=24, speed=1.0, up=2.8, size=(6, 12), life=(0.4, 0.9), g=-2.0)
                self.parts.smoke(it["tb"] + 0.05, p, n=8, col=(120, 108, 102))
                self.sfx.append((it["tb"], "break"))
            self.sfx.append((it["t0"] + 0.4, "pop"))
            self.items.append(it)
        # personajes que caminan y redstone sencilla (placas, botón, puerta de hierro)
        self.walkers = []
        for w in sc.get("walkers", []):
            path = [(k[0] * dur, k[1], k[2], k[3] if len(k) > 3 else None) for k in w["path"]]
            self.walkers.append(dict(fig=Figure(w.get("skin", "minero"), held=w.get("held"), aura=w.get("aura")), skin=w.get("skin", "minero"), path=path,
                                     press=[f * dur for f in w.get("press", [])], punch=[f * dur for f in w.get("punch", [])]))
        if self.walkers: self.fig = None
        self.plates = [(b[0], b[2], tt, b[4] if len(b) > 4 else None) for b, tt in zip(self.blocks, self.times) if b[3] == "plate"]
        self.presses = [p for w in self.walkers for p in w["press"]]
        self.has_door = any(b[3] == "door" for b in self.blocks)
        prev = False; red = [(255, 40, 30), (210, 10, 10), (255, 120, 90)]
        for i in range(int(dur * 30)):
            tt = i / 30; a = self.active(tt)
            if a != prev:
                if self.has_door: self.sfx.append((tt + 0.05, "place"))
                if a and (self.plates or self.presses): self.sfx.append((tt, "click"))
                if a:  # chispas de redstone donde llega la señal
                    for b in self.blocks:
                        if b[3] in ("plate", "button", "door"):
                            p = (b[0], b[1] - 0.4, b[2]) if b[3] == "plate" else ((b[0], b[1], b[2] + 0.6) if b[3] == "button" else (b[0], b[1] + 0.2, b[2] + 0.5))
                            self.parts.burst(tt, p, red, n=10, speed=0.35, up=1.2, size=(5, 9), life=(0.35, 0.7), g=-1.5)
            prev = a
        for w in self.walkers:
            self.sfx += [(p, "click") for p in w["punch"]]

    def char_at(self, t):
        """Posición del minero en el segundo t y si está subiendo o bajando."""
        P = self.cpath
        if not P: return self.cpos, False
        if t <= P[0][0]: return P[0][1:], False
        for (t0, x0, y0, z0), (t1, x1, y1, z1) in zip(P, P[1:]):
            if t <= t1:
                a = (t - t0) / max(1e-6, t1 - t0); ay = a * a if y1 < y0 else a
                return (x0 + (x1 - x0) * a, y0 + (y1 - y0) * ay, z0 + (z1 - z0) * a), abs(y1 - y0) > 1e-6
        return P[-1][1:], False

    def walker_at(self, w, t):
        """Posición (x, z), yaw y si se está moviendo en el segundo t."""
        P = w["path"]
        yaw = P[0][3] if P[0][3] is not None else 45
        if t <= P[0][0]: return P[0][1], P[0][2], yaw, False
        for (t0, x0, z0, y0), (t1, x1, z1, y1) in zip(P, P[1:]):
            mv = abs(x1 - x0) + abs(z1 - z0) > 1e-6
            if mv: yaw = math.degrees(math.atan2(z1 - z0, x1 - x0))
            elif y1 is not None: yaw = y1
            if t <= t1:
                a = (t - t0) / max(1e-6, t1 - t0)
                return x0 + (x1 - x0) * a, z0 + (z1 - z0) * a, yaw, mv
        return P[-1][1], P[-1][2], (P[-1][3] if P[-1][3] is not None else yaw), False

    def touch(self, px, pz, t, wood=False):
        for w in self.walkers:
            x, z, _, _ = self.walker_at(w, t)
            if abs(x - px) < 0.5 and abs(z - pz) < 0.5: return True
        if wood:  # la placa de madera también la activa un objeto que cae encima
            for it in self.items:
                if t >= it["t0"] + 0.45 and abs(it["pos"][0] - px) < 0.5 and abs(it["pos"][2] - pz) < 0.5: return True
        return False

    def plate_on(self, px, pz, t, wood=False):
        """Pisada ahora o hace menos de medio segundo (la placa tarda un poco en soltarse)."""
        return any(self.touch(px, pz, t - k * 0.1, wood) for k in range(6))

    def active(self, t):
        """La puerta recibe señal: alguien pisa una placa o el botón está pulsado (1 s, como el de piedra)."""
        if any(p <= t < p + 1.0 for p in self.presses): return True
        return any(self.plate_on(px, pz, t, k == "wood") for (px, pz, tp, k) in self.plates if t >= tp + 0.3)

    def door_open(self, t):
        s = sum(self.active(t - k * 0.05) for k in range(6)) / 6
        return s * s * (3 - 2 * s)

    def box(self, lay, pos, boxes, yaw=0):
        f = Figure.__new__(Figure); f.scale = 1.0; f.held = None; f.shield = False; f.aura = None
        f.boxes = [(b[0], b[1], b[2], b[3], None) for b in boxes]
        f.dec = {b[0]: (b[4] if len(b) > 4 else {}) for b in boxes}
        f.draw(lay, self.cam, pos, yaw, {})

    def door(self, lay, x, y, z, t):
        """Puerta de hierro: gris claro, dos ventanitas arriba y franjas abajo."""
        k = 1 - self.dark
        c = tuple(int(v * k) for v in (214, 216, 222)); dk = tuple(int(v * k) for v in (92, 96, 108)); md = tuple(int(v * k) for v in (170, 172, 182))
        dec = [(0.12, 0.06, 0.44, 0.3, dk), (0.56, 0.06, 0.88, 0.3, dk), (0.06, 0.38, 0.94, 0.41, md),
               (0.06, 0.6, 0.94, 0.63, md), (0.06, 0.8, 0.94, 0.83, md), (0.0, 0.0, 0.05, 1.0, md), (0.95, 0.0, 1.0, 1.0, md)]
        self.box(lay, (x - 0.5, y, z + 0.4), [("d", (0, -8, -1.5), (16, 32, 3), c, {"+z": dec, "-z": dec})], yaw=-88 * self.door_open(t))

    def plate(self, lay, x, y, z, t, kind=None):
        on = self.plate_on(x, z, t, kind == "wood")
        c = (176, 138, 86) if kind == "wood" else (150, 150, 152)
        c = tuple(int(v * (1 - self.dark)) for v in c)
        self.box(lay, (x, y, z), [("p", (-7, -8, -7), (14, 0.5 if on else 1.2, 14), c)])

    def button(self, lay, x, y, z, t):
        on = any(p <= t < p + 1.0 for p in self.presses)
        c = tuple(int(v * (1 - self.dark)) for v in (150, 150, 152))
        self.box(lay, (x, y, z + 0.5), [("b", (-4, -2.5, 0), (8, 5, 1.0 if on else 2.6), c)])

    def objects(self, t):
        o = []; cam = self.cam
        for it in self.items:
            if t < it["t0"] or ("tb" in it and t >= it["tb"] + 0.1): continue
            x, y, z = it["pos"]; yy = y + (1 - ease((t - it["t0"]) / 0.45)) * 2.5
            S = int(cam.bs * it.get("size", 0.6))
            glow = it.get("glow")
            if "tb" in it and t > it["tb"] - 0.5: glow = (255, 110, 20)
            o.append((cam.depth(x, y, z) + 0.3, lambda lay, x=x, yy=yy, z=z, it=it, S=S, glow=glow:
                      draw_item(lay, cam, (x, yy, z), t, it["name"], S, spin=False, glow=glow)))
        for (spec, tt) in zip(self.blocks, self.times):
            if t < tt: continue
            x, y, z, top = spec[:4]; side = spec[4] if len(spec) > 4 else None
            a = (t - tt) / 0.5
            dy = (1 - bounce(a)) * self.drop
            if top == "fence":
                o.append((cam.depth(x, y, z), lambda lay, x=x, y=y, z=z, dy=dy: self.fence(lay, x, y + dy, z)))
            elif top == "torch":
                o.append((cam.depth(x, y, z), lambda lay, x=x, y=y, z=z, dy=dy: self.torch(lay, x, y + dy, z, t)))
            elif top == "carpet":
                o.append((cam.depth(x, y - 0.45, z), lambda lay, x=x, y=y, z=z, dy=dy, tx=side or "wool_red": self.carpet(lay, x, y + dy, z, tx)))
            elif top == "lantern":
                o.append((cam.depth(x, y, z) + 0.2, lambda lay, x=x, y=y, z=z, dy=dy, ch=(side or 0): self.lantern(lay, x, y + dy, z, t, ch)))
            elif top == "door":
                a = math.radians(-88 * self.door_open(t))
                cx, cz = x - 0.5 + 0.5 * math.cos(a), z + 0.4 + 0.5 * math.sin(a)
                o.append((cam.depth(cx, y + 0.5, cz), lambda lay, x=x, y=y, z=z, dy=dy: self.door(lay, x, y + dy, z, t)))
            elif top == "plate":
                o.append((cam.depth(x, y - 0.5, z), lambda lay, x=x, y=y, z=z, dy=dy, k=side: self.plate(lay, x, y + dy, z, t, k)))
            elif top == "button":
                o.append((cam.depth(x, y, z + 0.5) + 0.1, lambda lay, x=x, y=y, z=z, dy=dy: self.button(lay, x, y + dy, z, t)))
            elif side == "fill":
                o.append(self.block_obj(x, y, z, top, None, alpha=clamp(a * 1.4)))
            else:
                o.append(self.block_obj(x, y, z, top, side, dy=dy))
        if self.fig:
            cp, moving = self.char_at(t)
            pose = dict(arm_r=0.3 + 0.15 * math.sin(t * 2), arm_l=-0.1, head=0.05 * math.sin(t))
            if moving: pose = dict(arm_r=2.7, arm_l=2.7, leg_l=0.25, leg_r=-0.25, head=-0.1)
            o.append((cam.depth(*cp) + self.cdepth, lambda lay, pose=pose, cp=cp: self.fig.draw(lay, cam, cp, self.sc.get("char_yaw", 45), pose)))
        for w in self.walkers:
            x, z, yaw, mv = self.walker_at(w, t)
            pose = walk_pose(t, 9, 0.6) if mv else dict(arm_r=0.15 + 0.1 * math.sin(t * 2), arm_l=-0.1, head=0.05 * math.sin(t))
            if w["skin"] in ("zombi", "ahogado", "frostbite", "momificado"): pose.update(arm_l=1.4, arm_r=1.4)
            for p in w["press"] + w["punch"]:
                if p - 0.3 <= t < p + 0.25: pose["arm_r"] = 1.5 * math.sin(math.pi * clamp((t - p + 0.3) / 0.55))
            o.append((cam.depth(x, 0.5, z) + 0.5, lambda lay, w=w, p=(x, 0.5 + (0.03 * abs(math.sin(t * 9)) if mv else 0), z), yaw=yaw, pose=pose:
                      w["fig"].draw(lay, cam, p, yaw, pose)))
        if self.cat:
            cp = tuple(self.sc.get("cat_pos", (1.4, 0.5, 1.6)))
            o.append((cam.depth(*cp) + 0.5, lambda lay: self.cat.draw(lay, cam, cp, 200, t)))
        return o

    def fence(self, lay, x, y, z):
        cam = self.cam; s = cam.s
        f = Figure.__new__(Figure); f.scale = 1.0; f.held = None; f.shield = False; f.aura = None
        c = (170, 132, 82)
        f.boxes = [("p", (-2, -8, -2), (4, 16, 4), c, None), ("r1", (-2, -2, -8), (2, 3, 16), c, None), ("r2", (-2, 4, -8), (2, 3, 16), c, None)]
        f.dec = {"p": {}, "r1": {}, "r2": {}}
        f.draw(lay, cam, (x, y, z), 0, {})

    def torch(self, lay, x, y, z, t):
        sx, sy, _ = self.cam.p(x, y, z)
        sp = sprite("torch", int(self.cam.bs * 0.55))
        lay.alpha_composite(sp, (int(sx - sp.width / 2), int(sy - sp.height * 0.75)))

    def carpet(self, lay, x, y, z, tx):
        """Alfombra: una capa fina (1/16 de bloque) sobre el bloque de abajo."""
        cam = self.cam; y0 = y - 0.5; y1 = y0 + 0.07
        P = lambda a, b, c: cam.p(a, b, c)[:2]
        top = [P(x - 0.5, y1, z - 0.5), P(x + 0.5, y1, z - 0.5), P(x + 0.5, y1, z + 0.5), P(x - 0.5, y1, z + 0.5)]
        fz = [P(x - 0.5, y1, z + 0.5), P(x + 0.5, y1, z + 0.5), P(x + 0.5, y0, z + 0.5), P(x - 0.5, y0, z + 0.5)]
        fx = [P(x + 0.5, y1, z + 0.5), P(x + 0.5, y1, z - 0.5), P(x + 0.5, y0, z - 0.5), P(x + 0.5, y0, z + 0.5)]
        xs = [p[0] for p in top + fz + fx]; ys = [p[1] for p in top + fz + fx]
        bx, by = int(min(xs)) - 2, int(min(ys)) - 2; w, h = int(max(xs)) - bx + 3, int(max(ys)) - by + 3
        im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); T = 64
        k = 1 - self.dark
        src = tex(tx).resize((T, T), Image.NEAREST).convert("RGBA")
        loc = [(px - bx, py - by) for px, py in top]
        warped = src.transform((w, h), Image.PERSPECTIVE, art._persp_coeffs(loc, [(0, 0), (T, 0), (T, T), (0, T)]), Image.NEAREST)
        m = Image.new("L", (w, h), 0); ImageDraw.Draw(m).polygon(loc, fill=255); warped.putalpha(m)
        if k < 1: warped = Image.fromarray((np.array(warped, np.float32) * [k, k, k, 1]).astype(np.uint8), "RGBA")
        im.alpha_composite(warped)
        d = ImageDraw.Draw(im); base = np.array(tex(tx)).reshape(-1, 3).mean(0)
        for poly, sh in ((fz, 0.62), (fx, 0.8)):
            d.polygon([(px - bx, py - by) for px, py in poly], fill=tuple(int(c * sh * k) for c in base) + (255,))
        d.line(loc + [loc[0]], fill=(0, 0, 0, 70), width=2)
        lay.alpha_composite(im, (bx, by)) if bx >= 0 and by >= 0 and bx + w <= lay.width and by + h <= lay.height else lay.paste(im, (bx, by), im)

    def lantern(self, lay, x, y, z, t, chain=0):
        """Farol colgado de una cadena que baja desde el bloque de arriba (chain: bloques de cadena entre medias)."""
        cam = self.cam; s = cam.s
        sx, sy, _ = cam.p(x, y - 0.1, z); hx, hy, _ = cam.p(x, y + 0.5 + chain, z)
        sway = 0.04 * s * math.sin(t * 2.2 + x)
        d = ImageDraw.Draw(lay)
        bw, bh = 1.0 * s, 1.15 * s
        top_y = sy - bh / 2 - 0.22 * s
        n = max(2, int((top_y - hy) / (0.28 * s)))
        for i in range(n):  # eslabones
            cy_ = hy + (i + 0.5) * (top_y - hy) / n; cx_ = hx + (sx + sway - hx) * (i + 0.5) / n
            if i % 2 == 0: d.ellipse([cx_ - 0.11 * s, cy_ - 0.17 * s, cx_ + 0.11 * s, cy_ + 0.17 * s], outline=(150, 156, 170), width=max(3, int(0.08 * s)))
            else: d.line([(cx_, cy_ - 0.17 * s), (cx_, cy_ + 0.17 * s)], fill=(120, 126, 140), width=max(3, int(0.1 * s)))
        cx = sx + sway
        d.rectangle([cx - bw * 0.32, top_y, cx + bw * 0.32, top_y + 0.22 * s], fill=(58, 62, 72), outline=INK, width=2)
        d.rectangle([cx - bw / 2, top_y + 0.22 * s, cx + bw / 2, top_y + 0.22 * s + bh], fill=(58, 62, 72), outline=INK, width=2)
        f = 0.9 + 0.1 * math.sin(t * 9 + x * 3)
        g = (255, int(190 * f), int(90 * f))
        d.rectangle([cx - bw * 0.36, top_y + 0.22 * s + bh * 0.16, cx + bw * 0.36, top_y + 0.22 * s + bh * 0.84], fill=g)
        d.rectangle([cx - bw * 0.14, top_y + 0.22 * s + bh * 0.3, cx + bw * 0.14, top_y + 0.22 * s + bh * 0.7], fill=(255, 240, 180))
        d.line([(cx - bw / 2, top_y + 0.22 * s + bh * 0.5), (cx + bw / 2, top_y + 0.22 * s + bh * 0.5)], fill=(58, 62, 72), width=max(2, int(0.06 * s)))

    def lights(self, t):
        """Luces ya colocadas: (x, y, z, intensidad 0-1, radio relativo, parpadea)."""
        out = []
        for spec, tt in zip(self.blocks, self.times):
            top = spec[3]
            if top not in LIGHTS or t < tt + 0.3: continue
            r, fl = LIGHTS[top]
            out.append((spec[0], spec[1] - (0.1 if top == "lantern" else 0.0), spec[2], ease((t - tt - 0.3) / 0.5), r, fl))
        return out

    def night_level(self, t):
        """dawn=(t0, t1): la noche se va y se hace de día entre t0 y t1 (por ejemplo, para /time set day)."""
        d = self.sc.get("dawn")
        if not d: return self.night
        return self.night * (1 - ease((t - d[0]) / max(0.05, d[1] - d[0])))

    def night_overlay(self, lay, t):
        base = 255 * self.night_level(t); q = 4
        w, h = lay.width // q, lay.height // q
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        dk = np.full((h, w), base, np.float32)
        for (x, y, z, k, r, fl) in self.lights(t):
            sx, sy, _ = self.cam.p(x, y, z)
            R = (1.7 * r * self.cam.bs / q) * (0.94 + 0.06 * math.sin(t * 9 + x * 5) if fl else 1.0) * (0.35 + 0.65 * k)
            dd = np.sqrt(((xx - sx / q) / R) ** 2 + ((yy - sy / q) / (R * 0.8)) ** 2)
            v = np.clip((dd - 0.2) / 0.8, 0, 1); v = v * v * (3 - 2 * v)
            dk = np.minimum(dk, base * (1 - k + k * v))
        dk_im = Image.fromarray(dk.astype(np.uint8)).resize(lay.size, Image.BILINEAR)
        A = np.array(lay.getchannel("A"), np.float32) / 255
        dkA = np.array(dk_im, np.float32)
        sh = Image.new("RGBA", lay.size, (6, 8, 24, 0)); sh.putalpha(Image.fromarray((dkA * A).astype(np.uint8))); lay.alpha_composite(sh)
        warm = Image.new("RGBA", lay.size, (255, 172, 70, 0)); warm.putalpha(Image.fromarray(((base - dkA).clip(0, 255) * 0.3 * A).astype(np.uint8)))
        lay.alpha_composite(warm)

    def overlay(self, lay, t):
        if self.night and self.night_level(t) > 0.01: self.night_overlay(lay, t)
        if not self.effect or t < self.t_fx: return
        a = clamp((t - self.t_fx) / 0.6); cam = self.cam
        if self.effect == "portal":
            x0, x1, y0, y1, zp = self.sc["portal"]
            pts = [cam.p(x0 - 0.5, y1 + 0.5, zp)[:2], cam.p(x1 + 0.5, y1 + 0.5, zp)[:2], cam.p(x1 + 0.5, y0 - 0.5, zp)[:2], cam.p(x0 - 0.5, y0 - 0.5, zp)[:2]]
            l2 = Image.new("RGBA", lay.size, (0, 0, 0, 0)); d = ImageDraw.Draw(l2)
            d.polygon(pts, fill=(150, 60, 230, int(200 * a)))
            for k in range(7):
                ph = (t * 0.7 + k / 7) % 1.0
                yy = y0 - 0.5 + (y1 - y0 + 1) * ph
                d.line([cam.p(x0 - 0.5, yy, zp)[:2], cam.p(x1 + 0.5, yy + 0.4 * math.sin(t * 3 + k), zp)[:2]], fill=(210, 150, 255, int(170 * a)), width=8)
            l2 = l2.filter(ImageFilter.GaussianBlur(2)); lay.alpha_composite(l2)
            if int(t * 30) % 3 == 0:
                self.parts.burst(t, ((x0 + x1) / 2, (y0 + y1) / 2, zp), [(190, 120, 255), (230, 190, 255)], n=3, speed=0.8, up=1.0, size=(5, 9), life=(0.6, 1.0), g=0.5)
        elif self.effect == "beam":
            bx, by, bz = self.sc["beam"]
            top = cam.p(bx, by + 0.5, bz)[:2]
            l2 = Image.new("RGBA", lay.size, (0, 0, 0, 0)); d = ImageDraw.Draw(l2)
            w = 26 + 6 * math.sin(t * 6)
            d.rectangle([top[0] - w, 0, top[0] + w, top[1]], fill=(170, 240, 255, int(150 * a)))
            l2 = l2.filter(ImageFilter.GaussianBlur(14)); d = ImageDraw.Draw(l2)
            d.rectangle([top[0] - w * 0.35, 0, top[0] + w * 0.35, top[1]], fill=(255, 255, 255, int(230 * a)))
            lay.alpha_composite(l2)


class Torch(Scene):
    """Isla a oscuras con monstruos; al poner antorchas se ilumina y desaparecen."""
    def __init__(self, sc, th, dur, W, H):
        super().__init__(sc, th, dur, W, H, kind=sc.get("ground", "grass"), dark=0.0)
        self.mobs = [(x, 0.5, z, yaw) for (x, z, yaw) in sc.get("mobs", [(1.2, -1.2, 200), (-1.4, 0.9, 250), (1.5, 1.4, 220)])]
        self.torches = [(x, 0.5, z) for (x, z) in sc.get("torches", [(0.0, 0.0), (-1.3, -1.3), (1.6, 0.8)])]
        n = len(self.torches); self.tt = [0.9 + i * (dur * 0.55 - 0.9) / max(1, n - 1) for i in range(n)]
        self.sfx += [(t + 0.1, "place") for t in self.tt]
        self.fig = Figure(sc.get("mob", "zombi"))

    def objects(self, t):
        o = []; cam = self.cam
        for (x, y, z, yaw) in self.mobs:
            lit = min([math.hypot(x - tx, z - tz) for (tx, _, tz), tt in zip(self.torches, self.tt) if t > tt] or [99])
            if lit < 2.6:
                fade = 1 - clamp((t - min(tt for (tx, _, tz), tt in zip(self.torches, self.tt) if t > tt and math.hypot(x - tx, z - tz) < 2.6)) / 0.6)
            else:
                fade = 1.0
            if fade <= 0: continue
            pose = dict(arm_l=1.4, arm_r=1.4, **{k: v for k, v in walk_pose(t + x, 4, 0.25).items() if k.startswith("leg")})
            o.append((cam.depth(x, y, z) + 0.5, lambda lay, x=x, y=y, z=z, yaw=yaw, pose=pose, fade=fade: self.fig.draw(lay, cam, (x, y, z), yaw, pose, alpha=fade)))
        for (x, y, z), tt in zip(self.torches, self.tt):
            if t < tt: continue
            dy = (1 - bounce((t - tt) / 0.4)) * 1.5
            def fn(lay, x=x, y=y + dy, z=z):
                sx, sy, _ = cam.p(x, y, z); sp = sprite("torch", int(cam.bs * 0.5))
                lay.alpha_composite(sp, (int(sx - sp.width / 2), int(sy - sp.height * 0.8)))
            o.append((cam.depth(x, y, z), fn))
        return o

    def overlay(self, lay, t):
        dk = Image.new("L", (lay.width // 4, lay.height // 4), 190); d = ImageDraw.Draw(dk)
        for (x, y, z), tt in zip(self.torches, self.tt):
            if t < tt: continue
            r = (60 + 30 * math.sin(t * 9 + x)) * ease((t - tt) / 0.5) * self.cam.bs / 150
            sx, sy, _ = self.cam.p(x, y + 0.6, z)
            for k in range(6):
                rr = r * (1 + k * 0.35); d.ellipse([sx / 4 - rr, sy / 4 - rr * 0.7, sx / 4 + rr, sy / 4 + rr * 0.7], fill=int(190 * k / 6))
        dk = dk.filter(ImageFilter.GaussianBlur(6)).resize(lay.size, Image.BILINEAR)
        sh = Image.new("RGBA", lay.size, (6, 8, 24, 0)); a = Image.fromarray((np.array(dk, np.float32) * (np.array(lay.getchannel("A"), np.float32) / 255)).astype(np.uint8))
        sh.putalpha(a); lay.alpha_composite(sh)
        warm = Image.new("RGBA", lay.size, (255, 170, 60, 0)); w = Image.fromarray(((190 - np.array(dk, np.int32)).clip(0, 255) * 0.25 * (np.array(lay.getchannel("A")) > 0)).astype(np.uint8))
        warm.putalpha(w); lay.alpha_composite(warm)


class Explode(Scene):
    """Una caja explosiva parpadea y explota. wall: bloques cercanos; los de madera saltan, los de piedra aguantan.
    no_crate=True: explota sin caja (por ejemplo, el Wither al aparecer). weak=[texturas]: cambia qué bloques saltan.
    in_water=True: la explosión es dentro del agua: no rompe ningún bloque y salpica. water=[(x, z)]: suelo de agua."""
    def __init__(self, sc, th, dur, W, H):
        super().__init__(sc, th, dur, W, H, kind=sc.get("ground", "grass"), water=tuple(sc.get("water", ())))
        self.cr = tuple(sc.get("crate", (-0.5, 1, -0.5)))
        self.no_crate = sc.get("no_crate", False); self.in_water = sc.get("in_water", False)
        self.weak = set(sc.get("weak", ("planks", "dirt", "grass_top", "log", "sand", "glass")))
        if self.in_water:
            self.parts.burst(sc.get("boom_t", min(2.2, dur * 0.45)) + 0.02, self.cr, [(90, 150, 255), (150, 200, 255), (230, 245, 255)], n=40, speed=2.2, up=6, g=-12.0)
        self.te = sc.get("boom_t", min(2.2, dur * 0.45))
        self.wall = sc.get("wall", [])
        # shield=True: el minero se protege con el escudo. hero=True: el minero, sin escudo, no aguanta la
        # explosión: parpadea y desaparece en una nube de humo (como al morir en el juego).
        self.fig = Figure("minero", shield=True) if sc.get("shield") else (Figure("minero") if sc.get("hero") else None)
        self.dies = bool(sc.get("hero")) and not sc.get("shield")
        self.cpos = tuple(sc.get("char_pos", (1.7, 0.5, 1.5)))
        if self.dies:
            self.parts.smoke(self.te + 0.3, (self.cpos[0], 0.9, self.cpos[2]), n=16, col=(236, 236, 240))
            self.sfx.append((self.te + 0.3, "pop"))
        self.parts.burst(self.te, self.cr, [(255, 220, 120), (255, 150, 40), (90, 90, 90), (200, 40, 40)], n=46, speed=5, up=5)
        self.parts.smoke(self.te + 0.05, self.cr, n=18)
        self.sfx += [(self.te - 1.0, "click"), (self.te - 0.5, "click"), (self.te, "break"), (self.te + 0.02, "break")]
        if self.in_water: self.sfx.append((self.te + 0.05, "splash"))
        r = random.Random(4)
        self.fly = {i: (r.uniform(-1, 1) * 4, r.uniform(3, 6), r.uniform(-1, 1) * 4) for i in range(len(self.wall))}

    def objects(self, t):
        o = []; cam = self.cam
        if t < self.te and not self.no_crate:
            fl = (0.5 + 0.5 * math.sin(t * (8 + 14 * t / self.te))) if t > 0.5 else 0
            sc_ = 1 + 0.12 * clamp((t - self.te + 0.6) / 0.6)
            def fn(lay):
                sx, sy, _ = cam.p(*self.cr); im = blk("crate_top", "crate_side", cam.bs)
                im = im.resize((int(im.width * sc_), int(im.height * sc_)), Image.BILINEAR)
                if fl > 0.5:
                    wh = Image.new("RGBA", im.size, (255, 255, 255, 0)); wh.putalpha(im.getchannel("A").point(lambda v: int(v * 0.7))); im = im.copy(); im.alpha_composite(wh)
                lay.alpha_composite(im, (int(sx - im.width / 2), int(sy - im.height / 2)))
            o.append((cam.depth(*self.cr), fn))
        for i, spec in enumerate(self.wall):
            x, y, z, top = spec[:4]; side = spec[4] if len(spec) > 4 else None
            weak = top in self.weak and not self.in_water
            if weak and t > self.te:
                a = t - self.te; v = self.fly[i]
                if a > 1.4: continue
                o.append(self.block_obj(x + v[0] * a, y + v[1] * a - 4.5 * a * a, z + v[2] * a, top, side, scale=max(0.2, 1 - a * 0.4)))
            else:
                o.append(self.block_obj(x, y, z, top, side))
        if self.fig and not (self.dies and t > self.te + 0.3):
            up = t > self.te - 0.9
            pose = dict(arm_l=1.3 if up else 0.1, arm_r=0.2, head=0)
            if self.dies: pose = dict(arm_l=0.6 if up else 0.1, arm_r=0.6 if up else 0.2, head=-0.15 if up else 0)
            fl = 0.85 if self.dies and t > self.te else 0.0
            o.append((cam.depth(*self.cpos) + 0.5, lambda lay, pose=pose, fl=fl: self.fig.draw(lay, cam, self.cpos, 225, pose, flash=fl)))
        return o

    def overlay(self, lay, t):
        a = t - self.te
        if 0 <= a < 0.35:
            sx, sy, _ = self.cam.p(*self.cr)
            l2 = Image.new("RGBA", lay.size, (0, 0, 0, 0)); d = ImageDraw.Draw(l2); r = 120 + 500 * a
            d.ellipse([sx - r, sy - r, sx + r, sy + r], fill=(255, 240, 200, int(255 * (1 - a / 0.35))))
            lay.alpha_composite(l2.filter(ImageFilter.GaussianBlur(30)))


class Mob(Scene):
    """Un mob en la isla. action: idle, walk, throw (lanza un proyectil), storm (cae un rayo).
    held: objeto en la mano del mob. hero_held: objeto en la mano del héroe."""
    def __init__(self, sc, th, dur, W, H):
        water = tuple(sc.get("water", ()))
        super().__init__(sc, th, dur, W, H, kind=sc.get("ground", "grass"), water=water)
        self.fig = Figure(sc.get("mob", "zombi"), held=sc.get("held"))
        self.action = sc.get("action", "idle"); self.mpos = tuple(sc.get("mob_pos", (-0.8, 0.5, -0.8)))
        self.hero = Figure("minero", held=sc.get("hero_held"), shield=sc.get("shield", False)) if sc.get("hero") else None
        self.hpos = tuple(sc.get("hero_pos", (1.5, 0.5, 1.5)))
        self.tt = sc.get("act_t", min(1.6, dur * 0.4))
        if self.action == "throw": self.sfx.append((self.tt, "pop"))
        if sc.get("cure"):
            tc = self.tt + 0.75
            self.parts.burst(tc, (self.mpos[0], 1.2, self.mpos[2]), [(255, 150, 210), (255, 210, 240)], n=24, speed=1.2, up=2.0, g=-1.0)
            self.parts.smoke(tc + 1.55, (self.mpos[0], 0.6, self.mpos[2]), n=10, col=(220, 220, 230))
            self.sfx += [(tc, "ding"), (tc + 1.6, "pop")]
        if self.action == "storm": self.sfx += [(self.tt, "break"), (self.tt + 0.05, "ding")]
        if sc.get("hit"):  # el proyectil del héroe impacta: el mob se pone rojo y saltan chispas
            th_ = self.tt + 0.7
            self.parts.burst(th_, (self.mpos[0], 1.3, self.mpos[2]), [(255, 60, 50), (255, 160, 140), (200, 20, 20)], n=18, speed=1.4, up=1.6, size=(5, 10), life=(0.3, 0.6), g=-4.0)
            self.sfx.append((th_, "break"))
        # helmet=(r, g, b): el mob lleva casco. burn=True: arde al sol (llamas y humo) desde burn_t.
        # die_t: en ese segundo muere (nube de humo) y desaparece.
        if sc.get("helmet"):
            sk = dict(SKINS[sc.get("mob", "zombi")], helmet=tuple(sc["helmet"]))
            self.fig.sk = sk; self.fig.boxes = _part_boxes(sk); self.fig.dec = {b[0]: _decals(b[0], sk) for b in self.fig.boxes}
        self.burn = sc.get("burn", False); self.burn_t = sc.get("burn_t", 0.6); self.die_t = sc.get("die_t")
        mx, _, mz = self.mpos
        if self.burn:
            tt = self.burn_t; r = random.Random(5); end = self.die_t if self.die_t else dur
            while tt < end:
                self.parts.burst(tt, (mx + r.uniform(-0.28, 0.28), 0.6 + r.uniform(0, 1.4), mz + r.uniform(-0.28, 0.28)),
                                 [(255, 150, 30), (255, 210, 70), (235, 80, 20)], n=2, speed=0.15, up=1.0, size=(7, 13), life=(0.3, 0.6), g=2.5)
                if r.random() < 0.15: self.parts.smoke(tt, (mx, 1.8, mz), n=1, col=(90, 86, 84))
                tt += 0.05
            k = self.burn_t + 0.3
            while k < end:
                self.sfx.append((k, "click")); k += 0.9
        if self.die_t:
            self.parts.smoke(self.die_t, (mx, 0.9, mz), n=16, col=(236, 236, 240)); self.sfx.append((self.die_t, "pop"))

    def objects(self, t):
        o = []; cam = self.cam; x, y, z = self.mpos
        if self.action == "walk":
            x = x + 0.5 * math.sin(t * 0.8)
            pose = walk_pose(t, 6, 0.6)
            if self.sc.get("mob", "zombi") in ("zombi", "ahogado", "frostbite", "momificado"): pose.update(arm_l=1.4, arm_r=1.4)
        elif self.action == "throw" and self.sc.get("thrower") == "hero":
            pose = dict(arm_l=1.4, arm_r=1.4, head=0.05 * math.sin(t * 2))
        elif self.action == "throw":
            ph = clamp((t - self.tt + 0.35) / 0.35)
            pose = dict(arm_r=2.6 - 2.0 * ph if t > self.tt - 0.35 else 0.4 + 0.1 * math.sin(t * 2), arm_l=0.1)
        else:
            pose = dict(arm_l=1.4, arm_r=1.4, head=0.1 * math.sin(t * 1.5), leg_l=0.05 * math.sin(t * 2))
        aura = (120, 200, 255) if self.action == "storm" and t > self.tt else None
        if self.sc.get("cure"):
            tc = self.tt + 0.75
            if tc <= t < tc + 1.6: aura = (255, 120, 200)
            self.fig.sk = SKINS["aldeano"] if t >= tc + 1.6 else SKINS[self.sc.get("mob", "zombi")]
            self.fig.boxes = _part_boxes(self.fig.sk); self.fig.dec = {b[0]: _decals(b[0], self.fig.sk) for b in self.fig.boxes}
            if t >= tc + 1.6: pose = dict(arm_l=0.6, arm_r=0.6, head=0.1 * math.sin(t * 2))
        if self.sc.get("hit") and self.tt + 0.7 <= t < self.tt + 1.1: aura = (255, 40, 40)
        if self.burn and t >= self.burn_t: aura = (255, 120 + int(40 * math.sin(t * 12)), 30)
        if self.die_t and t >= self.die_t: return o
        self.fig.aura = aura
        o.append((cam.depth(x, y, z) + 0.5, lambda lay, pose=pose, p=(x, y, z): self.fig.draw(lay, cam, p, self.sc.get("mob_yaw", 45), pose,
                                                                                         flash=max(0, 1 - (t - self.tt) / 0.3) if self.action == "storm" and t > self.tt else 0)))
        if self.hero:
            hp = dict(arm_l=1.3 if self.hero.shield else 0.1, arm_r=0.2 if not self.hero.held else 0.9 + 0.15 * math.sin(t * 3))
            if self.sc.get("thrower") == "hero":
                ph = clamp((t - self.tt + 0.35) / 0.35)
                hp = dict(arm_r=2.6 - 2.0 * ph if t > self.tt - 0.35 else 0.4, arm_l=0.1)
            o.append((cam.depth(*self.hpos) + 0.5, lambda lay: self.hero.draw(lay, cam, self.hpos, self.sc.get("hero_yaw", 225), hp)))
        if self.action == "throw" and t > self.tt:
            a = clamp((t - self.tt) / 0.7)
            p0 = (x + 0.3, 1.8, z + 0.3); p1 = self.hpos if self.hero else (x + 3, 1.0, z + 3)
            if self.sc.get("thrower") == "hero":
                p0, p1 = (self.hpos[0], 1.8, self.hpos[2]), (x, 0.5, z)
            pos = (p0[0] + (p1[0] - p0[0]) * a, p0[1] + (p1[1] + 1.0 - p0[1]) * a + 1.8 * math.sin(math.pi * a), p0[2] + (p1[2] - p0[2]) * a)
            if a < 1:
                o.append((cam.depth(*pos) + 1, lambda lay, pos=pos: draw_item(lay, cam, pos, t * 4, self.sc.get("projectile", "iceball"), int(cam.bs * 0.4), spin=False)))
        return o

    def overlay(self, lay, t):
        # clear_t: en ese segundo se acaba la lluvia (por ejemplo, para /weather clear)
        if (self.sc.get("rain") or self.action == "storm") and t < self.sc.get("clear_t", 1e9):
            rain(lay, t)
        if self.action == "storm" and self.tt <= t < self.tt + 0.45:
            x, y, z = self.mpos; sx, sy, _ = self.cam.p(x, y + 2.2, z)
            lightning(lay, (sx + 60, 0), (sx, sy), int(self.tt * 10), alpha=1 - (t - self.tt) / 0.45)
            k = 1 - (t - self.tt) / 0.45
            fl = Image.new("RGBA", lay.size, (235, 240, 255, 0)); fl.putalpha(lay.getchannel("A").point(lambda v: int(v * 0.6 * k)))
            lay.alpha_composite(fl)


class Horde(Scene):
    """Oleadas de enemigos que avanzan hacia el minero y caen uno a uno."""
    def __init__(self, sc, th, dur, W, H):
        super().__init__(sc, th, dur, W, H, kind=sc.get("ground", "grass"))
        self.fig = Figure(sc.get("mob", "saqueador"), held=sc.get("mob_held"))
        self.hero = Figure("minero", held=sc.get("held", "sword_iron"))
        self.hpos = tuple(sc.get("hero_pos", (1.3, 0.5, 1.3)))
        self.waves = sc.get("waves", 2); self.n = sc.get("per_wave", 3)
        self.wd = (dur - 0.6) / self.waves
        r = random.Random(7); self.mobs = []
        for w in range(self.waves):
            t0 = 0.4 + w * self.wd
            for i in range(self.n):
                start = (-2.0 + r.uniform(-0.2, 0.3), 0.5, -2.0 + i * 1.3 + r.uniform(-0.2, 0.2))
                tk = t0 + self.wd * (0.45 + 0.45 * i / max(1, self.n - 1))
                if sc.get("sweep"): tk = t0 + self.wd * 0.7  # barrido: caen todos a la vez
                self.mobs.append((t0, tk, start))
                self.parts.smoke(tk, (start[0] + 1.0, 0.7, start[2] + 0.5), n=7, col=(200, 200, 210))
                if sc.get("sweep"):
                    self.parts.burst(tk - 0.1, (start[0] + 1.0, 1.2, start[2] + 0.5), [(255, 255, 255), (220, 230, 255)], n=10, speed=1.6, up=0.8, size=(5, 10), life=(0.25, 0.5), g=0.0)
                if not sc.get("sweep") or i == 0: self.sfx += [(tk - 0.15, "click"), (tk, "pop")]
            self.sfx.append((t0, "ding"))
        self.labels = [art.text_img(f"OLEADA {w + 1}", art.SILK, 54, fill=GOLD, glow=(0, 0, 0), glow_r=8) for w in range(self.waves)]

    def objects(self, t):
        o = []; cam = self.cam
        for (t0, tk, st) in self.mobs:
            if t < t0 or t > tk + 0.05: continue
            p = clamp((t - t0) / (tk - t0))
            pos = (st[0] + 1.0 * p, 0.5, st[2] + 0.5 * p)
            pose = walk_pose(t + st[2], 7, 0.5); pose.update(arm_r=0.6)
            fl = 1.0 if tk - 0.15 < t <= tk else 0.0
            o.append((cam.depth(*pos) + 0.5, lambda lay, pos=pos, pose=pose, fl=fl: self.fig.draw(lay, cam, pos, 30, pose, flash=fl)))
        sw = 0.4
        hits = [tk for (_, tk, _) in self.mobs if tk - 0.3 < t < tk + 0.1]
        if hits:
            ph = clamp((t - hits[0] + 0.3) / 0.35); sw = 2.5 - 2.1 * ph
        pose = dict(arm_r=sw, arm_l=0.2)
        o.append((cam.depth(*self.hpos) + 0.5, lambda lay: self.hero.draw(lay, cam, self.hpos, 210, pose)))
        return o

    def overlay(self, lay, t):
        if not self.sc.get("labels", True): return
        w = min(self.waves - 1, int(max(0.0, t - 0.4) // self.wd))
        a = (t - 0.4 - w * self.wd)
        if 0 <= a < 1.4:
            im = self.labels[w]; k = back(a / 0.35) if a < 0.35 else 1.0
            im2 = im.resize((max(1, int(im.width * k)), max(1, int(im.height * k))), Image.BILINEAR)
            lay.alpha_composite(im2, (int(lay.width / 2 - im2.width / 2), int(lay.height * 0.80)))


class Walk(Scene):
    """El minero camina; el suelo y los objetos pasan (cinta continua)."""
    def __init__(self, sc, th, dur, W, H):
        super().__init__(sc, th, dur, W, H, kind=sc.get("ground", "grass"), nx=0, nz=0)
        self.island.img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        g = GROUNDS[sc.get("ground", "grass")]
        self.top, self.mid = g[0], g[1]
        self.fig = Figure("minero", held=sc.get("held"))
        self.props = sc.get("props", [])
        self.speed = 1.6

    def fade(self, x):
        """fade_left: a partir de esa x la tira se desvanece hacia arriba a la izquierda (deja libre la zona del texto)."""
        f = self.sc.get("fade_left")
        return 1.0 if f is None else clamp((x - (f - 1.2)) / 1.2)

    def objects(self, t):
        o = []; cam = self.cam; off = (t * self.speed) % 1.0; base = int(t * self.speed)
        for i in range(-5, 7):
            for z in (-1, 0, 1):
                x = i - off; a = self.fade(x)
                if a <= 0: continue
                o.append(self.block_obj(x, 0, z, self.top[0], self.top[1], alpha=a))
                o.append(self.block_obj(x, -1, z, self.mid, None, alpha=a))
        for (px, pz, kind) in self.props:
            x = px - t * self.speed
            x = (x + 6) % 12 - 6; a = self.fade(x)
            if a <= 0: continue
            if kind == "tree":
                for k in range(1, 4): o.append(self.block_obj(x, k, pz, "log_top", "log", alpha=a))
                for dx in (-1, 0, 1):
                    for dz in (-1, 0, 1):
                        o.append(self.block_obj(x + dx, 4, pz + dz, "leaves", alpha=a))
                o.append(self.block_obj(x, 5, pz, "leaves", alpha=a))
            elif kind == "seta":  # champiñón gigante rojo: tallo y sombrero de 3x2 que no tapa el camino (z mayor que pz)
                for k in range(1, 3): o.append(self.block_obj(x, k, pz, "mushroom_stem", alpha=a))
                for dx in (-1, 0, 1):
                    for dz in (-1, 0):
                        o.append(self.block_obj(x + dx, 3, pz + dz, "mushroom_red", alpha=a))
            else:
                o.append(self.block_obj(x, 1, pz, kind[0], kind[1] if len(kind) > 1 else None, alpha=a))
        pose = walk_pose(t, 9, 0.7)
        o.append((cam.depth(0, 0.5, 0) + 0.5, lambda lay: self.fig.draw(lay, cam, (0, 0.5 + 0.04 * abs(math.sin(t * 9)), 0), 0, pose)))
        return o

    def frame(self, t):
        lay = super().frame(t)
        return lay


class Craft:
    """Mesa de trabajo (o horno): los ingredientes vuelan a la cuadrícula y sale el resultado."""
    def __init__(self, sc, th, dur, W, H):
        self.sc, self.dur, self.W, self.H = sc, dur, W, H
        self.grid = sc["grid"]; self.result = sc["result"]; self.count = sc.get("count", 1)
        filled = [i for i, g in enumerate(self.grid) if g]
        end = dur * 0.55
        self.times = {i: 0.4 + k * (end - 0.4) / max(1, len(filled) - 1) for k, i in enumerate(filled)}
        self.tr = end + 0.45
        self.sfx = [(t + 0.3, "pop") for t in self.times.values()] + [(self.tr, "ding")]
        S = 150; self.S = S; gap = 10
        self.gx = 70; self.gy = int(H * 0.5 - (3 * S + 2 * gap) / 2)
        self.slots = [(self.gx + (i % 3) * (S + gap), self.gy + (i // 3) * (S + gap)) for i in range(9)]
        self.rx = self.gx + 3 * (S + gap) + 130; self.ry = self.gy + S + gap - 10
        self.icons = {i: self._icon(g) for i, g in enumerate(self.grid) if g}
        self.ricon = self._icon(self.result, big=True)
        panel = art.bevel_box(3 * (S + gap) + 330, 3 * (S + gap) + 80, fill=(198, 198, 198), b=10)
        self.panel = panel
        self.slot_img = art.slot(S)
        self.rslot = art.slot(S + 30)
        self.cnt = art.text_img(str(self.count), art.SILK, 46, fill=WHITE) if self.count > 1 else None

    def _icon(self, spec, big=False):
        S = int(self.S * (0.8 if not big else 0.95))
        return sprite(spec[1], int(S * 0.85)) if spec[0] == "sprite" else cube(spec[1], spec[2] if len(spec) > 2 else None, S)

    def frame(self, t):
        lay = Image.new("RGBA", (self.W, self.H), (0, 0, 0, 0))
        p = ease(t / 0.4)
        pan = self.panel
        lay.alpha_composite(pan, (self.gx - 40, int(self.gy - 40 + (1 - p) * 80)))
        for (x, y) in self.slots: lay.alpha_composite(self.slot_img, (x, y))
        # flecha
        ax, ay = self.gx + 3 * (self.S + 10) + 10, self.gy + self.S + 10 + self.S // 2 - 20
        d = ImageDraw.Draw(lay)
        d.polygon([(ax, ay + 10), (ax + 70, ay + 10), (ax + 70, ay - 5), (ax + 105, ay + 20), (ax + 70, ay + 45), (ax + 70, ay + 30), (ax, ay + 30)], fill=(140, 140, 140, 255))
        fill = clamp((t - (self.tr - 0.45)) / 0.4)
        if fill > 0:
            fx = ax + 105 * fill
            d.polygon([(ax, ay + 10), (min(fx, ax + 70), ay + 10), (min(fx, ax + 70), ay + 30), (ax, ay + 30)], fill=(255, 255, 255, 255))
        lay.alpha_composite(self.rslot, (self.rx, self.ry))
        for i, ic in self.icons.items():
            tt = self.times[i]
            if t < tt: continue
            a = ease((t - tt) / 0.35)
            sx, sy = self.slots[i]
            fx0, fy0 = self.W / 2, self.H + 100
            x = fx0 + (sx + self.S / 2 - fx0) * a; y = fy0 + (sy + self.S / 2 - fy0) * a
            lay.alpha_composite(ic, (int(x - ic.width / 2), int(y - ic.height / 2)))
        if t > self.tr:
            a = back((t - self.tr) / 0.45)
            ic = self.ricon
            gl = add_glow(ic, (255, 240, 160), 18, 0.8 * (0.6 + 0.4 * math.sin(t * 5)))
            im = gl.resize((max(1, int(gl.width * a)), max(1, int(gl.height * a))), Image.BILINEAR)
            cx, cy = self.rx + (self.S + 30) / 2, self.ry + (self.S + 30) / 2
            lay.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2)))
            if self.cnt: lay.alpha_composite(self.cnt, (int(self.rx + self.S + 30 - self.cnt.width - 8), int(self.ry + self.S + 30 - self.cnt.height - 4)))
            sparkle(lay, (cx, cy), t, self.S)
        return lay


def sparkle(lay, c, t, R, n=8, col=(255, 250, 200), seed=3):
    r = random.Random(seed); d = ImageDraw.Draw(lay)
    for i in range(n):
        ph = (t * 1.3 + i / n) % 1.0
        ang = r.uniform(0, 6.28); rr = R * (0.5 + 0.6 * r.random())
        x = c[0] + math.cos(ang) * rr; y = c[1] + math.sin(ang) * rr * 0.8
        s = 14 * math.sin(math.pi * ph)
        if s < 1: continue
        d.polygon([(x, y - s), (x + s * 0.3, y - s * 0.3), (x + s, y), (x + s * 0.3, y + s * 0.3), (x, y + s), (x - s * 0.3, y + s * 0.3), (x - s, y), (x - s * 0.3, y - s * 0.3)], fill=col + (230,))


SCENES = dict(mine=Mine, build=Build, torch=Torch, explode=Explode, mob=Mob, walk=Walk, craft=Craft, horde=Horde)


def make(sc, th, dur, W, H):
    return SCENES[sc["anim"]](sc, th, dur, W, H)


# ================================================================ efectos para las tarjetas
_RAYS = {}


def rays_img(R, col):
    k = (R, col)
    if k not in _RAYS:
        N = R * 2; im = Image.new("RGBA", (N, N), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        for i in range(12):
            a0 = i * math.pi / 6; a1 = a0 + math.pi / 14
            d.polygon([(R, R), (R + math.cos(a0) * R, R + math.sin(a0) * R), (R + math.cos(a1) * R, R + math.sin(a1) * R)], fill=col + (70,))
        m = Image.new("L", (N, N), 0); ImageDraw.Draw(m).ellipse([0, 0, N, N], fill=255)
        m = m.filter(ImageFilter.GaussianBlur(R // 3))
        im.putalpha(Image.fromarray((np.array(im.getchannel("A"), np.float32) * np.array(m, np.float32) / 255).astype(np.uint8)))
        _RAYS[k] = [im.rotate(j * 30 / 24, resample=Image.BICUBIC) for j in range(24)]
    return _RAYS[k]


def rays_dyn(cx, cy, R, col, t0=0.0):
    frames = rays_img(R, col)
    def d(fr, lt):
        if lt < t0: return
        a = ease((lt - t0) / 0.5)
        im = frames[int(lt * 8) % len(frames)]
        if a < 1:
            im = im.copy(); im.putalpha(im.getchannel("A").point(lambda v: int(v * a)))
        fr.alpha_composite(im, (int(cx - R), int(cy - R)))
    return d


def sparkle_dyn(cx, cy, R, t0=0.0, col=(255, 250, 200)):
    def d(fr, lt):
        if lt < t0: return
        sparkle(fr, (cx, cy), lt, R, n=9, col=col)
    return d
