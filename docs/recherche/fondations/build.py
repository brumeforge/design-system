"""Génère tokens.json, tokens.css et planche.html. Ensuite : python3 contrast.py"""
import json
from pathlib import Path

from palettes import STATUSES, palettes

HERE = Path(__file__).parent
GF = "https://fonts.googleapis.com/css2?"
OFL = "SIL Open Font License 1.1"
RAW = "https://github.com/google/fonts/blob/main/ofl/"


def scale(ui=(14, 20), mono=1.0):
    r = lambda size: round(size * mono, 1)
    return {
        "signin-title": {"size": 30, "line": 38, "weight": 600, "tracking": "-0.01em", "use": "titre de la page de connexion"},
        "page-title": {"size": 24, "line": 32, "weight": 600, "tracking": "-0.005em", "use": "un par écran"},
        "section-title": {"size": 18, "line": 26, "weight": 600, "tracking": "0", "use": "section, titre de dialogue"},
        "body": {"size": 16, "line": 24, "weight": 400, "tracking": "0", "use": "paragraphes, saisie dans les champs (16 px évite le zoom d'iOS), toute la page de connexion"},
        "ui": {"size": ui[0], "line": ui[1], "weight": 400, "weight-strong": 500, "tracking": "0", "use": "tableaux, navigation, boutons, libellés : écrans denses"},
        "meta": {"size": 13, "line": 18, "weight": 400, "tracking": "0", "use": "en-têtes de colonnes (500), aide, dates ; jamais en dessous"},
        "code": {"size": r(ui[0]), "line": ui[1], "weight": 400, "tracking": "0", "use": "identifiants, adresses IP, valeurs techniques"},
        "code-large": {"size": r(18), "line": 28, "weight": 500, "tracking": "0.04em", "use": "codes de récupération, codes à usage unique"},
    }


TYPES = {
    "atelier": {
        "name": "Atelier", "ui": "IBM Plex Sans", "mono": "IBM Plex Mono", "display": None,
        "character": "Dessin d'ingénieur, angles nets, I à empattements : précis et technique sans être froid.",
        "google_fonts": GF + "family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@100..700&display=swap",
        "features": "normal", "scale": scale(),
        "files_kb": {"ui_latin": 45, "mono_latin": "14 à 15 par graisse, trois graisses", "ui_complete": 225, "mono_complete": "38 par graisse"},
        "variable": {"ui": "wght 100-700, wdth 85-100", "mono": "non, graisses séparées"},
        "tabular": "par défaut", "confusables": "I à empattements, l à crochet, 1 à base : distincts. Zéro ouvert en Sans, pointé en Mono.",
        "licence": OFL, "reserved_font_name": "Plex",
        "sources": ["https://github.com/IBM/plex/blob/master/LICENSE.txt", RAW + "ibmplexsans/OFL.txt"],
        "popularity": "répandu, surtout dans les outils techniques (26e de Google Fonts) ; associé à IBM",
    },
    "fonderie": {
        "name": "Fonderie", "ui": "Mona Sans", "mono": "JetBrains Mono", "display": None,
        "character": "Grotesque large et assurée, celle de GitHub : la plus contemporaine, la plus affirmée en titre.",
        "google_fonts": GF + "family=JetBrains+Mono:wght@100..800&family=Mona+Sans:wdth,wght@75..125,200..900&display=swap",
        "features": "tabular-nums", "scale": scale(mono=0.94),
        "files_kb": {"ui_latin": "39, ou 95 avec l'axe de largeur", "mono_latin": 39, "ui_complete": 167, "mono_complete": 70},
        "variable": {"ui": "wght 200-900, wdth 75-125", "mono": "wght 100-800"},
        "tabular": "à activer (tnum)", "confusables": "I et l presque identiques dans la version de Google Fonts ; les variantes ss02 à ss04 les séparent, mais seulement en auto-hébergé. Zéro barré dès que tnum est actif, y compris dans les dates. Mono : distincts.",
        "licence": OFL, "reserved_font_name": "Mona (Sans) ; aucun pour JetBrains Mono",
        "sources": ["https://github.com/github/mona-sans/blob/main/OFL.txt", "https://github.com/JetBrains/JetBrainsMono/blob/master/OFL.txt"],
        "popularity": "encore peu vue hors de GitHub (209e) ; JetBrains Mono est très répandue (24e)",
    },
    "antenne": {
        "name": "Antenne", "ui": "Radio Canada", "mono": "Red Hat Mono", "display": None,
        "character": "Humaniste, ouverte, nette en petit corps ; dessinée pour un diffuseur public bilingue. Chaleureuse sans être ronde.",
        "google_fonts": GF + "family=Radio+Canada:wght@300..700&family=Red+Hat+Mono:wght@300..700&display=swap",
        "features": "normal", "scale": scale(mono=1.05),
        "files_kb": {"ui_latin": 25, "mono_latin": 22, "ui_complete": 186, "mono_complete": 29},
        "variable": {"ui": "wght 300-700, wdth 75-100", "mono": "wght 300-700"},
        "tabular": "par défaut", "confusables": "I à empattements, l à crochet, 1 à base : distincts. Zéro ouvert en texte, barré en Mono.",
        "licence": OFL, "reserved_font_name": None,
        "sources": ["https://github.com/cbcrc/radiocanadafonts", RAW + "radiocanada/OFL.txt", RAW + "redhatmono/OFL.txt"],
        "popularity": "66e de Google Fonts, rare dans les interfaces d'applications",
    },
    "repere": {
        "name": "Repère", "ui": "Atkinson Hyperlegible Next", "mono": "Atkinson Hyperlegible Mono", "display": None,
        "character": "Conçue par le Braille Institute pour la basse vision : chaque lettre a sa silhouette. La plus lisible, la plus singulière.",
        "google_fonts": GF + "family=Atkinson+Hyperlegible+Mono:wght@200..800&family=Atkinson+Hyperlegible+Next:wght@200..800&display=swap",
        "features": "tabular-nums", "scale": scale(ui=(15, 22)),
        "files_kb": {"ui_latin": 33, "mono_latin": 17, "ui_complete": 47, "mono_complete": 25},
        "variable": {"ui": "wght 200-800", "mono": "wght 200-800"},
        "tabular": "à activer (tnum)", "confusables": "I, l, 1 distincts et zéro barré jusque dans le texte courant : la meilleure des quatre.",
        "licence": OFL, "reserved_font_name": None,
        "sources": ["https://github.com/googlefonts/atkinson-hyperlegible-next/blob/main/OFL.txt", "https://github.com/googlefonts/atkinson-hyperlegible-next-mono/blob/main/OFL.txt"],
        "popularity": "peu répandue (249e), en progression",
    },
}

COMBOS = {
    "altitude-antenne": {
        "rank": 1, "name": "Altitude + Antenne", "palette": "altitude", "type": "antenne",
        "character": "Air froid et voix humaine : net, lumineux, dans la continuité de Cumulus.",
        "why": "Prolonge Cumulus, contraste le plus fort, police la mieux adaptée au français, aux chiffres et aux identifiants, sans nom réservé.",
        "traits": {"radius-control": "4px", "radius-dialog": "6px", "row": "48px", "control": "40px", "separation": "lignes fines, fonds presque égaux", "density": "moyenne"},
    },
    "graphite-atelier": {
        "rank": 2, "name": "Graphite + Atelier", "palette": "graphite", "type": "atelier",
        "character": "L'outil professionnel : gris exacts, dessin technique, rien à remarquer.",
        "why": "La plus proche de GitHub et la moins risquée ; aussi la moins reconnaissable.",
        "traits": {"radius-control": "3px", "radius-dialog": "4px", "row": "44px", "control": "36px", "separation": "lignes, en-tête de tableau en surface-2", "density": "forte"},
    },
    "bruyere-fonderie": {
        "rank": 3, "name": "Bruyère + Fonderie", "palette": "bruyere", "type": "fonderie",
        "character": "Le pari : une identité immédiate, prune sur gris rosé, titres larges.",
        "why": "La plus mémorable, mais une couleur plus clivante, à éprouver auprès du client.",
        "traits": {"radius-control": "2px", "radius-dialog": "2px", "row": "52px", "control": "40px", "separation": "écarts de ton et espace, peu de lignes", "density": "aérée"},
    },
}

ROLES = {
    "ground": "fond de page, y compris sous les tableaux", "surface": "ce qui avance : dialogue, menu, intérieur des champs",
    "surface-2": "retrait ou survol : barre latérale, en-tête de tableau, ligne survolée",
    "line": "séparateur décoratif, sans seuil : ne jamais lui confier une information",
    "control-border": "contour des champs, cases, boutons secondaires, dialogues (3:1)",
    "ink": "texte principal", "ink-muted": "texte secondaire et texte indicatif des champs (4,5:1)",
    "ink-faint": "icônes et graphiques (3:1), texte désactivé ; jamais un texte à lire",
    "accent": "fond du bouton principal, marque de l'élément courant", "accent-hover": "bouton principal survolé ou enfoncé (rôle ajouté : on-accent doit y tenir 4,5:1, un mélange automatique ne le garantit pas)",
    "on-accent": "texte sur accent et accent-hover", "accent-text": "liens et texte d'accent (4,5:1 sur les quatre fonds)",
    "selection": "fond de l'élément choisi, toujours doublé d'une marque (trait, coche, graisse)",
    "focus": "anneau de 2 px, écarté de 2 px", "veil": "couvre la page derrière un dialogue",
    "*-text": "texte et icône d'état ; en fond de bouton destructif, texte en ground", "*-bg": "fond de message", "*-border": "contour de message et de champ en erreur (3:1)",
}


def css(tokens):
    out = ["/* Généré par build.py depuis tokens.json. Poser data-palette + data-theme, data-type et data-combo. */"]
    block = lambda sel, props: out.append(sel + " {\n" + "\n".join(f"  {k}: {v};" for k, v in props.items()) + "\n}")
    for key, p in tokens["palettes"].items():
        for th in ("light", "dark"):
            block(f'[data-palette="{key}"][data-theme="{th}"]', {"color-scheme": th, **{f"--{r}": v for r, v in p[th].items()}})
    for key, t in tokens["types"].items():
        props = {"--font-ui": f'"{t["ui"]}", system-ui, sans-serif', "--font-mono": f'"{t["mono"]}", ui-monospace, monospace',
                 "--numeric": t["features"]}
        for role, s in t["scale"].items():
            fam = "mono" if role.startswith("code") else "ui"
            props[f"--{role}"] = f'{s["weight"]} {s["size"] / 16:g}rem/{s["line"] / 16:g}rem var(--font-{fam})'
            props[f"--{role}-tracking"] = s["tracking"]
        block(f'[data-type="{key}"]', props)
    for key, c in tokens["combinations"].items():
        block(f'[data-combo="{key}"]', {f"--{k}": c["traits"][k] for k in ("radius-control", "radius-dialog", "row", "control")})
    return "\n".join(out) + "\n"


ICONS = {
    "success": '<circle cx="8" cy="8" r="6.25"/><path d="m5.2 8.2 2 2 3.6-4"/>',
    "warning": '<path d="M8 2.2 14.4 13.4H1.6Z"/><path d="M8 6.4v3.2M8 11.4v.2"/>',
    "danger": '<path d="M5.4 1.8h5.2l3.6 3.6v5.2l-3.6 3.6H5.4L1.8 10.6V5.4Z"/><path d="M5.2 8h5.6"/>',
    "info": '<rect x="1.8" y="3.2" width="12.4" height="9.6"/><path d="m2.2 3.8 5.8 4.8 5.8-4.8"/>',
}
LABELS = {"success": "Succès", "warning": "Alerte", "danger": "Danger", "info": "Information"}
MESSAGES = {
    "success": "Clé d’accès ajoutée au compte de Camille.", "warning": "Sacha n’a pas de second facteur.",
    "danger": "Trois connexions refusées depuis 203.0.113.24.", "info": "Invitation envoyée à Jeanne, valable 7 jours.",
}
PEOPLE = [
    ("Camille Roussel", "camille@maison.example", "Clé d’accès", "Aujourd’hui, 09:12", "success", "Active"),
    ("Noé Lambert", "noe@maison.example", "Code temporaire", "Hier, 21:40", "warning", "À protéger"),
    ("Jeanne Petit", "jeanne@amis.example", "Aucun", "Jamais", "info", "Invitée"),
    ("Louis Garnier", "louis@amis.example", "Code temporaire", "3 oct. 2026", "danger", "Suspendu"),
]


def curly(node):
    """Apostrophes typographiques dans les textes."""
    if isinstance(node, dict):
        return {k: curly(v) for k, v in node.items()}
    return node.replace("'", "’") if isinstance(node, str) else node


def icon(s):
    return f'<svg class="icon" viewBox="0 0 16 16" aria-hidden="true">{ICONS[s]}</svg>'


def screen():
    rows = "".join(
        f'<tr{" class=selected aria-selected=true" if i == 1 else ""}><td><b>{n}</b><span class="meta">{m}</span></td><td>{f}</td>'
        f'<td class="muted">{d}</td><td><span class="status {s}">{icon(s)}{l}</span></td></tr>'
        for i, (n, m, f, d, s, l) in enumerate(PEOPLE))
    msgs = "".join(f'<p class="message {s}">{icon(s)}<span>{m}</span></p>' for s, m in MESSAGES.items())
    return f"""<div class="bar"><strong>Pileus</strong><span class="tab current">Personnes</span><span class="tab">Groupes</span><span class="tab">Applications</span><span class="tab">Journal</span></div>
<div class="page"><div class="head"><h3>Personnes</h3><span class="btn secondary">Exporter</span><span class="btn primary">Inviter quelqu’un</span></div>
<p class="body">Chaque compte ouvre toutes vos applications. Ajoutez un second facteur aux comptes d’administration ; <a>voir les règles d’accès</a>.</p>
<label class="lab">Rechercher une personne</label><div class="field focused">garnier<i></i></div>
<table><thead><tr><th>Nom</th><th>Second facteur</th><th>Dernière connexion</th><th>État</th></tr></thead><tbody>{rows}</tbody></table>
<div class="messages">{msgs}</div></div>"""


def dialog():
    codes = "".join(f"<li>{c}</li>" for c in ("7QF2-I0KL", "l1RN-8BS5", "M0OD-rn4m", "Z2T7-VW1I"))
    return f"""<div class="stage"><div aria-hidden="true">{screen()}</div><div class="veil"></div>
<div class="dialog"><h4>Codes de récupération</h4><p>Ils remplacent votre clé d’accès si vous la perdez. Chaque code sert une seule fois.</p>
<ul class="codes">{codes}</ul><p class="meta">Identifiant <code>usr_01Il0O8B</code>, créés le 28 déc. 2026</p>
<div class="actions"><span class="btn secondary">Copier</span><span class="btn primary">J’ai noté ces codes</span></div></div></div>"""


def swatches(p, th):
    t = p[th]
    roles = [r for r in t if r != "veil" and not r.startswith(STATUSES)]
    sw = "".join(f'<div class="sw"><i style="background:{t[r]}"></i><b>{r}</b><code>{t[r]}</code></div>' for r in roles)
    st = "".join(
        f'<div class="st" style="background:{t[s + "-bg"]};border-color:{t[s + "-border"]};color:{t[s + "-text"]}">{icon(s)}<span>{LABELS[s]}'
        f'<code>{t[s + "-text"]}<br>{t[s + "-bg"]}<br>{t[s + "-border"]}</code></span></div>' for s in STATUSES)
    return f'<div class="sws">{sw}</div><div class="sts">{st}</div><p class="veilnote">veil <code>{t["veil"]}</code></p>'


SHEET = """
* { box-sizing: border-box; margin: 0 }
body { background: #fff; color: #1a1c20; font: 15px/22px "IBM Plex Sans", system-ui, sans-serif; width: 1440px }
header.top, .intro { padding: 40px 40px 24px } h1 { font-size: 30px; line-height: 38px; font-weight: 600 }
h2 { font-size: 20px; line-height: 28px; font-weight: 600 } .intro p, .top p { max-width: 860px; color: #5a5d63 }
.pair { display: grid; grid-template-columns: 1fr 1fr }
.theme { background: var(--ground); color: var(--ink); font: var(--ui); font-variant-numeric: var(--numeric); min-width: 0 }
.bar { display: flex; align-items: stretch; gap: 22px; padding: 0 32px; border-bottom: 1px solid var(--line); height: 48px }
.bar strong { font: var(--body); font-weight: 600; margin-right: 10px; align-self: center }
.tab { display: flex; align-items: center; color: var(--ink-muted); border-bottom: 2px solid transparent; margin-bottom: -1px }
.tab.current { color: var(--ink); font-weight: 500; border-color: var(--accent) }
.page { padding: 28px 32px 36px }
.head { display: flex; align-items: center; gap: 10px } h3 { font: var(--page-title); letter-spacing: var(--page-title-tracking); flex: 1 }
[data-type=fonderie] h3, [data-type=fonderie] h4 { font-stretch: 112% }
.btn { display: inline-flex; align-items: center; height: var(--control); padding: 0 14px; border-radius: var(--radius-control); font: var(--ui); font-weight: 500; border: 1px solid transparent; white-space: nowrap }
.primary { background: var(--accent); color: var(--on-accent) } .secondary { border-color: var(--control-border); color: var(--ink) }
.page > .body { font: var(--body); margin: 12px 0 22px; max-width: 60ch } a { color: var(--accent-text); text-decoration: underline; text-underline-offset: 3px }
.lab { display: block; font-weight: 500; margin-bottom: 6px }
.field { font: var(--body); height: var(--control); display: flex; align-items: center; padding: 0 12px; background: var(--surface); border: 1px solid var(--control-border); border-radius: var(--radius-control); max-width: 340px }
.focused { outline: 2px solid var(--focus); outline-offset: 2px } .field i { width: 1px; height: 18px; background: var(--ink); margin-left: 1px }
table { width: 100%; border-collapse: collapse; margin: 26px 0 24px } th { text-align: left; font: var(--meta); font-weight: 500; color: var(--ink-muted); height: 34px }
th, td { padding: 0 12px; border-bottom: 1px solid var(--line) } td { height: var(--row) } td b { font-weight: 500; display: block }
.meta { font: var(--meta); color: var(--ink-muted); display: block } .muted { color: var(--ink-muted) }
.selected td { background: var(--selection) } .selected td:first-child { box-shadow: inset 2px 0 var(--accent) }
[data-combo=graphite-atelier] th { background: var(--surface-2) }
[data-combo=bruyere-fonderie] tbody td { border-color: transparent }
[data-combo=bruyere-fonderie] .bar { background: var(--surface-2); border-color: transparent }
.icon { width: 16px; height: 16px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linejoin: round; stroke-linecap: round }
.status { display: inline-flex; vertical-align: middle; gap: 7px; align-items: center; white-space: nowrap } .status.success { color: var(--success-text) } .status.warning { color: var(--warning-text) } .status.danger { color: var(--danger-text) } .status.info { color: var(--info-text) }
.messages { display: grid; gap: 8px } .message { display: flex; gap: 10px; align-items: center; padding: 8px 12px; border: 1px solid; border-radius: var(--radius-control) } .message span { color: var(--ink) }
.message.success { color: var(--success-text); background: var(--success-bg); border-color: var(--success-border) }
.message.warning { color: var(--warning-text); background: var(--warning-bg); border-color: var(--warning-border) }
.message.danger { color: var(--danger-text); background: var(--danger-bg); border-color: var(--danger-border) }
.message.info { color: var(--info-text); background: var(--info-bg); border-color: var(--info-border) }
.stage { position: relative; height: 470px; overflow: hidden; border-top: 1px solid var(--line) } .veil { position: absolute; inset: 0; background: var(--veil) }
.dialog { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 460px; background: var(--surface); border: 1px solid var(--control-border); border-radius: var(--radius-dialog); padding: 24px }
h4 { font: var(--section-title); margin-bottom: 6px } .codes { list-style: none; padding: 14px 0; margin: 16px 0 12px; border: solid var(--line); border-width: 1px 0; display: grid; grid-template-columns: 1fr 1fr; gap: 6px 24px; font: var(--code-large); letter-spacing: var(--code-large-tracking) }
.theme code { font: var(--code); font-size: .95em } .actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px }
.pal { padding: 24px 40px 28px; background: var(--ground); color: var(--ink) } .pal h3 { font: 600 18px/26px "IBM Plex Sans" } .pal p { color: var(--ink-muted) }
.palnote { min-height: 66px }
.sws { display: grid; grid-template-columns: repeat(7, 1fr); gap: 12px 8px; margin: 14px 0 }
.sw i { display: block; height: 38px; border: 1px solid var(--line) } .sw b { display: block; font: 500 12px/18px "IBM Plex Sans"; margin-top: 4px; white-space: nowrap } .pal code { font: 12px/16px "IBM Plex Mono"; color: var(--ink-muted) }
.sts { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px } .st { display: flex; gap: 8px; border: 1px solid; padding: 8px 10px; font-weight: 500 } .st .icon { margin-top: 3px } .st code { display: block; color: var(--ink) } .veilnote { margin-top: 10px }
.types { display: grid; grid-template-columns: 1fr 1fr; padding: 0 40px 48px; column-gap: 56px }
.type { border-top: 1px solid #1a1c20; padding: 20px 0 36px; font: var(--ui); font-variant-numeric: var(--numeric) } .type h3 { font: var(--signin-title); letter-spacing: var(--signin-title-tracking) }
.type .by { color: #5a5d63; margin-bottom: 16px } .type .body { font: var(--body); margin: 8px 0 14px } .type .big { font: 400 30px/42px var(--font-ui) } .type .bigm { font: 400 28px/40px var(--font-mono) }
.type table { margin: 12px 0 } .type td, .type th { border-color: #dbdcdf; height: 32px; padding: 0 8px 0 0 } .type th { color: #5a5d63 } .num { text-align: right !important } .type td.mono { font: var(--code) }
.type .facts { font: var(--meta); color: #5a5d63 }
"""


def planche(tokens, stylesheet):
    px = lambda v: v.replace("px", "\u00a0px")
    fam = {f for t in tokens["types"].values() for f in t["google_fonts"].split("?")[1].replace("&display=swap", "").split("&")}
    link = (GF + "&".join(sorted(fam)) + "&display=swap").replace("&", "&amp;")
    combos = ""
    for key, c in tokens["combinations"].items():
        tr = c["traits"]
        combos += (f'<section><div class="intro"><h2>{c["rank"]}. {c["name"]}</h2><p>{c["character"]} Rayon {px(tr["radius-control"])}, '
                   f'{px(tr["radius-dialog"])} pour un dialogue, lignes de {px(tr["row"])}, densité {tr["density"]} ; {tr["separation"]}.</p></div><div class="pair">')
        for th in ("light", "dark"):
            combos += (f'<div class="theme" data-palette="{c["palette"]}" data-theme="{th}" data-type="{c["type"]}" data-combo="{key}">'
                       f"{screen()}{dialog()}</div>")
        combos += "</div></section>"
    pals = ""
    for key, p in tokens["palettes"].items():
        pals += '<div class="pair">' + "".join(
            f'<div class="pal" data-palette="{key}" data-theme="{th}"><h3>{p["name"]}, {fr}</h3><p class="palnote">{note}</p>{swatches(p, th)}</div>'
            for th, fr, note in (("light", "clair", p["character"]), ("dark", "sombre", p["dark_character"][0].upper() + p["dark_character"][1:] + "."))) + "</div>"
    types = ""
    for key, t in tokens["types"].items():
        types += f"""<article class="type" data-type="{key}"><h3>Se connecter à Pileus</h3><p class="by">{t['name']} : {t['ui']} et {t['mono']}</p>
<p class="body">« Où ai-je rangé ma clé d’accès ? » Un cœur, une Œuvre, Élodie, ça et là : 1\u202f284\u202f€ réglés à 09:41.</p>
<p class="big">Il1 O0 rn m B8 5S</p><p class="bigm">Il1 O0 rn m B8 5S</p>
<table><thead><tr><th>Événement</th><th>Adresse</th><th class="num">Durée</th><th class="num">Volume</th></tr></thead><tbody>
<tr><td>Connexion refusée</td><td class="mono">203.0.113.24</td><td class="num">1\u202f117 ms</td><td class="num">11,1 Mo</td></tr>
<tr><td>Clé d’accès ajoutée</td><td class="mono">198.51.100.7</td><td class="num">4\u202f806 ms</td><td class="num">98,4 Mo</td></tr></tbody></table>
<p class="facts">{t['character']}<br>{t['confusables']}<br>Popularité : {t['popularity']}.</p></article>"""
    return f"""<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Brumeforge : palettes et typographies</title>
<link rel="stylesheet" href="{link}"><style>
{stylesheet}{SHEET}</style></head><body><header class="top"><h1>Palettes et typographies</h1>
<p>Trois associations sur le même écran, en clair et en sombre, puis les quatre palettes et les quatre choix typographiques séparés.</p></header>
{combos}<div class="intro"><h2>Les quatre palettes</h2></div>{pals}<div class="intro"><h2>Les quatre choix typographiques</h2></div><div class="types">{types}</div></body></html>
"""


if __name__ == "__main__":
    tokens = {"roles": curly(ROLES), "palettes": curly(palettes()), "types": curly(TYPES), "combinations": curly(COMBOS)}
    (HERE / "tokens.json").write_text(json.dumps(tokens, ensure_ascii=False, indent=2) + "\n")
    sheet = css(tokens)
    (HERE / "tokens.css").write_text(sheet)
    (HERE / "planche.html").write_text(planche(tokens, sheet))
