"""Build The Library badge logo as a self-contained SVG (text converted to paths)."""
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from shapely.geometry import box, Polygon
from shapely.ops import unary_union

FONTS = sys.argv[1]
OUT = sys.argv[2]
INK = "#2A1712"
PAPER = "#FBF6EC"

W, H = 1000, 420

# ---------- badge shape ----------
center = box(205, 8, 795, H - 8)                      # tall middle with flat top/bottom
lobes = box(160, 200, 840, 220).buffer(148, quad_segs=32)  # rounded ends, a step lower than the middle
outer = unary_union([center, lobes]).simplify(0.2)

def ring_path(geom):
    def coords(c):
        pts = list(c.coords)
        return "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in pts[:-1]) + " Z"
    g = geom if geom.geom_type == "Polygon" else max(geom.geoms, key=lambda p: p.area)
    return coords(g.exterior)

def inset(d):
    return outer.buffer(-d, join_style=2, mitre_limit=3).simplify(0.2)

# ---------- text to paths ----------
fonts = {}
def font(name):
    if name not in fonts:
        f = TTFont(f"{FONTS}/{name}.woff2")
        fonts[name] = (f, f.getGlyphSet(), f.getBestCmap(), f["hmtx"], f["head"].unitsPerEm)
    return fonts[name]

def text_path(s, name, size, track=0.0):
    """Return (svg path d, width, ascent bbox) for string s laid out at origin baseline 0."""
    f, gs, cmap, hmtx, upm = font(name)
    sc = size / upm
    x = 0.0
    parts = []
    for i, ch in enumerate(s):
        gname = cmap.get(ord(ch))
        if gname is None:
            continue
        pen = SVGPathPen(gs)
        tp = TransformPen(pen, (sc, 0, 0, -sc, x, 0))
        gs[gname].draw(tp)
        parts.append(pen.getCommands())
        x += hmtx[gname][0] * sc + (track * size if i < len(s) - 1 else 0)
    return " ".join(p for p in parts if p), x

def bounds(s, name, size, track=0.0):
    f, gs, cmap, hmtx, upm = font(name)
    sc = size / upm
    bp = BoundsPen(gs)
    x = 0.0
    for i, ch in enumerate(s):
        gname = cmap[ord(ch)]
        tp = TransformPen(bp, (sc, 0, 0, sc, x, 0))
        gs[gname].draw(tp)
        x += hmtx[gname][0] * sc + (track * size if i < len(s) - 1 else 0)
    return bp.bounds  # xmin, ymin, xmax, ymax (y up)

def place(s, name, size, cx=None, x=None, baseline=0, track=0.0):
    d, w = text_path(s, name, size, track)
    xmin, _, xmax, _ = bounds(s, name, size, track)
    if cx is not None:
        x = cx - (xmin + xmax) / 2
    return f'<path transform="translate({x:.1f} {baseline:.1f})" d="{d}"/>', x + xmin, x + xmax

ROMAN = "im-fell-english-latin-400-normal"
ITAL = "im-fell-english-latin-400-italic"
SANS = "figtree-latin-500-normal"

# "Library": fit between the two lobes
target_w = 505
b = bounds("Library", ROMAN, 100)
lib_size = 100 * target_w / (b[2] - b[0])
lib_d, _ = text_path("Library", ROMAN, lib_size, 0)
lib_x = 500 - (b[0] + b[2]) / 2 * lib_size / 100
lib_base = 252

the_el, _, _ = place("The", ITAL, 92, cx=150, baseline=240)
est_el, _, _ = place("Est.", ITAL, 62, cx=858, baseline=188)
yr_el, _, _ = place("1920", ITAL, 58, cx=858, baseline=246)

# BAR & GRILL with a big italic ampersand
bar_size, amp_size = 56, 92
bar_d, bar_w = text_path("BAR", SANS, bar_size, 0.04)
amp_b = bounds("&", ITAL, amp_size)
grill_d, grill_w = text_path("GRILL", SANS, bar_size, 0.04)
gap = 10
amp_w = amp_b[2] - amp_b[0]
total = bar_w + gap + amp_w + gap + grill_w
x0 = 500 - total / 2
bar_base = 336
amp_d, _ = text_path("&", ITAL, amp_size)
bar_els = (
    f'<path transform="translate({x0:.1f} {bar_base})" d="{bar_d}"/>'
    f'<path transform="translate({x0 + bar_w + gap - amp_b[0]:.1f} {bar_base + 6})" d="{amp_d}"/>'
    f'<path transform="translate({x0 + bar_w + gap + amp_w + gap:.1f} {bar_base})" d="{grill_d}"/>'
)
norman_el, _, _ = place("NORMAN, OK.", SANS, 22, cx=500, baseline=374, track=0.12)

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" aria-labelledby="t">
<title id="t">The Library Bar &amp; Grill, Norman, OK. Est. 1920</title>
<path d="{ring_path(outer)}" fill="{PAPER}"/>
<path d="{ring_path(inset(16))}" fill="none" stroke="{INK}" stroke-width="7" stroke-linejoin="miter"/>
<path d="{ring_path(inset(30))}" fill="none" stroke="{INK}" stroke-width="2.5" stroke-linejoin="miter"/>
<defs><path id="lib" d="{lib_d}"/></defs>
<g fill="{INK}">
{the_el}{est_el}{yr_el}
<use href="#lib" transform="translate({lib_x - 9:.1f} {lib_base + 9})"/>
</g>
<use href="#lib" transform="translate({lib_x:.1f} {lib_base})" fill="{PAPER}" stroke="{INK}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"/>
<g fill="{INK}">{bar_els}{norman_el}</g>
</svg>
'''
import re
svg = re.sub(r"-?\d+\.\d+", lambda m: f"{float(m.group(0)):.1f}".rstrip("0").rstrip("."), svg)
open(OUT, "w").write(svg)
print("written", OUT, len(svg), "bytes; Library size", round(lib_size))
