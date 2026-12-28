"""Source des palettes : OKLCH + cibles de contraste -> hex dans tokens.json (clé "palettes").

Une couleur est soit un hex figé, soit (L, C, H), soit fit(cible, C, H, dir) : la clarté L la plus
proche du fond qui atteint la cible sur TOUS les fonds neutres et la sélection du thème.
"""
import math
from functools import lru_cache

STATUSES = ("success", "warning", "danger", "info")


def lin(v):
    return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4


def rgb(hex_):
    return [int(hex_[i:i + 2], 16) / 255 for i in (1, 3, 5)]


@lru_cache(maxsize=None)
def contrast(a, b):
    la, lb = (sum(k * lin(v) for k, v in zip((0.2126, 0.7152, 0.0722), rgb(c))) for c in (a, b))
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)


@lru_cache(maxsize=None)
def oklch(L, C, H):
    """OKLCH -> hex sRGB, chroma réduite jusqu'à entrer dans le gamut."""
    h = math.radians(H)
    while True:
        a, b = C * math.cos(h), C * math.sin(h)
        l, m, s = ((L + x * a + y * b) ** 3 for x, y in (
            (0.3963377774, 0.2158037573), (-0.1055613458, -0.0638541728), (-0.0894841775, -1.2914855480)))
        c = (4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
             -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
             -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)
        if all(-1e-4 <= v <= 1.0001 for v in c) or C <= 0:
            return "#" + "".join(
                f"{round(255 * (12.92 * v if v <= 0.0031308 else 1.055 * v ** (1 / 2.4) - 0.055)):02x}"
                for v in (min(1, max(0, v)) for v in c))
        C -= 0.002


def to_oklch(hex_):
    r, g, b = (lin(v) for v in rgb(hex_))
    l = (0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b) ** (1 / 3)
    m = (0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b) ** (1 / 3)
    s = (0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b) ** (1 / 3)
    L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s
    a = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s
    b_ = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
    return L, math.hypot(a, b_), math.degrees(math.atan2(b_, a)) % 360


def fit(target, C, H, grounds, dark):
    for i in range(0, 1001) if dark else range(1000, -1, -1):
        c = oklch(i / 1000, C, H)
        lighter = contrast(c, "#000000") > contrast(grounds[0], "#000000")
        if lighter == dark and all(contrast(c, g) >= target for g in grounds):
            return c
    raise ValueError(f"aucune clarté n'atteint {target} pour C={C} H={H}")


def build(spec, dark):
    t = {}
    for role in ("ground", "surface", "surface-2", "line", "selection"):
        v = spec[role]
        t[role] = v if isinstance(v, str) else oklch(*v)
    neutrals = [t["ground"], t["surface"], t["surface-2"]]
    all_grounds = neutrals + [t["selection"]]
    for role in ("control-border", "ink", "ink-muted", "ink-faint", "accent-text", "focus"):
        v = spec[role]
        t[role] = v if isinstance(v, str) else fit(*v, all_grounds, dark)
    for role in ("accent", "on-accent"):
        v = spec[role]
        t[role] = v if isinstance(v, str) else oklch(*v)
    L, C, H = to_oklch(t["accent"])
    t["accent-hover"] = oklch(L + spec.get("hover", 0.05 if dark else -0.06), C, H)
    t["veil"] = spec["veil"]
    for s in STATUSES:
        text, bg, border = spec[s]
        t[f"{s}-bg"] = bg if isinstance(bg, str) else oklch(*bg)
        grounds = all_grounds + [t[f"{s}-bg"]]
        t[f"{s}-text"] = text if isinstance(text, str) else fit(*text, grounds, dark)
        t[f"{s}-border"] = border if isinstance(border, str) else fit(*border, grounds, dark)
    order = ["ground", "surface", "surface-2", "line", "control-border", "ink", "ink-muted", "ink-faint",
             "accent", "accent-hover", "on-accent", "accent-text", "selection", "focus", "veil"]
    return {r: t[r] for r in order + [f"{s}-{p}" for s in STATUSES for p in ("text", "bg", "border")]}


def statuses(dark, h, t, bg=None):
    """t : cible de contraste par état. Les clartés sont écartées à dessein, c'est ce qui les sépare en daltonisme."""
    L, C = bg or ((0.27, 0.035) if dark else (0.96, 0.028))
    chroma = (0.13, 0.13, 0.14, 0.10) if dark else (0.12, 0.11, 0.17, 0.11)
    return {s: ((t[i], chroma[i], h[i]), (L, C, h[i]), (3.2, chroma[i] * 0.9, h[i]))
            for i, s in enumerate(STATUSES)}


SPECS = {
    "graphite": {
        "name": "Graphite",
        "character": "Gris sans teinte, page blanche, contraste franc. Le plus proche de la sobriété de GitHub ; la couleur ne sert qu'à agir et à signaler.",
        "neutrals": "achromatiques (chroma OKLCH ≈ 0,004)", "contrast_level": "élevé",
        "dark_character": "graphite mat ; bouton bleu moyen à texte blanc, seul thème sombre dont le bouton n'est pas pâle",
        "light": {
            "ground": "#ffffff", "surface": "#ffffff", "surface-2": (0.967, 0.003, 260), "line": (0.895, 0.004, 260),
            "selection": (0.945, 0.028, 257), "control-border": (3.15, 0.008, 260), "ink": (14.5, 0.008, 260),
            "ink-muted": (5.6, 0.010, 260), "ink-faint": (3.15, 0.008, 260), "accent": (0.50, 0.165, 259),
            "on-accent": "#ffffff", "accent-text": (5.3, 0.165, 259), "focus": (4.2, 0.19, 259),
            "veil": "rgb(31 35 41 / 0.52)", **statuses(False, (164, 70, 27, 280), t=(6.0, 4.6, 8.6, 8.0))},
        "dark": {
            "ground": (0.19, 0.004, 260), "surface": (0.225, 0.005, 260), "surface-2": (0.255, 0.006, 260), "line": (0.31, 0.006, 260),
            "selection": (0.29, 0.045, 257), "control-border": (3.15, 0.008, 260), "ink": (11.4, 0.004, 260),
            "ink-muted": (5.8, 0.008, 260), "ink-faint": (3.15, 0.008, 260), "accent": (0.565, 0.160, 259),
            "on-accent": "#ffffff", "accent-text": (6.0, 0.12, 257), "focus": (5.2, 0.14, 257),
            "veil": "rgb(6 7 8 / 0.68)", "hover": -0.035, **statuses(True, (162, 86, 32, 225), t=(6.4, 10.2, 4.6, 5.0))},
    },
    "altitude": {
        "name": "Altitude",
        "character": "Au-dessus de la couche : lumière froide le jour, noir presque pur la nuit. Reprend les couleurs de Cumulus.",
        "neutrals": "froids en clair (teinte 235), noirs neutres en sombre", "contrast_level": "maximal",
        "dark_character": "noir de terminal (#0a0a0a) : la profondeur vient des lignes, presque pas des fonds",
        "light": {
            "ground": (0.985, 0.005, 235), "surface": "#ffffff", "surface-2": (0.948, 0.012, 235), "line": (0.875, 0.018, 235),
            "selection": (0.918, 0.042, 235), "control-border": (3.2, 0.035, 237), "ink": (15.0, 0.022, 240),
            "ink-muted": (6.0, 0.035, 238), "ink-faint": (3.2, 0.030, 237), "accent": (0.455, 0.100, 238),
            "on-accent": "#ffffff", "accent-text": (6.0, 0.100, 238), "focus": (5.0, 0.115, 238),
            "veil": "rgb(226 236 243 / 0.80)", **statuses(False, (165, 80, 20, 290), t=(5.0, 4.6, 8.6, 8.0))},
        "dark": {
            "ground": "#0a0a0a", "surface": "#141414", "surface-2": "#1e1e1e", "line": "#2b2b2b",
            "selection": (0.29, 0.045, 238), "control-border": (3.2, 0.0, 0), "ink": "#eeeeee",
            "ink-muted": (6.2, 0.0, 0), "ink-faint": (3.2, 0.0, 0), "accent": "#8ecbf5",
            "on-accent": "#0a0a0a", "accent-text": "#8ecbf5", "focus": "#8ecbf5",
            "veil": "rgb(10 10 10 / 0.76)",
            "success": ("#7fd88f", (0.235, 0.032, 151), (3.2, 0.11, 151)),
            "warning": ("#f5a742", (0.235, 0.032, 71), (3.2, 0.11, 71)),
            "danger": ((4.65, 0.145, 16), (0.235, 0.040, 16), (3.2, 0.13, 16)),
            "info": ((5.6, 0.125, 297), (0.235, 0.040, 297), (3.2, 0.12, 297))},
    },
    "sous-bois": {
        "name": "Sous-bois",
        "character": "Brume sur la lisière : gris-vert visible, contraste adouci, un sombre qui n'est pas noir.",
        "neutrals": "gris-vert (teinte 150, chroma ≈ 0,012)", "contrast_level": "doux",
        "dark_character": "nuit claire : fond ardoise-vert à mi-hauteur (L 0,30), les zones en retrait sont plus sombres que la page",
        "light": {
            "ground": (0.958, 0.010, 145), "surface": (0.988, 0.004, 145), "surface-2": (0.925, 0.014, 148), "line": (0.86, 0.016, 150),
            "selection": (0.895, 0.040, 165), "control-border": (3.15, 0.022, 155), "ink": (10.0, 0.022, 160),
            "ink-muted": (5.0, 0.024, 158), "ink-faint": (3.15, 0.020, 155), "accent": (0.41, 0.072, 170),
            "on-accent": "#ffffff", "accent-text": (6.0, 0.075, 170), "focus": (4.6, 0.085, 170),
            "veil": "rgb(224 232 226 / 0.80)", **statuses(False, (158, 82, 29, 280), bg=(0.945, 0.035), t=(5.0, 4.6, 8.6, 8.2))},
        "dark": {
            "ground": (0.30, 0.014, 165), "surface": (0.335, 0.015, 165), "surface-2": (0.265, 0.013, 165), "line": (0.395, 0.016, 165),
            "selection": (0.36, 0.040, 172), "control-border": (3.1, 0.018, 160), "ink": (8.8, 0.010, 150),
            "ink-muted": (5.3, 0.014, 155), "ink-faint": (3.1, 0.016, 160), "accent": (0.84, 0.075, 175),
            "on-accent": (0.23, 0.02, 170), "accent-text": (6.2, 0.075, 175), "focus": (6.2, 0.075, 175),
            "veil": "rgb(33 41 37 / 0.80)", **statuses(True, (162, 90, 34, 282), bg=(0.32, 0.036), t=(5.6, 8.0, 4.6, 5.4))},
    },
    "bruyere": {
        "name": "Bruyère",
        "character": "Lande au crépuscule : gris rosé et accent prune. Le pari : une couleur rare dans les outils techniques et les portails de connexion.",
        "neutrals": "tièdes, rosés (teinte 345, chroma ≈ 0,008)", "contrast_level": "moyen à élevé",
        "dark_character": "brun-prune profond et chaud, accent rose pâle",
        "light": {
            "ground": (0.980, 0.005, 345), "surface": "#ffffff", "surface-2": (0.948, 0.009, 345), "line": (0.880, 0.013, 345),
            "selection": (0.920, 0.034, 345), "control-border": (3.2, 0.024, 345), "ink": (12.6, 0.024, 340),
            "ink-muted": (5.6, 0.026, 342), "ink-faint": (3.2, 0.022, 345), "accent": (0.42, 0.135, 348),
            "on-accent": "#ffffff", "accent-text": (6.8, 0.140, 348), "focus": (5.2, 0.160, 348),
            "veil": "rgb(240 231 236 / 0.80)", **statuses(False, (165, 80, 27, 283), t=(5.0, 4.6, 8.8, 7.6))},
        "dark": {
            "ground": (0.215, 0.014, 345), "surface": (0.250, 0.016, 345), "surface-2": (0.282, 0.018, 345), "line": (0.335, 0.020, 345),
            "selection": (0.325, 0.050, 345), "control-border": (3.15, 0.022, 345), "ink": (10.6, 0.008, 345),
            "ink-muted": (5.7, 0.016, 345), "ink-faint": (3.15, 0.020, 345), "accent": (0.82, 0.085, 342),
            "on-accent": (0.21, 0.03, 345), "accent-text": (7.0, 0.085, 342), "focus": (7.0, 0.085, 342),
            "veil": "rgb(26 19 23 / 0.78)", **statuses(True, (163, 90, 35, 280), bg=(0.29, 0.036), t=(6.0, 9.8, 4.65, 5.4))},
    },
}


def palettes():
    out = {}
    for key, s in SPECS.items():
        out[key] = {k: s[k] for k in ("name", "character", "neutrals", "contrast_level", "dark_character")}
        out[key]["light"] = build(s["light"], False)
        out[key]["dark"] = build(s["dark"], True)
    return out


if __name__ == "__main__":
    for k, p in palettes().items():
        for th in ("light", "dark"):
            print(k, th, " ".join(f"{r}={v}" for r, v in p[th].items()))
