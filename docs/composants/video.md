# Vidéo

Regarder une vidéo dans la page, avec ses sous-titres.

- **À employer** pour un film, une démonstration, un écran enregistré.
- **Prendre plutôt** un [audio](audio.md) si l'image n'apporte rien, une [image](image.md) si rien ne bouge.

## Exemple

Un seul bouton au départ. Ensuite, la barre est posée sur l'image et s'efface après trois secondes sans bouger ; les sous-titres descendent alors au bord.

```html demo
<figure class="player">
  <figcaption><strong>Reconnaître quatre nuages</strong></figcaption>
  <div class="player-screen">
    <video controls playsinline preload="metadata" width="960" height="540" poster="../../examples/media/nuages.webp" src="../../examples/media/nuages.webm">
      <track kind="captions" srclang="fr" label="Français" src="../../examples/media/nuages.vtt" default>
    </video>
    <button class="btn" type="button" data-player="start" hidden><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#player-play"/></svg>Lire la vidéo</button>
    <div class="player-bar" role="group" aria-label="Commandes de lecture" hidden>
      <input type="range" step="any" value="0" aria-label="Position" data-position="{at} sur {duration}">
      <button class="btn btn-icon" type="button" data-player="play" data-label="Mettre en pause" aria-label="Lire"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#player-play"/></svg></button>
      <span class="player-time"></span>
      <div class="player-options">
        <select class="input" aria-label="Vitesse">
          <option value="0.75">0,75×</option>
          <option value="1" selected>1×</option>
          <option value="1.25">1,25×</option>
          <option value="1.5">1,5×</option>
          <option value="2">2×</option>
        </select>
        <button class="btn btn-quiet btn-icon" type="button" data-player="mute" data-label="Remettre le son" aria-label="Couper le son"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#volume"/></svg></button>
        <input type="range" min="0" max="100" step="5" value="100" aria-label="Volume" data-player="volume">
        <button class="btn btn-quiet btn-icon" type="button" data-player="captions" aria-pressed="true" aria-label="Sous-titres"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#badge-cc"/></svg></button>
        <button class="btn btn-quiet btn-icon" type="button" data-player="fullscreen" data-label="Quitter le plein écran" aria-label="Plein écran"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#maximize"/></svg></button>
      </div>
    </div>
    <p class="player-error" hidden>Ce navigateur ne peut pas lire la vidéo. <a href="../../examples/media/nuages.webm" download>La télécharger (WebM, 264 Ko)</a></p>
  </div>
  <details>
    <summary><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-right"/></svg>Transcription</summary>
    <div class="prose prose-small">
      <p>Tout en haut, les cirrus. Leurs filaments sont faits de cristaux de glace.</p>
      <p>Au-dessus des montagnes, un lenticulaire. Il a la forme d’une lentille et ne bouge presque pas.</p>
      <p>Le cumulonimbus apporte l’orage. On rentre avant qu’il n’arrive.</p>
      <p>Tout en bas, le stratus. Vu de l’intérieur, c’est de la brume.</p>
    </div>
  </details>
</figure>
```

## Variantes et états

**En pause.** La barre reste.

**Au téléphone.** Le volume, puis la durée totale et le bouton du son laissent leur place, pour que les boutons tiennent sur une ligne.

**Vidéo en hauteur.** L'image est entière, sur un fond sombre, sans dépasser les trois quarts de l'écran.

**Sans sous-titres.** Retirer le `<track>` et son bouton.

**Lecture impossible.** `brume.js` montre la phrase à la place des commandes, avec le fichier à télécharger.

## Contrat

La barre est celle de l'[audio](audio.md#contrat), le curseur de lecture en premier. En plus :

| Élément, classe ou attribut | Rôle |
|---|---|
| `player-screen` | Obligatoire. Tient la vidéo et ce qui est posé dessus. |
| `<video controls playsinline preload="metadata" src="…">` | Obligatoire, avec `width`, `height` et `poster`. Sans `playsinline`, un iPhone passe seul en plein écran. |
| `<track kind="captions" default>` | Les sous-titres, en WebVTT. `brume.js` les écrit au-dessus de la barre. |
| `data-player="start"`, `hidden` | Obligatoires, sur le [bouton](btn.md) du départ. |
| `data-player="captions"`, `aria-pressed="true"` | Sous-titres affichés ou non. Icône `badge-cc`. |
| `data-player="fullscreen"` | Plein écran. Icône `maximize`. Il disparaît là où le navigateur le refuse. |
| `<p class="player-error" hidden>` | Obligatoire : une phrase et le fichier, avec son format et son poids. |

## Règles

| Règle | | Vérification |
|---|---|---|
| **VID-01** | Rien ne se lance tout seul. | relecture |
| **VID-02** | Une vidéo qui parle a ses sous-titres et sa transcription. | relecture |
| **VID-03** | La barre ne s'efface ni en pause, ni sous le pointeur, ni sous le focus du clavier. | test |
| **VID-04** | Les sous-titres ne passent jamais sous la barre et ne sont jamais coupés. | test |
| **VID-05** | La place de la vidéo est gardée avant son arrivée, et si elle n'arrive pas. | test |
| **VID-06** | L'[infobulle](tooltip.md) d'une icône passe sous la barre. Elle ne couvre le curseur que si la place manque dessous, comme en plein écran. | test |

## Clavier et lecteurs d'écran

Les touches sont celles de l'[audio](audio.md#clavier-et-lecteurs-décran). Tab fait revenir la barre. Échap quitte le plein écran.

Au doigt, un premier appui fait revenir la barre, le suivant met en pause.

Sur un iPhone, le plein écran est celui du système, avec ses propres commandes.

## Sans JavaScript, avec htmx

Le lecteur du navigateur s'affiche, avec les sous-titres et le plein écran. Inséré plus tard par htmx, le lecteur marche sans réglage.

L'index du fichier doit être au début, sinon Safari peut rester bloqué quand on avance dans la vidéo. Sans réencoder, avec `ffmpeg` : `-c copy -cues_to_front 1` pour un WebM, `-c copy -movflags +faststart` pour un MP4.

La politique de sécurité et le serveur doivent remplir les mêmes conditions que pour l'[audio](audio.md#sans-javascript-avec-htmx).
