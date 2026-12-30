"""Draw the icon files of each logo: python3 logos/icons.py writes icons/<name>.ico and icons/<name>.png.

The .ico is for Google and older browsers, the .png for the home screen of a phone. Needs rsvg-convert and ImageMagick.
"""

import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

HERE = Path(__file__).parent
ICONS = HERE / "icons"


def draw(svg, target, size):
    subprocess.run(["rsvg-convert", "--width", str(size), "--output", str(target)], input=svg.encode(), check=True)


ICONS.mkdir(exist_ok=True)
for logo in sorted(HERE.glob("*.svg")):
    if logo.stem.endswith("-small"):
        continue
    # iOS rounds the corners itself, and shows black where the image is transparent.
    draw(logo.read_text().replace(' rx="14"', ""), ICONS / f"{logo.stem}.png", 180)
    small = logo.with_stem(f"{logo.stem}-small")
    source = (small if small.exists() else logo).read_text()
    with TemporaryDirectory() as folder:
        sizes = [Path(folder) / f"{size}.png" for size in (16, 32, 48)]
        for path in sizes:
            draw(source, path, int(path.stem))
        subprocess.run(["magick", *sizes, ICONS / f"{logo.stem}.ico"], check=True)
