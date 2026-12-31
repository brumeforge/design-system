"""Draw the cloud logos: python3 logos/build.py writes one SVG per cloud next to this file.

Everything sits on a 64-unit grid. A cloud is a list of parts, painted back to front.
"""

from pathlib import Path

WHITE = "#ffffff"
SUN = "#ffcf5c"

# Sky colour of each tile. The mist bands and the cloud shades derive from it.
SKIES = {
    "altocumulus": "#19804f",
    "altostratus": "#b86a00",
    "cirrocumulus": "#6a45c9",
    "cirrostratus": "#b93a6c",
    "lenticularis": "#9a4526",
    "nimbostratus": "#42566b",
    "stratocumulus": "#83398a",
    "stratus": "#6f6256",
}
# (sky, back mist, front mist, (light, mid, shade)), tuned by hand.
TUNED = {
    "cirrus": ("#0a7f8c", "#1f9da6", "#66c3c4", (WHITE, "#c9eeec", "#8ad3d2")),
    "cumulonimbus": ("#2b2f77", "#40469b", "#6b72c4", ("#f3f3ff", "#c3c7f3", "#8087d0")),
    "cumulus": ("#1668f5", "#3b86ff", "#74abff", (WHITE, "#dbe9ff", "#9dc1fb")),
    "pileus": ("#ef6a4c", "#f88a63", "#ffb489", ("#fffaf5", "#ffe3d1", "#f3a88d")),
}
PLACEMENT = {
    "altocumulus": (5.5, 3, 0.82),
    "cirrocumulus": (6.5, 4, 0.8),
    "cirrus": (6, 3.5, 0.83),
    "cumulonimbus": (6, 1.5, 0.81),
    "lenticularis": (5.5, 2, 0.83),
    "pileus": (5, 1.5, 0.82),
    "stratocumulus": (5, 3, 0.83),
}
DEFAULT_PLACEMENT = (5.5, 3, 0.83)


def mix(a, b, t):
    channels = ((int(a[i : i + 2], 16), int(b[i : i + 2], 16)) for i in (1, 3, 5))
    return "#" + "".join(f"{round(x * (1 - t) + y * t):02x}" for x, y in channels)


def receding(tones):
    """Tones of a part that sits further back: less contrast."""
    light, mid, shade = tones
    return mix(light, mid, 0.42), mix(mid, shade, 0.15), shade


def path(d, fill):
    return f'<path fill="{fill}" d="{d}"/>'


class Cloud:
    def __init__(self, name):
        self.name = name
        self.masks = 0

    def bank(self, puffs, base, tones):
        """Puffs (x, y, radius) cut flat at `base` and lit from the top left."""
        self.masks += 1
        ref = f"{self.name}-{self.masks}"
        resting = [p for p in puffs if p[1] + p[2] >= base - 0.5] or puffs
        left, right = min(p[0] for p in resting), max(p[0] for p in resting)
        top = min(p[1] for p in resting)

        def layer(dx, dy, scale=1):
            circles = "".join(
                f'<circle cx="{x + dx:g}" cy="{y + dy:g}" r="{r * scale:g}"/>' for x, y, r in puffs
            )
            # The polygon through the centres closes the gaps between puffs.
            return circles + '<path d="M' + "L".join(f"{x + dx:g} {y + dy:g}" for x, y, _ in puffs) + 'Z"/>'

        light, mid, shade = tones
        return (
            f'<clipPath id="{ref}-cut"><rect x="-10" y="-10" width="90" height="{base + 10:g}"/></clipPath>'
            f'<mask id="{ref}"><g fill="#fff" clip-path="url(#{ref}-cut)">{layer(0, 0)}'
            f'<rect x="{left:g}" y="{top:g}" width="{right - left:g}" height="{base - top:g}"/></g></mask>'
            f'<g mask="url(#{ref})"><rect width="64" height="64" fill="{shade}"/>'
            f'<g fill="{mid}">{layer(-1, -3.2)}</g><g fill="{light}">{layer(-2.2, -7.2, 0.98)}</g></g>'
        )


def grain(x, y, k):
    """A tiny three-puff cloud: (puffs, base)."""
    puffs = [(x - 4.6 * k, y + 1.2 * k, 3.6 * k), (x + 0.2 * k, y - 1.6 * k, 5 * k), (x + 5 * k, y + 1.3 * k, 3.5 * k)]
    return puffs, y + 4.8 * k


def strand(x, y, length, drop, thickness):
    """A hooked filament, head at (x, y), tail sweeping right and down."""
    end, low = x + length, y + drop
    return (
        f"M{x + 5.5:g} {y + 3.8:g}C{x + 1:g} {y + 4.6:g} {x - 1.5:g} {y + 0.5:g} {x + 1:g} {y - 2.5:g}"
        f"C{x + 4:g} {y - 6:g} {x + 11:g} {y - 5:g} {x + 18:g} {y - 1.5:g}"
        f"C{x + length * 0.55:g} {y + drop * 0.42:g} {x + length * 0.8:g} {y + drop * 0.86:g} {end:g} {low:g}"
        f"C{x + length * 0.75:g} {y + drop * 1.02:g} {x + length * 0.5:g} {y + drop * 0.78 + thickness * 0.4:g} "
        f"{x + 16:g} {y + thickness * 0.75:g}"
        f"C{x + 11:g} {y + thickness * 0.1:g} {x + 7:g} {y - 1.5:g} {x + 5:g} {y - 0.2:g}"
        f"C{x + 3.5:g} {y + 0.9:g} {x + 3.9:g} {y + 2.8:g} {x + 5.5:g} {y + 3.8:g}Z"
    )


def veil(x, y, width, thickness, wobble):
    """A long band tapering at both ends."""
    left, right, w, t = x - width / 2, x + width / 2, width, thickness
    return (
        f"M{left:g} {y:g}C{left + w * 0.25:g} {y - t - wobble:g} {left + w * 0.45:g} {y - t * 0.3 + wobble:g} "
        f"{x + w * 0.1:g} {y - t * 0.8:g}S{right - w * 0.12:g} {y - t - wobble * 0.6:g} {right:g} {y - wobble * 0.4:g}"
        f"C{right - w * 0.2:g} {y + t * 0.7:g} {x + w * 0.05:g} {y + t * 0.2:g} {x - w * 0.08:g} {y + t * 0.8:g}"
        f"S{left + w * 0.12:g} {y + t:g} {left:g} {y:g}Z"
    )


def lens(x, y, width, height, body, top):
    left, right, w, h = x - width / 2, x + width / 2, width, height
    crown = f"M{left:g} {y:g}C{left + w * 0.2:g} {y - h:g} {right - w * 0.2:g} {y - h:g} {right:g} {y:g}"
    belly = f"C{right - w * 0.22:g} {y + h * 0.36:g} {left + w * 0.22:g} {y + h * 0.36:g} {left:g} {y:g}Z"
    light = f"C{right - w * 0.24:g} {y - h * 0.34:g} {left + w * 0.24:g} {y - h * 0.34:g} {left:g} {y:g}Z"
    return path(crown + belly, body) + path(crown + light, top)


def two_banks(cloud, back, front, base, tones):
    light, mid, shade = tones
    behind = mix(light, mid, 0.38), mix(mid, shade, 0.12), shade
    return cloud.bank(back, base, behind) + cloud.bank(front, base, tones)


def cumulus(cloud, tones):
    back = [(23, 31, 9.5), (34, 23, 12.5), (46, 31, 9)]
    front = [(14, 41, 7.5), (25, 38, 9), (37, 39, 9.5), (49, 41, 8)]
    return two_banks(cloud, back, front, 49, tones)


def pileus(cloud, tones):
    back = [(24, 38, 8.5), (34, 31.5, 11), (44, 38.5, 8)]
    front = [(15, 47, 6.5), (25, 45, 8), (37, 45, 8.5), (48, 47, 7)]
    crown = "M9.5 32.5C12 18 22 9.5 33.5 9.5S55 17.5 58 31.5"
    cap = path(crown + "C51.5 26 43 23.8 33.8 23.8S16.5 26.5 9.5 32.5Z", tones[1])
    light = path(crown + "C51 22.5 42.5 18.6 33.5 18.6S16.5 22.8 9.5 32.5Z", tones[0])
    return two_banks(cloud, back, front, 54, tones) + cap + light


def cumulonimbus(cloud, tones):
    back = [(27, 30, 8), (37, 28, 8.5), (32, 22, 9)]
    front = [(20, 41, 7), (30, 38, 8.5), (41, 40, 8.5), (47, 43, 5.5)]
    crown = "M5 14.5C10 9.5 20 8.5 32 8.5S55 9 60 13.5"
    stem = "C56 17.5 48.5 18 44.5 20.5C42 22.3 41.5 25 41 28H23.5C23.3 24.5 22 22.3 19 20.5C15 18.2 8.5 18 5 14.5Z"
    return (
        path(crown + stem, tones[1])
        + path(crown + "C51 13.8 44 14 32 14.2S12 14.3 5 14.5Z", tones[0])
        + two_banks(cloud, back, front, 48.5, tones)
        + path("M33 50.5h7l-3.5 5h4.5L31.5 63l2.5-6h-4Z", SUN)
        + f'<path d="M23 52.5l-2 4.5M47 52.5l-2 4.5" stroke="{tones[1]}" stroke-width="2" stroke-linecap="round"/>'
    )


def cirrus(cloud, tones):
    light, mid, shade = tones
    parts = [
        (11, 15, [(33, 17, 2.4, shade), (46, 13, 3.6, light)]),
        (5, 27, [(44, 25, 3.2, shade), (40, 12, 2.6, mid), (54, 19, 4.6, light)]),
        (15, 42, [(26, 13, 2.2, shade), (38, 11, 3.2, light)]),
    ]
    return "".join(path(strand(x, y, *size), tone) for x, y, hairs in parts for *size, tone in hairs)


def stratus(cloud, tones):
    def roll(x, y, step, count, radius, swell, lift, base, shades):
        puffs = [(x + i * step, y - (i % 2) * lift, radius + (i % 2) * swell) for i in range(count)]
        return cloud.bank(puffs, base, shades)

    behind = receding(tones)
    return (
        roll(19, 20.5, 8.7, 5, 4.6, 0.9, 1.3, 25.2, behind)
        + roll(7, 33, 9.8, 6, 5.2, 1.1, 1.6, 38.5, tones)
        + roll(15, 46.5, 8.9, 5, 4.6, 0.9, 1.3, 51.2, behind)
    )


def stratocumulus(cloud, tones):
    behind = receding(tones)
    return (
        cloud.bank([(18, 25, 6), (26, 21.5, 7.5), (33, 25, 5.5)], 30.5, behind)
        + cloud.bank([(40, 24, 5.5), (47, 21.5, 6.5), (54, 25, 5)], 30, behind)
        + cloud.bank([(9, 44, 5.5), (17, 39, 8.5), (25, 44, 5.5)], 49.5, tones)
        + cloud.bank([(29, 45.5, 5), (36, 41, 7.5), (43, 45.5, 5)], 50.5, tones)
        + cloud.bank([(47, 44, 5), (53, 40, 6.5), (58, 44, 4)], 48.5, tones)
    )


def grains(cloud, tones, back, front):
    behind = receding(tones)
    return "".join(cloud.bank(*grain(*g), behind) for g in back) + "".join(cloud.bank(*grain(*g), tones) for g in front)


def altocumulus(cloud, tones):
    back = [(15, 17, 0.82), (33, 14, 0.9), (50, 18, 0.8)]
    front = [(13, 32, 1.05), (33, 30, 1.15), (52.5, 33, 1), (22, 48, 1.35), (44, 48, 1.35)]
    return grains(cloud, tones, back, front)


def altocumulus_small(cloud, tones):
    return grains(cloud, tones, [(32, 17, 1.75)], [(15.5, 41, 1.95), (47, 41, 1.95)])


def cirrocumulus(cloud, tones):
    rows = [
        [(12 + i * 13.4 + (row % 2) * 6.7, 15 + row * 11.4 + (i - 1.5) ** 2 * 0.6, 0.74 + row * 0.09)
         for i in range(3 if row % 2 else 4)]
        for row in range(4)
    ]  # fmt: skip
    return grains(cloud, tones, rows[0] + rows[1], rows[2] + rows[3])


def cirrocumulus_small(cloud, tones):
    back = [(20, 14, 1.2), (44, 14, 1.2)]
    front = [(10.5, 30, 1.2), (31.5, 30, 1.2), (52.5, 30, 1.2), (20, 47, 1.3), (43, 47, 1.3)]
    return grains(cloud, tones, back, front)


def cirrostratus(cloud, tones):
    return (
        f'<circle cx="32" cy="28" r="20" fill="none" stroke="{tones[1]}" stroke-width="2.4"/>'
        f'<circle cx="32" cy="28" r="8.5" fill="{SUN}"/>'
        + path(veil(33, 34, 52, 2.6, 2), tones[0])
        + path(veil(29, 43, 46, 2.4, 1.6), receding(tones)[0])
        + path(veil(36, 51, 38, 2, 1.4), tones[0])
    )


def altostratus(cloud, tones):
    upper = [(13, 35.5, 4.5), (22, 33, 6), (33, 34, 6), (44, 32.5, 6), (52, 35.5, 4.5)]
    lower = [(17, 47, 4.5), (27, 45, 6), (39, 45.5, 6), (49, 47.5, 4)]
    return (
        f'<circle cx="33" cy="25" r="14" fill="{SUN}"/>'
        + path(veil(32, 24, 50, 2.6, 1.5), receding(tones)[0])
        + cloud.bank(upper, 39.5, tones)
        + cloud.bank(lower, 51, receding(tones))
    )


def nimbostratus(cloud, tones):
    upper = [(17, 23, 8), (28, 17.5, 9.5), (40, 18.5, 9), (50, 24, 7)]
    lower = [(12, 32, 6.5), (22, 29, 8), (34, 30.5, 8), (46, 29.5, 7.5), (53, 33, 5.5)]
    drops = [(15, 9), (23, 14), (31, 10), (39, 15), (47, 9)]
    rain = "".join(f"M{x} 43l{-0.32 * length:g} {length}" for x, length in drops)
    return (
        cloud.bank(upper, 31, receding(tones))
        + cloud.bank(lower, 38.5, tones)
        + f'<path d="{rain}" stroke="{tones[1]}" stroke-width="2.6" stroke-linecap="round"/>'
    )


def lenticularis(cloud, tones):
    light, mid, shade = tones
    behind = receding(tones)[0]
    snow = "M25.5 38.5L31 43.5L36.5 36L44.8 44.5L41 47.5L37.5 44.5L33.5 49.5L29 46L24 49L18.6 45.5Z"
    return (
        path("M6 58L25.5 38.5L31 43.5L36.5 36L58 58Z", shade)
        + path(snow, light)
        + lens(35, 14.5, 28, 9, shade, behind)
        + lens(31, 23, 50, 12, mid, light)
        + lens(34, 31.5, 34, 8.5, shade, behind)
    )


DRAWINGS = {
    f.__name__: f
    for f in (
        altocumulus, altostratus, cirrocumulus, cirrostratus, cirrus, cumulonimbus,
        cumulus, lenticularis, nimbostratus, pileus, stratocumulus, stratus,
    )
}  # fmt: skip
# Busy clouds get a simpler drawing for 24 px and below.
SMALL = {"altocumulus": altocumulus_small, "cirrocumulus": cirrocumulus_small}


def palette(name):
    if name in TUNED:
        return TUNED[name]
    sky = SKIES[name]
    return sky, mix(sky, WHITE, 0.16), mix(sky, WHITE, 0.36), tuple(mix(sky, WHITE, t) for t in (0.98, 0.8, 0.52))


def tile(name, draw):
    sky, back_mist, front_mist, tones = palette(name)
    x, y, scale = PLACEMENT.get(name, DEFAULT_PLACEMENT)
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
        f'<clipPath id="{name}-tile"><rect width="64" height="64" rx="14"/></clipPath>'
        f'<g clip-path="url(#{name}-tile)"><rect width="64" height="64" fill="{sky}"/>'
        f'<path fill="{back_mist}" d="M0 42C10 38 20 39 31 42S53 45 64 40V64H0Z"/>'
        f'<g transform="translate({x:g} {y:g}) scale({scale:g})">{draw(Cloud(name), tones)}</g>'
        f'<path fill="{front_mist}" fill-opacity=".92" d="M0 53C9 49.5 18 50 28 53S49 56.5 64 51V64H0Z"/></g></svg>\n'
    )


# A cloud without its tile, in its own tones: for the sky of a page, which has the color.
def alone(name, draw):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 4 64 60">{draw(Cloud(name), palette(name)[3])}</svg>\n'


def main():
    here = Path(__file__).parent
    (here / "clouds").mkdir(exist_ok=True)
    for name, draw in DRAWINGS.items():
        (here / f"{name}.svg").write_text(tile(name, draw))
        (here / "clouds" / f"{name}.svg").write_text(alone(name, draw))
    for name, draw in SMALL.items():
        (here / f"{name}-small.svg").write_text(tile(name, draw))


if __name__ == "__main__":
    main()
