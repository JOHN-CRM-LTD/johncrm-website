# /// script
# dependencies = ["fonttools[woff]", "skia-pathops"]
# ///
"""Regenerate the display lettering from local fonts when the service names change.

uv run scripts/generate-service-outlines.py GoogleSans-VariableFont_GRAD,opsz,wght.ttf AlibabaPuHuiTi-3-75-SemiBold.ttf
"""

import ast
import json
import math
import re
import sys
from pathlib import Path

import pathops
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
services = root / "src/app/services"
latin_font = TTFont(sys.argv[1])
chinese_font = TTFont(sys.argv[2])


def trace_contour(contour, transform):
    # Move the seam to the upper left. The outside edge travels clockwise,
    # while holes run the other way. Rotate whole segments to preserve the curves.
    contour.reverse()
    move, *edges, _ = contour.segments
    origin = move[1][0]
    if edges[-1][1][-1] != origin:
        edges.append(("lineTo", (origin,)))
    points = [args[-1] for _, args in edges]
    start = min(range(len(points)), key=lambda i: points[i][0] - 1.3 * points[i][1])
    pen = SVGPathPen(None, ntos=lambda v: str(round(v)))
    target = TransformPen(pen, transform)
    target.moveTo(points[start])
    for op, args in edges[start + 1:] + edges[:start + 1]:
        getattr(target, op)(*args)
    target.closePath()
    return pen.getCommands()


def arrow(size):
    # Use the uppercase I's stem for every language, in the same 1000-unit grid.
    stem = 166
    # The diagonal is as thick as the vertical stem, measured perpendicular to it.
    bevel = round(stem / math.sqrt(2))
    inset = round(size * 0.2)
    elbow = size - stem
    return (
        f"M0 {size - bevel}L{elbow - bevel} {stem}H{inset}V0H{size}"
        f"V{size - inset}H{elbow}V{stem + bevel}L{bevel} {size}Z"
    )


def outline(name):
    latin = name.isascii()
    font = latin_font if latin else chinese_font
    glyphs = font.getGlyphSet(location={"wght": 700, "GRAD": 170, "opsz": 18} if latin else None)
    scale = 1000 / font["head"].unitsPerEm
    baseline = 858 if latin else 847
    top, bottom = 1000, 0
    letters = []
    x = 0
    for i, char in enumerate(name):
        if char == " ":
            x += 200
            continue
        raw = pathops.Path()
        glyphs[font.getBestCmap()[ord(char)]].draw(raw.getPen(glyphs))
        # Variable fonts can contain overlapping pieces. Trace only the exterior and counters.
        shape = pathops.simplify(raw)
        left, low, right, high = shape.bounds
        top = min(top, round(baseline - high * scale))
        bottom = max(bottom, round(baseline - low * scale))
        if i:
            pair = name[i - 1:i + 1]
            x += {"JO": 42, "ST": 36, "TO": 0, "TC": 0, "CR": 46}.get(pair, 58 if latin else 80)
        transform = (scale, 0, 0, -scale, x - left * scale, baseline)
        contours = sorted(shape.contours, key=lambda c: abs(c.area), reverse=True)
        letters.append({"x": round(x), "contours": [trace_contour(c, transform) for c in contours]})
        x += (right - left) * scale
    height = bottom - top
    return {
        "width": round(x),
        "top": top,
        "height": height,
        "arrow": arrow(height),
        "letters": letters,
    }


catalog = (services / "catalog.ts").read_text(encoding="utf-8")
names = [name for row in re.findall(r"names: (\[.*?\])", catalog) for name in ast.literal_eval(row)]
# Keep the catalog keys in their original case for the service menu and page headings.
outlines = {name: outline(name.upper()) for name in dict.fromkeys(names)}
(services / "service-outlines.json").write_text(
    json.dumps(outlines, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n"
)
