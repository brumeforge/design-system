"""Build index.html, the comparison page of the three styles."""
from pathlib import Path

from clouds import *
S=[('vignette','A','Vignettes','Un nuage dans son ciel, une couleur par application. Les bandes du bas sont la brume, signature commune de la famille.','La plus reconnaissable en petit. La couleur de l’application reste sur son logo : boutons et liens gardent le bleu de Brume.'),
('volumes','B','Volumes','Le même dessin sans son ciel, en trois bleus et par plans superposés.','Plus léger dans un en-tête, mais toutes les applications ont la même couleur.'),
('gravure','C','Gravure','Au trait, comme une planche d’atlas des nuages.','Le plus de charme en grand. Les traits se brouillent sous 24 px : il faudrait un dessin simplifié pour les petits formats.')]
T={n:n.capitalize() for n in N}
M=['cumulus','cirrus','nimbostratus','lenticularis']
def ctx(f,t):
    return (f'<div class="cx {t}"><div class="tab">{svg(f,"pileus",16)}<span>Pileus, connexion</span></div><div class="cl"><div class="mn">'
      +f'<div class="hd">{svg(f,"pileus",28)}<b>Pileus</b></div>'+''.join(f'<div class="ap">{svg(f,n,24)}{T[n]}</div>' for n in M)
      +f'</div><div class="lo">{svg(f,"pileus",72)}<b>Connexion à Pileus</b><span>avec votre clé d’accès</span></div></div></div>')
b=''.join(f'<section><h2>{k}. {t}</h2><p>{d}</p><div class="big">'+''.join(f'<figure>{svg(f,n,112,"role=img aria-label="+T[n])}<figcaption>{T[n]}</figcaption></figure>' for n in N)+f'</div><div class="two">{ctx(f,"li")}{ctx(f,"dk")}</div><p class="no">{o}</p></section>' for f,k,t,d,o in S)
(Path(__file__).parent/'index.html').write_text('''<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><title>Logos des nuages, trois styles</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400..600&display=swap">
<style>:root{color-scheme:light dark;--pg:light-dark(#fff,#11151c);--ink:light-dark(#0c121b,#f1f4f9);--mut:light-dark(#57616e,#aab5c4);--line:light-dark(#e5e9ee,#232b36)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}*{box-sizing:border-box;min-width:0}
body{margin:0 auto;max-width:1120px;padding:28px 24px 48px;background:var(--pg);color:var(--ink);font:16px/24px Geist,system-ui,sans-serif}h1,h2,p,figure{margin:0}h1{font-size:28px;line-height:36px;font-weight:600}h2{font-size:20px;line-height:28px;font-weight:600}p{color:var(--mut);max-width:70ch}svg{flex:none}
section{padding:28px 0;border-top:1px solid var(--line);margin-top:28px}.big{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:24px 16px;margin:22px 0}figure{text-align:center}figure svg{max-width:100%}figcaption{font-size:14px;color:var(--mut);margin-top:4px}
.two{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,380px),1fr));gap:16px}.cx{border:1px solid;border-radius:8px;overflow:clip;font-size:14px;line-height:20px}.li{--pg:#fff;background:#fff;color:#0c121b;border-color:#e5e9ee;--s:#f3f5f7;--m:#57616e}.dk{--pg:#171c25;background:#11151c;color:#f1f4f9;border-color:#2b3441;--s:#171c25;--m:#aab5c4}
.tab{display:flex;gap:8px;align-items:center;padding:8px 14px;background:var(--s);font-size:13px}.li .tab,.li .mn{--pg:#f3f5f7}.cl{display:grid;grid-template-columns:170px 1fr}.mn{background:var(--s);padding:12px 14px;display:flex;flex-direction:column;gap:12px}.hd{display:flex;gap:10px;align-items:center;font-size:16px}.hd b,.lo b{font-weight:600}.ap{display:flex;gap:10px;align-items:center;color:var(--m)}
.lo{--pg:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:20px}.li .lo{--pg:#fff}.dk .lo{--pg:#11151c}.lo svg{margin-bottom:8px}.lo span{color:var(--m)}.no{margin-top:16px}</style></head>
<body><h1>Logos des nuages, trois styles</h1><p>Les douze nuages dans chaque style, puis Pileus en situation : onglet, menu et page de connexion.</p>'''+b+'</body></html>')
