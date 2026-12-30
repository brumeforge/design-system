"""Draw the images of the mails: python3 mails/images.py writes cloud.png and mist.png for each logo.

PNG, because Outlook 2016 and iOS 14 do not show SVG. Needs rsvg-convert.
"""

import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "logos"))

from build import DEFAULT_PLACEMENT, DRAWINGS, PLACEMENT, Cloud, palette  # noqa: E402

CSS = (HERE.parent / "brume/brume.css").read_text()


def save(svg, target, width):
    subprocess.run(["rsvg-convert", "--width", str(width), "--output", str(target)], input=svg.encode(), check=True)


def cloud(name, draw):
    """The cloud without its tile: on its own sky, the tile would show as a cut-out."""
    x, y, scale = PLACEMENT.get(name, DEFAULT_PLACEMENT)
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="5 1 54 54">'
        f'<g transform="translate({x:g} {y:g}) scale({scale:g})">{draw(Cloud(name), palette(name)[3])}</g></svg>'
    )


def mist(name):
    """The bottom of the sky and the two bands of the logos. Transparent below, for both themes."""
    # The sky of the mail is the accent: the one of the logo, darkened when white text asks for it.
    sky = re.search(rf'\[data-accent="{name}"\] \{{\s*--accent: light-dark\((#\w+)', CSS)[1]
    _, back, front, _ = palette(name)
    # One cut for the three shapes: three cuts along the same edge would add up their smoothing, and show steps.
    # A mask, because rsvg-convert applies a clipPath to each shape apart.
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 36">'
        '<mask id="edge"><path fill="#fff" d="M0 0H1200V30C1080 40 960 38 800 32S480 22 300 30S80 38 0 32Z"/></mask>'
        '<g mask="url(#edge)">'
        f'<path fill="{sky}" d="M0 0H1200V36H0Z"/>'
        f'<path fill="{back}" d="M0 14C160 2 340 4 520 12S900 20 1200 6V36H0Z"/>'
        f'<path fill="{front}" d="M0 26C140 16 300 15 470 21S860 30 1200 17V36H0Z"/></g></svg>'
    )


for name, draw in DRAWINGS.items():
    folder = HERE / name
    folder.mkdir(exist_ok=True)
    save(cloud(name, draw), folder / "cloud.png", 108)
    # Two pixels for one shown. With three, Chrome shows steps on a wide screen: it reduces the height more than the width.
    save(mist(name), folder / "mist.png", 2400)
