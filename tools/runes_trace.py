#!/usr/bin/env python3
"""Trace the hand-drawn rune screenshots in `ancient runes/` into normalised stroke polylines -> js/data/runes_glyphs.js

usage: python3 -I tools/runes_trace.py            (needs Pillow + numpy)
Each image: blue ink on a dark background. The ink is thresholded, thinned to a 1px skeleton (Zhang-Suen),
walked into polylines, simplified (Ramer-Douglas-Peucker) and normalised into the unit square (aspect kept, centred).
Rune ids are assigned in file-name order (the order the screenshots were taken) -> RUNE_IDS below.
"""
import os, sys, json
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'ancient runes')
OUT = os.path.join(ROOT, 'js', 'data', 'runes_glyphs.js')
RUNE_IDS = ['vey', 'duun', 'skar', 'mur', 'coil', 'tor', 'esh', 'vael', 'ixi']


def ink_mask(img):
    a = np.asarray(img.convert('RGB')).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    # blue strokes: b clearly above r, reasonably bright (ignores the dark bg and stray red/pink marks)
    return (b > 120) & (b - r > 50) & (b >= g)


def thin(m):
    """Zhang-Suen thinning on a bool array."""
    m = np.pad(m.astype(np.uint8), 1)
    changed = True
    while changed:
        changed = False
        for step in (0, 1):
            P = m
            p2, p3, p4 = P[:-2, 1:-1], P[:-2, 2:], P[1:-1, 2:]
            p5, p6, p7 = P[2:, 2:], P[2:, 1:-1], P[2:, :-2]
            p8, p9 = P[1:-1, :-2], P[:-2, :-2]
            nb = [p2, p3, p4, p5, p6, p7, p8, p9]
            B = sum(n.astype(int) for n in nb)
            seq = nb + [p2]
            A = sum(((seq[i] == 0) & (seq[i + 1] == 1)).astype(int) for i in range(8))
            c = P[1:-1, 1:-1] == 1
            if step == 0:
                cond = c & (B >= 2) & (B <= 6) & (A == 1) & (p2 * p4 * p6 == 0) & (p4 * p6 * p8 == 0)
            else:
                cond = c & (B >= 2) & (B <= 6) & (A == 1) & (p2 * p4 * p8 == 0) & (p2 * p6 * p8 == 0)
            if cond.any():
                m[1:-1, 1:-1][cond] = 0
                changed = True
    return m[1:-1, 1:-1].astype(bool)


NB8 = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]


def trace(sk):
    """Walk the skeleton into polylines. Start at endpoints first, then leftover loops."""
    H, W = sk.shape
    pts = set(zip(*np.nonzero(sk)))
    nbrs = lambda p: [(p[0] + dy, p[1] + dx) for dy, dx in NB8 if (p[0] + dy, p[1] + dx) in pts]
    used_edges = set()
    def ekey(a, b): return (a, b) if a < b else (b, a)
    lines = []
    def walk(start):
        line = [start]; cur = start
        while True:
            nxt = [n for n in nbrs(cur) if ekey(cur, n) not in used_edges]
            if not nxt: break
            # prefer 4-neighbours (straighter), then continue direction
            if len(line) > 1:
                d0 = (cur[0] - line[-2][0], cur[1] - line[-2][1])
                nxt.sort(key=lambda n: -((n[0] - cur[0]) * d0[0] + (n[1] - cur[1]) * d0[1]))
            n = nxt[0]
            used_edges.add(ekey(cur, n))
            # mark the diagonal shortcuts around this step as used so we don't double back
            for m in nbrs(cur):
                if m != n and m in nbrs(n): used_edges.add(ekey(cur, m))
            line.append(n); cur = n
            if len(nbrs(cur)) > 2 and len(line) > 3: pass
        return line
    ends = [p for p in pts if len(nbrs(p)) == 1]
    for e in sorted(ends):
        if any(ekey(e, n) not in used_edges for n in nbrs(e)):
            l = walk(e)
            if len(l) > 4: lines.append(l)
    # remaining (loops / branches)
    for p in sorted(pts):
        while any(ekey(p, n) not in used_edges for n in nbrs(p)):
            l = walk(p)
            if len(l) > 6: lines.append(l)
            else: break
    return lines


def rdp(pts, eps):
    if len(pts) < 3: return pts
    a, b = np.array(pts[0], float), np.array(pts[-1], float)
    ab = b - a; L = np.hypot(*ab)
    best, bi = 0, 0
    for i in range(1, len(pts) - 1):
        p = np.array(pts[i], float)
        d = abs(ab[0] * (a[1] - p[1]) - ab[1] * (a[0] - p[0])) / L if L else np.hypot(*(p - a))
        if d > best: best, bi = d, i
    if best > eps:
        return rdp(pts[:bi + 1], eps)[:-1] + rdp(pts[bi:], eps)
    return [pts[0], pts[-1]]


def main():
    files = sorted(f for f in os.listdir(SRC) if f.lower().endswith('.png'))
    if len(files) > len(RUNE_IDS): print('more images than rune ids; extra ignored', file=sys.stderr)
    out = {}
    for rid, f in zip(RUNE_IDS, files):
        m = ink_mask(Image.open(os.path.join(SRC, f)))
        # drop specks: keep pixels with >= 2 ink neighbours
        ys, xs = np.nonzero(m)
        sk = thin(m)
        lines = [rdp([(int(y), int(x)) for y, x in l], 1.2) for l in trace(sk)]
        lines = [l for l in lines if len(l) >= 2]
        allp = np.array([p for l in lines for p in l], float)
        y0, x0 = allp.min(0); y1, x1 = allp.max(0); s = max(y1 - y0, x1 - x0) or 1
        oy, ox = (s - (y1 - y0)) / 2, (s - (x1 - x0)) / 2
        strokes = [[v for (y, x) in l for v in (round((x - x0 + ox) / s, 3), round((y - y0 + oy) / s, 3))] for l in lines]
        strokes.sort(key=lambda st: -len(st))
        out[rid] = {'src': f, 'strokes': strokes}
        print(f'{rid:5s} {f}: {len(strokes)} strokes, {sum(len(s) // 2 for s in strokes)} points', file=sys.stderr)
    js = ["'use strict';",
          '// GENERATED by tools/runes_trace.py from the hand-drawn runes in "ancient runes/" -- do not edit by hand.',
          '// LW.RUNE_GLYPHS[id].strokes = array of polylines [x0,y0,x1,y1,...] in the unit square (0..1, y down).',
          '(function () {', '  LW.RUNE_GLYPHS = {']
    for rid, v in out.items():
        js.append(f'    {rid}: {{ src: {json.dumps(v["src"])}, strokes: {json.dumps(v["strokes"], separators=(",", ":"))} }},')
    js += ['  };', '})();', '']
    open(OUT, 'w').write('\n'.join(js))
    print('wrote ' + OUT, file=sys.stderr)


if __name__ == '__main__':
    main()
