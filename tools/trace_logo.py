"""Trace The Library logo photo into a clean two-color SVG (white badge, black ink)."""
import sys, cv2, numpy as np, potrace

SRC, OUT = sys.argv[1], sys.argv[2]
MIN_INK = 150
im = cv2.imread(SRC)
g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
g = cv2.resize(g, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
g = cv2.GaussianBlur(g, (0, 0), 1.6)
white = (g > 150).astype(np.uint8)

def drop_small(mask, min_area):
    n, lab, st, _ = cv2.connectedComponentsWithStats(mask, 8)
    keep = np.zeros(n, bool); keep[1:] = st[1:, cv2.CC_STAT_AREA] >= min_area
    return keep[lab].astype(np.uint8)

white = drop_small(white, 400)                 # glare specks on the black around the badge
ink_all = 1 - white
# the photo background is the dark region touching the image border
n, lab, st, _ = cv2.connectedComponentsWithStats(ink_all, 8)
border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
outside = np.isin(lab, list(border))
badge = (~outside).astype(np.uint8)
badge = drop_small(badge, 10000)
cnts, _ = cv2.findContours(badge, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
badge = np.zeros_like(badge); cv2.drawContours(badge, cnts, -1, 1, -1)
ink = ((badge == 1) & (white == 0)).astype(np.uint8)
ink = drop_small(ink, MIN_INK)                 # dust on the white; keeps commas and periods
ink = ink.astype(bool)
ys, xs = np.where(badge)
pad = 6
y0, y1, x0, x1 = ys.min() - pad, ys.max() + pad, xs.min() - pad, xs.max() + pad
badge, ink = badge[y0:y1, x0:x1], ink[y0:y1, x0:x1]
H, W = badge.shape

def to_path(mask):
    bm = potrace.Bitmap(~mask.astype(bool))  # potracer traces False pixels
    plist = bm.trace(turdsize=10, turnpolicy=potrace.POTRACE_TURNPOLICY_MINORITY,
                     alphamax=1.0, opticurve=True, opttolerance=0.2)
    out = []
    for curve in plist:
        s = curve.start_point
        d = [f"M{s.x:.0f} {s.y:.0f}"]
        for seg in curve.segments:
            if seg.is_corner:
                d.append(f"L{seg.c.x:.0f} {seg.c.y:.0f}L{seg.end_point.x:.1f} {seg.end_point.y:.1f}")
            else:
                d.append(f"C{seg.c1.x:.0f} {seg.c1.y:.0f} {seg.c2.x:.0f} {seg.c2.y:.0f} {seg.end_point.x:.1f} {seg.end_point.y:.1f}")
        out.append("".join(d) + "Z")
    return "".join(out)

svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" aria-labelledby="t">'
       f'<title id="t">The Library Bar &amp; Grill, Norman, OK. Est. 1920</title>'
       f'<path fill="#FFFFFF" fill-rule="evenodd" d="{to_path(badge)}"/>'
       f'<path fill="#111111" fill-rule="evenodd" d="{to_path(ink)}"/></svg>\n')
open(OUT, "w").write(svg)
print(OUT, W, H, len(svg))
