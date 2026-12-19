# /// script
# requires-python = ">=3.10"
# dependencies = ["fonttools[woff]"]
# ///
"""Rebuild the Chinese headings after changing the hero copy.

Use the variable fonts from google/fonts under ofl/notosanssc and ofl/notosanshk.
uv run scripts/generate-service-hero-fonts.py 'NotoSansSC[wght].ttf' 'NotoSansHK[wght].ttf'
"""

import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

output = Path(__file__).resolve().parents[1] / "public" / "services"
headings = {
    "SC": "定制网站轻松管理餐厅厨房零售住宿医疗保险教育汽车",
    "HK": "訂製網站輕鬆管理餐廳廚房零售住宿醫療保險教育汽車",
}

for (region, text), source in zip(headings.items(), sys.argv[1:], strict=True):
    font = TTFont(source, recalcTimestamp=False)
    if font["name"].getBestFamilyName() != f"Noto Sans {region}":
        raise ValueError(f"Expected Noto Sans {region} for {source}")
    options = subset.Options()
    options.layout_features = []
    options.name_IDs += [13, 14]  # Retain the license and its URL.
    subsetter = subset.Subsetter(options)
    subsetter.populate(text=text)
    subsetter.subset(font)
    instantiateVariableFont(font, {"wght": 900}, inplace=True, updateFontNames=True)
    font.flavor = "woff2"
    font.save(output / f"noto-sans-{region.lower()}-hero-900.woff2")
