#!/usr/bin/env python3
"""
Traces reference/nexticket-original.webp into clean vector paths.

1. Unmix every pixel against white into (brand colour, coverage).
2. Upsample each colour's coverage mask, threshold at 50 % → sub-pixel edges.
3. Find contours, simplify, keep sharp corners as corners and fit smooth
   cubic Béziers through curved runs.
4. Small round holes (ticket perforation) become perfect circles.

Writes tools/nexticket_paths.json, consumed by build_logos.py.
"""
import json
import math
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "reference" / "nexticket-original.webp"
OUT = ROOT / "tools" / "nexticket_paths.json"

UP = 4            # upsample factor for sub-pixel contours
EPS = 0.9         # Douglas–Peucker tolerance, in source pixels
CORNER_DEG = 38   # turn angle above which a vertex stays a sharp corner

COLORS = {        # sampled brand colours
    "ne": (0, 75, 77),
    "x": (42, 225, 150),
    "shadow": (17, 150, 96),
    "ticket": (14, 75, 50),
}
WHITE = np.array([255, 255, 255], float)


def load():
    im = Image.open(SRC).convert("RGBA")
    bg = Image.new("RGBA", im.size, "white")
    bg.alpha_composite(im)
    return np.asarray(bg.convert("RGB"), float)


def unmix(img):
    """Per pixel: best colour index + coverage a in [0,1] for p ≈ a*c + (1-a)*white."""
    d = WHITE - img                                   # H×W×3, deviation from white
    names = list(COLORS)
    best_res = np.full(img.shape[:2], np.inf)
    best_idx = np.zeros(img.shape[:2], int)
    best_a = np.zeros(img.shape[:2])
    for i, n in enumerate(names):
        v = WHITE - np.array(COLORS[n], float)        # colour's deviation from white
        a = np.clip((d @ v) / (v @ v), 0, 1)
        res = np.linalg.norm(d - a[..., None] * v, axis=2)
        m = res < best_res
        best_res[m], best_idx[m], best_a[m] = res[m], i, a[m]
    return names, best_idx, best_a


def masks(img):
    names, idx, a = unmix(img)
    H, W = a.shape
    xs = np.arange(W)[None, :].repeat(H, 0)
    ink = a > 0.02
    out = {}
    # teal vs forest are close in colour – separate them by position too
    # (the "ne" ends before the x; "ticket" letters start after it)
    teal = (names.index("ne") == idx) | (names.index("ticket") == idx)
    out["ne"] = np.where(teal & (xs < 700), a, 0)
    out["ticket"] = np.where(teal & (xs > 850), a, 0)
    mint_or_shadow = (idx == names.index("x")) | (idx == names.index("shadow"))
    # the fold shadow sits on top of mint: mint layer = mint ∪ shadow
    out["x"] = np.where(mint_or_shadow & ink, np.maximum(a, (idx == names.index("shadow")) * 1.0), 0)
    out["shadow"] = np.where(idx == names.index("shadow"), a, 0)
    return out


def contour_paths(mask):
    big = cv2.resize(mask.astype(np.float32), None, fx=UP, fy=UP, interpolation=cv2.INTER_CUBIC)
    big = cv2.GaussianBlur(big, (0, 0), UP * 1.1)
    binm = (big > 0.5).astype(np.uint8)
    binm = cv2.morphologyEx(binm, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    cnts, hier = cv2.findContours(binm, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    return cnts, (hier[0] if hier is not None else [])


# ------------------------------------------------------------ curve fitting
def _bez(ctrl, t):
    p0, p1, p2, p3 = ctrl
    mt = 1 - t
    return (mt**3)[:, None]*p0 + (3*mt*mt*t)[:, None]*p1 + (3*mt*t*t)[:, None]*p2 + (t**3)[:, None]*p3


def _chord_params(pts):
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]
    return d / d[-1] if d[-1] > 0 else d


def _fit_one(pts, u, t1, t2):
    p0, p3 = pts[0], pts[-1]
    A1 = (3*(1-u)**2*u)[:, None]*t1
    A2 = (3*(1-u)*u*u)[:, None]*t2
    C = np.array([[np.sum(A1*A1), np.sum(A1*A2)], [np.sum(A1*A2), np.sum(A2*A2)]])
    base = _bez([p0, p0, p3, p3], u)
    X = np.array([np.sum(A1*(pts-base)), np.sum(A2*(pts-base))])
    seg = np.linalg.norm(p3-p0)
    try:
        a1, a2 = np.linalg.solve(C, X)
    except np.linalg.LinAlgError:
        a1 = a2 = seg/3
    if a1 < 1e-3*seg or a2 < 1e-3*seg:
        a1 = a2 = seg/3
    return [p0, p0 + a1*t1, p3 + a2*t2, p3]


def _reparam(ctrl, pts, u):
    p0, p1, p2, p3 = ctrl
    for _ in range(4):
        q = _bez(ctrl, u)
        mt = 1-u
        q1 = (3*mt*mt)[:, None]*(p1-p0) + (6*mt*u)[:, None]*(p2-p1) + (3*u*u)[:, None]*(p3-p2)
        q2 = (6*mt)[:, None]*(p2-2*p1+p0) + (6*u)[:, None]*(p3-2*p2+p1)
        num = np.sum((q-pts)*q1, axis=1)
        den = np.sum(q1*q1, axis=1) + np.sum((q-pts)*q2, axis=1)
        u = np.clip(u - np.where(np.abs(den) > 1e-9, num/den, 0), 0, 1)
    return u


def _unit(v):
    n = np.linalg.norm(v)
    return v/n if n > 1e-9 else v


def fit_cubic(pts, t1, t2, tol, depth=0):
    """Schneider: least-squares cubic through pts; split at worst point if needed."""
    if len(pts) <= 3:
        seg = np.linalg.norm(pts[-1]-pts[0])
        return [[pts[0], pts[0]+t1*seg/3, pts[-1]+t2*seg/3, pts[-1]]]
    u = _chord_params(pts)
    ctrl = _fit_one(pts, u, t1, t2)
    for _ in range(4):
        err = np.linalg.norm(_bez(ctrl, u)-pts, axis=1)
        if err.max() <= tol:
            return [ctrl]
        u = _reparam(ctrl, pts, u)
        ctrl = _fit_one(pts, u, t1, t2)
    err = np.linalg.norm(_bez(ctrl, u)-pts, axis=1)
    if err.max() <= tol or depth > 12:
        return [ctrl]
    k = int(np.clip(np.argmax(err), 2, len(pts)-3))
    tc = _unit(pts[k-1]-pts[k+1])
    return fit_cubic(pts[:k+1], t1, tc, tol, depth+1) + fit_cubic(pts[k:], -tc, t2, tol, depth+1)


def resample(pts, step=0.5):
    closed = np.vstack([pts, pts[:1]])
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(closed, axis=0), axis=1))]
    n = max(int(d[-1]/step), 8)
    s = np.linspace(0, d[-1], n, endpoint=False)
    return np.c_[np.interp(s, d, closed[:, 0]), np.interp(s, d, closed[:, 1])]


def find_corners(P, k=10, thresh=CORNER_DEG):
    n = len(P)
    v1 = P - np.roll(P, k, axis=0)
    v2 = np.roll(P, -k, axis=0) - P
    cos = np.sum(v1*v2, axis=1)/(np.linalg.norm(v1, axis=1)*np.linalg.norm(v2, axis=1)+1e-9)
    ang = np.degrees(np.arccos(np.clip(cos, -1, 1)))
    # fine-scale turn: a real corner is sharp up close, a tight arc is not
    k2 = 3
    w1 = P - np.roll(P, k2, axis=0)
    w2 = np.roll(P, -k2, axis=0) - P
    cos2 = np.sum(w1*w2, axis=1)/(np.linalg.norm(w1, axis=1)*np.linalg.norm(w2, axis=1)+1e-9)
    fine = np.degrees(np.arccos(np.clip(cos2, -1, 1)))
    fine_max = np.maximum.reduce([np.roll(fine, s) for s in range(-k2, k2 + 1)])
    idx = []
    for i in range(n):
        if ang[i] < thresh or fine_max[i] < 16:
            continue
        w = [(i+j) % n for j in range(-k, k+1)]
        if ang[i] >= max(ang[w]) and not any(abs(i-c) < k for c in idx):
            idx.append(i)
    return sorted(idx)


def smooth_path(pts, tol=0.8):
    """Dense closed contour (source px) → SVG path of lines + fitted cubics."""
    P = resample(np.asarray(pts, float))
    n = len(P)
    corners = find_corners(P)
    if len(corners) < 2:  # smooth closed curve: cut into quarters
        corners = [0, n//4, n//2, 3*n//4]
    def f(p):
        return f"{p[0]:.2f} {p[1]:.2f}"
    d = [f"M{f(P[corners[0]])}"]
    for ci in range(len(corners)):
        a, b = corners[ci], corners[(ci+1) % len(corners)]
        seg = P[a:b+1] if b > a else np.vstack([P[a:], P[:b+1]])
        # light smoothing that keeps the end points
        if len(seg) > 6:
            sm = seg.copy()
            for _ in range(30):   # ≈ 2 px Gaussian along the edge, ends pinned
                sm[1:-1] = (sm[:-2] + 2*sm[1:-1] + sm[2:]) / 4
            seg = sm
        chord = seg[-1]-seg[0]
        L = np.linalg.norm(chord)
        if L > 1e-6:
            dev = np.abs(np.cross(chord, seg-seg[0]))/L
            if dev.max() < 1.3 and np.sqrt(np.mean(dev**2)) < 0.6:   # straight edge
                d.append(f"L{f(seg[-1])}")
                continue
        m = min(4, len(seg)-1)
        t1 = _unit(seg[m]-seg[0]); t2 = _unit(seg[-1-m]-seg[-1])
        for c in fit_cubic(seg, t1, t2, tol):
            d.append(f"C{f(c[1])} {f(c[2])} {f(c[3])}")
    d.append("Z")
    return "".join(d)



# ------------------------------------------------------------ regularisation
def _parse(d):
    import re
    segs, cur = [], None
    for cmd, args in re.findall(r"([MLCZ])([^MLCZ]*)", d):
        v = [float(x) for x in args.split()]
        if cmd == "M":
            cur = np.array(v[:2])
        elif cmd == "L":
            segs.append(["L", cur, None, None, np.array(v[:2])]); cur = segs[-1][4]
        elif cmd == "C":
            segs.append(["C", cur, np.array(v[0:2]), np.array(v[2:4]), np.array(v[4:6])]); cur = segs[-1][4]
    return segs


def _line_dist(p, a, b):
    ab = b - a
    L = np.linalg.norm(ab)
    return np.linalg.norm(p - a) if L < 1e-9 else abs(np.cross(ab, p - a)) / L


def regularise(d, straight_tol=3.2, merge_deg=7.0, snap_deg=5.0):
    segs = _parse(d)
    # 1. near-straight cubics → lines
    for sg in segs:
        bulge = max(_line_dist(sg[2], sg[1], sg[4]), _line_dist(sg[3], sg[1], sg[4])) if sg[0] == "C" else 0
        length = np.linalg.norm(sg[4] - sg[1])
        if sg[0] == "C" and length > 15 and bulge < straight_tol and bulge < 0.085 * length:   # flat, not a real curve
            sg[0], sg[2], sg[3] = "L", None, None
    # 2. merge collinear consecutive lines (cyclic)
    def ang(sg):
        v = sg[4] - sg[1]
        return math.degrees(math.atan2(v[1], v[0]))
    changed = True
    while changed and len(segs) > 3:
        changed = False
        for i in range(len(segs)):
            a, b = segs[i], segs[(i + 1) % len(segs)]
            if a[0] == b[0] == "L":
                da = abs((ang(a) - ang(b) + 180) % 360 - 180)
                if da < merge_deg:
                    a[4] = b[4]
                    segs.pop((i + 1) % len(segs))
                    changed = True
                    break
    # 3. infinite line per L segment, snapped to axis when close
    lines = {}
    for i, sg in enumerate(segs):
        if sg[0] != "L" or np.linalg.norm(sg[4] - sg[1]) < 8:   # short joins stay as-is
            continue
        p0, p1 = sg[1], sg[4]
        a = ang(sg) % 180
        if min(abs(a), abs(a - 180)) < snap_deg:            # horizontal
            y = (p0[1] + p1[1]) / 2; lines[i] = (np.array([0, y]), np.array([1.0, 0]))
        elif abs(a - 90) < snap_deg:                          # vertical
            x = (p0[0] + p1[0]) / 2; lines[i] = (np.array([x, 0]), np.array([0, 1.0]))
        else:
            v = p1 - p0; lines[i] = (p0.copy(), v / np.linalg.norm(v))
    # 4. move every vertex: line∩line, or projection onto the line it touches
    n = len(segs)
    for i in range(n):
        j = (i + 1) % n                 # vertex between seg i (end) and seg j (start)
        old = segs[i][4].copy()
        li, lj = lines.get(i), lines.get(j)
        new = old
        if li is not None and lj is not None:
            (p, u), (q, v) = li, lj
            den = u[0] * v[1] - u[1] * v[0]
            if abs(den) > 1e-6:
                t = ((q[0] - p[0]) * v[1] - (q[1] - p[1]) * v[0]) / den
                cand = p + t * u
                if np.linalg.norm(cand - old) < 6:   # don't create long spikes
                    new = cand
        elif li is not None or lj is not None:
            p, u = li if li is not None else lj
            new = p + np.dot(old - p, u) * u
        delta = new - old
        segs[i][4] = new
        segs[j][1] = new
        if segs[i][0] == "C":
            segs[i][3] = segs[i][3] + delta
        if segs[j][0] == "C":
            segs[j][2] = segs[j][2] + delta
    f = lambda p: f"{p[0]:.2f} {p[1]:.2f}"
    out = [f"M{f(segs[0][1])}"]
    for sg in segs:
        out.append(f"L{f(sg[4])}" if sg[0] == "L" else f"C{f(sg[2])} {f(sg[3])} {f(sg[4])}")
    return "".join(out) + "Z"


def trace_layer(mask):
    cnts, hier = contour_paths(mask)
    by_outer = {}
    for i, c in enumerate(cnts):
        area = cv2.contourArea(c) / UP ** 2
        if area < 25:   # noise
            continue
        parent = hier[i][3]
        pts = c[:, 0, :].astype(float) / UP
        if parent == -1:
            x, y, w, h = cv2.boundingRect(c)
            by_outer.setdefault(i, {"holes": [], "circles": []}).update(
                {"d": regularise(smooth_path(pts)), "bbox": [x / UP, y / UP, w / UP, h / UP]})
        else:
            by_outer.setdefault(parent, {"holes": [], "circles": []})["holes"].append(regularise(smooth_path(pts)))
    shapes = [v for v in by_outer.values() if "d" in v]
    shapes.sort(key=lambda s: (s["bbox"][0], s["bbox"][1]))
    return shapes


def main():
    img = load()
    ms = masks(img)
    data = {k: trace_layer(m) for k, m in ms.items()}
    for k, v in data.items():
        print(k, [(round(s["bbox"][0]), round(s["bbox"][1]), round(s["bbox"][2]), round(s["bbox"][3]),
                   len(s["holes"]), len(s["circles"])) for s in v])
    OUT.write_text(json.dumps(data, indent=1))
    print("wrote", OUT.relative_to(ROOT))


if __name__ == "__main__":
    main()
