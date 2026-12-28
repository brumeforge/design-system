"""Vérifie tokens.json et écrit contrast.md : contrastes WCAG 2.x, daltonisme, accent personnalisé.

Usage : python3 contrast.py   (code de sortie 1 si une paire obligatoire échoue)
"""
import json
import math
import re
import sys
from itertools import combinations
from pathlib import Path

from palettes import STATUSES, contrast, fit, lin, oklch, rgb, to_oklch

HERE = Path(__file__).parent
GROUNDS = ("ground", "surface", "surface-2", "selection")
THEMES = {"light": "clair", "dark": "sombre"}

# Brettel, Viénot et Mollon 1997, matrices RGB linéaire de libDaltonLens (domaine public) :
# https://github.com/DaltonLens/libDaltonLens/blob/master/libDaltonLens.c
CVD = {
    "protanopie": (((0.14980, 1.19548, -0.34528), (0.10764, 0.84864, 0.04372), (0.00384, -0.00540, 1.00156)),
                   ((0.14570, 1.16172, -0.30742), (0.10816, 0.85291, 0.03892), (0.00386, -0.00524, 1.00139)),
                   (0.00048, 0.00393, -0.00441)),
    "deutéranopie": (((0.36477, 0.86381, -0.22858), (0.26294, 0.64245, 0.09462), (-0.02006, 0.02728, 0.99278)),
                     ((0.37298, 0.88166, -0.25464), (0.25954, 0.63506, 0.10540), (-0.01980, 0.02784, 0.99196)),
                     (-0.00281, -0.00611, 0.00892)),
    "tritanopie": (((1.01277, 0.13548, -0.14826), (-0.01243, 0.86812, 0.14431), (0.07589, 0.80500, 0.11911)),
                   ((0.93678, 0.18979, -0.12657), (0.06154, 0.81526, 0.12320), (-0.37562, 1.12767, 0.24796)),
                   (0.03901, -0.02788, -0.01113)),
}


def linear(hex_):
    return [lin(v) for v in rgb(hex_)]


def simulate(hex_, kind):
    c = linear(hex_)
    if kind is None:
        return c
    m1, m2, n = CVD[kind]
    m = m1 if sum(a * b for a, b in zip(c, n)) >= 0 else m2
    return [min(1, max(0, sum(a * b for a, b in zip(row, c)))) for row in m]


def lab(c):
    r, g, b = c
    xyz = ((0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047,
           0.2126729 * r + 0.7151522 * g + 0.0721750 * b,
           (0.0193339 * r + 0.1191920 * g + 0.9503041 * b) / 1.08883)
    x, y, z = (v ** (1 / 3) if v > 216 / 24389 else (24389 / 27 * v + 16) / 116 for v in xyz)
    return 116 * y - 16, 500 * (x - y), 200 * (y - z)


def de2000(p, q):
    L1, a1, b1 = p
    L2, a2, b2 = q
    cm = (math.hypot(a1, b1) + math.hypot(a2, b2)) / 2
    g = 0.5 * (1 - math.sqrt(cm ** 7 / (cm ** 7 + 25 ** 7)))
    a1, a2 = a1 * (1 + g), a2 * (1 + g)
    c1, c2 = math.hypot(a1, b1), math.hypot(a2, b2)
    h1, h2 = (math.degrees(math.atan2(b, a)) % 360 for a, b in ((a1, b1), (a2, b2)))
    dh = 0 if c1 * c2 == 0 else (h2 - h1 + 180) % 360 - 180
    dL, dC, dH = L2 - L1, c2 - c1, 2 * math.sqrt(c1 * c2) * math.sin(math.radians(dh / 2))
    Lm, Cm = (L1 + L2) / 2, (c1 + c2) / 2
    hm = h1 + h2 if c1 * c2 == 0 else (h1 + dh / 2) % 360
    T = (1 - 0.17 * math.cos(math.radians(hm - 30)) + 0.24 * math.cos(math.radians(2 * hm))
         + 0.32 * math.cos(math.radians(3 * hm + 6)) - 0.20 * math.cos(math.radians(4 * hm - 63)))
    sl = 1 + 0.015 * (Lm - 50) ** 2 / math.sqrt(20 + (Lm - 50) ** 2)
    sc, sh = 1 + 0.045 * Cm, 1 + 0.015 * Cm * T
    rt = (-2 * math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7))
          * math.sin(math.radians(60 * math.exp(-((hm - 275) / 25) ** 2))))
    return math.sqrt((dL / sl) ** 2 + (dC / sc) ** 2 + (dH / sh) ** 2 + rt * dC / sc * dH / sh)


def distance(a, b, kind=None):
    return de2000(lab(simulate(a, kind)), lab(simulate(b, kind)))


def over(veil, hex_):
    r, g, b, alpha = (float(v) for v in re.findall(r"[\d.]+", veil))
    return "#" + "".join(f"{round(v * alpha + 255 * w * (1 - alpha)):02x}" for v, w in zip((r, g, b), rgb(hex_)))


def required_pairs(t):
    """(famille, avant-plan, fond, ratio, seuil)"""
    def row(kind, fg, bg, need, bg_hex=None):
        return kind, fg, bg, contrast(t[fg], bg_hex or t[bg]), need

    for bg in GROUNDS:
        for fg in ("ink", "ink-muted", "accent-text", *(f"{s}-text" for s in STATUSES)):
            yield row("texte", fg, bg, 4.5)
        for fg in ("control-border", "ink-faint", "focus", "accent", *(f"{s}-border" for s in STATUSES)):
            yield row("graphique", fg, bg, 3)
    for s in STATUSES:
        for fg in (f"{s}-text", "ink", "ink-muted"):
            yield row("texte", fg, f"{s}-bg", 4.5)
        yield row("graphique", f"{s}-border", f"{s}-bg", 3)
    yield row("texte", "on-accent", "accent", 4.5)
    yield row("texte", "on-accent", "accent-hover", 4.5)
    for bg in ("ground", "surface-2"):
        veiled = over(t["veil"], t[bg])
        edge = max(("surface", "control-border"), key=lambda r: contrast(t[r], veiled))
        yield row("graphique", edge, f"{bg} sous le voile", 3, veiled)


def is_dark(t):
    return contrast(t["ground"], "#000000") < contrast(t["ground"], "#ffffff")


def derived_selection(hex_, t):
    """Clarté de la palette, teinte de l'accent, rapprochée du fond tant qu'un texte fixe n'y tient pas 4,5:1."""
    L, C, _ = to_oklch(t["selection"])
    _, c, h = to_oklch(hex_)
    step = -0.004 if is_dark(t) else 0.004
    while True:
        selection = oklch(L, min(C, c), h)
        fixed = min(contrast(t[r], selection) for r in ("ink-muted", *(f"{s}-text" for s in STATUSES)))
        if fixed >= 4.5:
            return selection, fixed
        L += step


def custom_accent(hex_, t):
    """Rôles dérivés d'un accent d'instance, et ce qui le fait refuser."""
    selection, _ = derived_selection(hex_, t)
    _, c, h = to_oklch(hex_)
    on = max(("#ffffff", "#0a0a0a"), key=lambda x: contrast(x, hex_))
    grounds = [t["ground"], t["surface"], t["surface-2"], selection]
    text = min(contrast(hex_, g) for g in grounds)
    ok = text >= 4.5 and contrast(on, hex_) >= 4.5
    near = [s for s in STATUSES if distance(hex_, t[f"{s}-text"]) < 10]
    return {"text": text, "ok": ok, "suggestion": None if ok else fit(4.5, c, h, grounds, is_dark(t)), "near": near}


def main():
    palettes = json.loads((HERE / "tokens.json").read_text())["palettes"]
    out, failures, tight = [], [], []
    w = out.append
    w("# Contrastes et daltonisme\n")
    w("Fichier généré par `python3 contrast.py` à partir de `tokens.json`. Ratios WCAG 2.x sur les hex réels, "
      "tronqués à deux décimales.\n")
    w("Seuils : texte 4,5:1 ; bordure de contrôle, focus, icône et bordure d'état 3:1. « Quatre fonds » = ground, "
      "surface, surface-2, selection.\n")
    trunc = lambda v: f"{math.floor(v * 100) / 100:.2f}".replace(".", ",")

    w("## Paires les plus serrées\n")
    w("| Palette | Thème | Paires vérifiées | Échecs | Texte le plus serré | Graphique le plus serré |")
    w("|---|---|---:|---:|---|---|")
    for p in palettes.values():
        for th, fr in THEMES.items():
            rows = list(required_pairs(p[th]))
            bad = [r for r in rows if r[3] < r[4]]
            failures += [(p["name"], fr, *r) for r in bad]
            t_, g_ = (min((r for r in rows if r[0] == k), key=lambda r: r[3]) for k in ("texte", "graphique"))
            w(f"| {p['name']} | {fr} | {len(rows)} | {len(bad)} | {t_[1]} / {t_[2]} : {trunc(t_[3])} "
              f"| {g_[1]} / {g_[2]} : {trunc(g_[3])} |")
    if failures:
        w("\n**Échecs**\n")
        for f in failures:
            w(f"- {f[0]} {f[1]} : {f[3]} / {f[4]} = {trunc(f[5])} (seuil {f[6]})")

    w("\n## Détail par palette\n")
    for p in palettes.values():
        for th, fr in THEMES.items():
            t = p[th]
            w(f"### {p['name']}, {fr}\n")
            w("| Rôle | Seuil | ground | surface | surface-2 | selection | fond d'état |")
            w("|---|---:|---:|---:|---:|---:|---:|")
            for need, roles in ((4.5, ["ink", "ink-muted", "accent-text"] + [f"{s}-text" for s in STATUSES]),
                                (3, ["ink-faint", "control-border", "focus", "accent"] + [f"{s}-border" for s in STATUSES])):
                for r in roles:
                    s = r.rsplit("-", 1)[0]
                    own = trunc(contrast(t[r], t[f"{s}-bg"])) if s in STATUSES else (
                        "min " + trunc(min(contrast(t[r], t[f"{x}-bg"]) for x in STATUSES)) if r in ("ink", "ink-muted") else "")
                    w(f"| {r} | {str(need).replace('.', ',')} | " + " | ".join(trunc(contrast(t[r], t[g])) for g in GROUNDS) + f" | {own} |")
            w("")
            veiled = over(t["veil"], t["ground"])
            w(f"- on-accent / accent {trunc(contrast(t['on-accent'], t['accent']))} ; au survol "
              f"{trunc(contrast(t['on-accent'], t['accent-hover']))}")
            w(f"- Voile : le texte principal passe de {trunc(contrast(t['ink'], t['ground']))} à "
              f"{trunc(contrast(over(t['veil'], t['ink']), veiled))} derrière un dialogue ; bord du dialogue sur page "
              f"voilée {trunc(max(contrast(t[r], veiled) for r in ('surface', 'control-border')))}")
            w(f"- `line` (décoratif, exempté, aucun seuil) : {trunc(contrast(t['line'], t['ground']))} sur ground")
            w(f"- Écart de fond, qui ne porte jamais seul une information : ground / surface-2 "
              f"{trunc(contrast(t['ground'], t['surface-2']))} ; ground / selection {trunc(contrast(t['ground'], t['selection']))}\n")

    w("## Daltonisme\n")
    w("Simulation Brettel, Viénot et Mollon 1997, sévérité complète, matrices de "
      "[libDaltonLens](https://github.com/DaltonLens/libDaltonLens/blob/master/libDaltonLens.c). Distance CIEDE2000 "
      "entre couleurs de texte (accent-text et les quatre états). Repère de lecture, qui n'est pas une norme : sous 10, "
      "deux petits textes ou icônes ne se distinguent plus sûrement par la couleur ; ils sont en **gras**.\n")
    names = {"accent-text": "accent", **{f"{s}-text": n for s, n in zip(STATUSES, ("succès", "alerte", "danger", "info"))}}
    couples = list(combinations(names, 2))
    w("| Palette | Thème | Vision | " + " | ".join(f"{names[a]}/{names[b]}" for a, b in couples) + " |")
    w("|---|---|---|" + "---:|" * len(couples))
    for p in palettes.values():
        for th, fr in THEMES.items():
            for kind in (None, *CVD):
                cells = []
                for a, b in couples:
                    d = distance(p[th][a], p[th][b], kind)
                    cells.append(f"**{d:.1f}**".replace(".", ",") if d < 10 else f"{d:.0f}")
                    if d < 10:
                        tight.append((p["name"], fr, kind or "normale", f"{names[a]}/{names[b]}", d))
                w(f"| {p['name']} | {fr} | {kind or 'normale'} | " + " | ".join(cells) + " |")
    w("\nRègle : un état s'affiche toujours avec une icône de forme propre et un libellé. L'accent ne sert jamais à dire un état.\n")

    w("## Accent personnalisé\n")
    w("Une couleur par thème. Dérivent de l'accent : accent, accent-hover, on-accent (blanc ou #0a0a0a, le plus "
      "contrasté), accent-text (la même couleur) et selection (clarté de la palette, teinte de l'accent, chroma plafonnée, rapprochée du fond jusqu'à ce que "
      "les textes fixes y tiennent 4,5:1). Restent "
      "fixes : neutres, états, control-border, focus, veil. Refus si accent-text < 4,5:1 sur l'un des quatre fonds, "
      "ou si on-accent < 4,5:1. Le refus propose la clarté "
      "conforme la plus proche. « Proche de » : distance < 10 avec un état, avertissement sans refus.\n")
    w("| Couleur demandée | Palette | Thème | Pire contraste | Verdict | Proposition | Proche de |")
    w("|---|---|---|---:|---|---|---|")
    fr_status = dict(zip(STATUSES, ("succès", "alerte", "danger", "info")))
    for hex_ in ("#ffd400", "#7a3ff2", "#c2185b", "#00796b", "#1a1a1a"):
        for p in palettes.values():
            for th, fr in THEMES.items():
                r = custom_accent(hex_, p[th])
                w(f"| `{hex_}` | {p['name']} | {fr} | {trunc(r['text'])} | {'accepté' if r['ok'] else 'refusé'} | "
                  f"{'`' + r['suggestion'] + '`' if r['suggestion'] else ''} | {', '.join(fr_status[s] for s in r['near'])} |")
    w("\nPire contraste d'un texte fixe sur la sélection dérivée, toutes teintes (0 à 359) :\n")
    for p in palettes.values():
        for th, fr in THEMES.items():
            worst = min((derived_selection(oklch(0.5, 0.2, h), p[th])[1], h) for h in range(360))
            w(f"- {p['name']} {fr} : {trunc(worst[0])} (teinte {worst[1]})")
    (HERE / "contrast.md").write_text("\n".join(out) + "\n")
    print("\n".join(out[out.index("## Paires les plus serrées\n"):out.index("\n## Détail par palette\n")]))
    print(f"\n{len(failures)} échec(s)\nCouples < 10 :")
    for x in tight:
        print("  ", *x[:4], f"{x[4]:.1f}")
    return bool(failures)


if __name__ == "__main__":
    sys.exit(main())
