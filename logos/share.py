"""Draw the image of a shared link to the documentation: python3 logos/share.py writes share.png.

One sky for each logo, and the same mist in front of all. Needs the Chromium of Playwright, for the typeface.
"""

import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from build import DRAWINGS, Cloud, palette

HERE = Path(__file__).parent
WIDTH, HEIGHT = 1200, 630
# From left to right, with the height of each cloud. The ones in the middle stay when an app cuts a square.
SKIES = {
    "altocumulus": 150,
    "cirrus": 60,
    "nimbostratus": 210,
    "cumulus": 110,
    "cumulonimbus": 40,
    "cirrocumulus": 180,
    "stratocumulus": 90,
    "cirrostratus": 220,
    "pileus": 70,
    "lenticularis": 190,
    "altostratus": 50,
    "stratus": 160,
}
BAND = WIDTH // len(SKIES)

skies = "".join(
    # One pixel wider: no hairline between two bands.
    f'<rect x="{i * BAND}" width="{BAND + 1}" height="{HEIGHT}" fill="{palette(name)[0]}"/>'
    f'<g transform="translate({i * BAND + 4} {y}) scale({92 / 64})">{DRAWINGS[name](Cloud(name), palette(name)[3])}</g>'
    for i, (name, y) in enumerate(SKIES.items())
)
page = f"""<!doctype html>
<meta charset="utf-8">
<style>
@font-face {{ font-family: Geist; src: url("{(HERE.parent / "brume/fonts/geist-latin.woff2").as_uri()}"); font-weight: 100 900; }}
body {{ margin: 0; }}
svg {{ display: block; font-family: Geist; text-anchor: middle; }}
</style>
<svg xmlns="http://www.w3.org/2000/svg" width="{WIDTH}" height="{HEIGHT}">
{skies}
<g fill="#fff">
<path fill-opacity=".35" d="M0 372C150 330 330 338 520 380S900 420 1200 346V630H0Z"/>
<path fill-opacity=".35" d="M0 454C140 416 300 414 470 434S860 474 1200 420V630H0Z"/>
<path d="M0 440C160 402 320 404 500 424S880 462 1200 410V630H0Z"/>
</g>
<text x="600" y="548" font-size="112" font-weight="650" letter-spacing="-3.6" fill="#0c121b">Brume</text>
<text x="600" y="598" font-size="29" font-weight="450" fill="#57616e">A design system in plain HTML and CSS</text>
</svg>
"""

with TemporaryDirectory() as folder:
    source = Path(folder) / "share.html"
    source.write_text(page)
    size = f"--viewport-size={WIDTH},{HEIGHT}"
    subprocess.run(
        ["npx", "playwright", "screenshot", size, "--wait-for-timeout=500", source.as_uri(), str(HERE / "share.png")],
        cwd=HERE.parent,
        check=True,
    )
