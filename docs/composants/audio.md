# Audio

Écouter un enregistrement sans quitter la page.

- **À employer** pour une réunion, un message vocal, un extrait.
- **Prendre plutôt** un [lien](link.md#fichier-à-télécharger) si l'enregistrement sert surtout à être gardé.

## Exemple

La forme du son montre les silences, et on y saute d'un clic. Les réglages sont dessous, puis la transcription, qui se déplie.

```html demo
<figure class="player">
  <figcaption>
    <strong>Point du lundi</strong>
    <p>28 décembre 2026, avec Camille et Sacha</p>
  </figcaption>
  <audio controls preload="metadata" src="../../examples/media/reunion.mp3"></audio>
  <div class="player-bar" role="group" aria-label="Commandes de lecture" hidden>
    <button class="btn btn-icon" type="button" data-player="play" data-label="Mettre en pause" aria-label="Lire"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#player-play"/></svg></button>
    <div class="player-wave">
      <svg viewBox="-0.5 0 96 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 10v80M1 6v88M2 34v32M3 41v17M4 7v85M5 4v92M6 21v58M7 2v95M8 24v51M9 25v50M10 23v54M11 48v4M12 48v4M13 48v4M14 18v63M15 7v85M16 3v94M17 11v78M18 8v83M19 29v42M20 19v62M21 24v52M22 15v69M23 13v73M24 28v43M25 16v67M26 29v42M27 48v4M28 48v4M29 48v4M30 8v84M31 10v79M32 15v70M33 12v76M34 13v73M35 12v75M36 18v63M37 15v70M38 27v46M39 9v82M40 4v91M41 12v75M42 7v85M43 48v4M44 48v4M45 48v4M46 18v64M47 16v67M48 11v77M49 42v15M50 18v63M51 9v81M52 13v74M53 48v4M54 27v46M55 16v67M56 13v74M57 18v63M58 0v100M59 42v16M60 48v4M61 48v4M62 32v36M63 17v66M64 11v78M65 22v55M66 14v72M67 6v88M68 12v76M69 32v35M70 19v62M71 10v79M72 9v81M73 23v54M74 22v55M75 16v68M76 22v55M77 48v4M78 48v4M79 48v4M80 22v56M81 16v67M82 12v75M83 21v57M84 10v80M85 2v95M86 23v54M87 44v12M88 19v62M89 25v49M90 10v79M91 23v53M92 19v61M93 48v4M94 48v4M95 48v4"/></svg>
      <input type="range" step="any" value="0" aria-label="Position" data-position="{at} sur {duration}">
    </div>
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
    </div>
  </div>
  <div class="message message-danger player-error" hidden>
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#alert-circle"/></svg>
    <div><p>Ce navigateur ne peut pas lire l’enregistrement. <a href="../../examples/media/reunion.mp3" download>Le télécharger (MP3, 122 Ko)</a></p></div>
  </div>
  <details>
    <summary><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-right"/></svg>Transcription</summary>
    <div class="prose prose-small">
      <p>Bonjour à tous. On commence par la sauvegarde de cette nuit. Elle s’est arrêtée à trois heures douze, faute de place sur le disque distant. Camille a libéré quarante gigaoctets ce matin, et l’a relancée à neuf heures.</p>
      <p>Deuxième point : les photos de l’été. Tout le monde peut maintenant les voir. Il reste à vérifier les noms des dossiers. Sacha s’en occupe d’ici vendredi.</p>
      <p>Prochain point lundi, à la même heure. Merci, et bonne journée.</p>
    </div>
  </details>
</figure>
```

## Variantes et états

**Sans la forme du son.** Une ligne la remplace, de la même hauteur : pour un fichier pas encore analysé, ou que le serveur ne sait pas analyser. Seul le curseur change dans le HTML.

```html demo
<figure class="player">
  <figcaption>
    <strong>Conseil_2026-12-14_enregistrement-integral_piste-1.mp3</strong>
    <p>Déposé hier par Anne-Sophie Vandenbroucke</p>
  </figcaption>
  <audio controls preload="metadata" src="../../examples/media/reunion.mp3"></audio>
  <div class="player-bar" role="group" aria-label="Commandes de lecture" hidden>
    <button class="btn btn-icon" type="button" data-player="play" data-label="Mettre en pause" aria-label="Lire"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#player-play"/></svg></button>
    <input type="range" step="any" value="0" aria-label="Position" data-position="{at} sur {duration}">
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
    </div>
  </div>
  <div class="message message-danger player-error" hidden>
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#alert-circle"/></svg>
    <div><p>Ce navigateur ne peut pas lire l’enregistrement. <a href="../../examples/media/reunion.mp3" download>Le télécharger (MP3, 122 Ko)</a></p></div>
  </div>
</figure>
```

**En attente du réseau.** Le bouton de lecture tourne, comme tout [bouton](btn.md) en attente, mais il permet toujours de mettre en pause.

**Durée inconnue.** Pour un direct, ou un enregistrement dont le fichier ne dit pas la durée, seul le temps passé s'affiche, sans curseur.

**Lecture impossible.** `brume.js` remplace la barre par le message, qui propose le fichier.

## Contrat

| Élément, classe ou attribut | Rôle |
|---|---|
| `<figure class="player">` | Obligatoire. |
| `<figcaption>` | Obligatoire : le nom dans un `<strong>`, et si besoin une ligne dans un `<p>`. |
| `<audio controls preload="metadata" src="…">` | Obligatoire. `controls` sert sans script, `brume.js` le retire. |
| `player-bar`, `hidden` | Obligatoires. La barre ne s'affiche que si elle peut servir. |
| `data-player` | Sur un bouton à icône : `play`, obligatoire, avec `player-play`, ou `mute` avec `volume`. |
| `<input type="range" data-player="volume">` | Facultatif : le volume, de 0 à 100, juste après le bouton `mute`. Les attributs sont ceux de l'exemple. |
| `aria-label`, `data-label` | Sur ces boutons : l'action, puis celle qui la remplace une fois faite. L'[infobulle](tooltip.md) affiche la première. |
| `data-position` | Obligatoire, sur le curseur de lecture : la phrase lue à chaque déplacement. `{at}` et `{duration}` prennent leur valeur. |
| `player-time` | Obligatoire, vide : `brume.js` y écrit le temps passé et la durée. |
| `player-wave` | Facultatif. Autour du curseur, avec la forme du son dans un `<svg>`. |
| `<select class="input">` | Facultatif : la vitesse. Les valeurs sont celles de l'exemple. |
| `player-error` | Obligatoire, avec `hidden` : un [message](message.md) et le fichier à télécharger, avec son format et son poids. |
| `<details>` | La transcription, dans un [long texte](prose.md) en `prose-small`. |

## La forme du son

Le serveur la calcule une fois, à l'arrivée du fichier : 96 traits verticaux centrés, d'une hauteur de 4 à 100. L'abscisse est le rang du trait. Avec `ffmpeg` :

```python
import array, subprocess

def wave(path, bars=96):
    """Return the `d` attribute of the <path>."""
    command = ["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "8000", "-f", "s16le", "-"]
    samples = array.array("h", subprocess.run(command, capture_output=True, check=True).stdout)
    size = max(len(samples) // bars, 1)
    slices = [samples[i * size : (i + 1) * size] or [0] for i in range(bars)]
    levels = [(sum(s * s for s in part) / len(part)) ** 0.5 for part in slices]
    loudest = max(levels) or 1
    heights = [max(4, round(level / loudest * 100)) for level in levels]
    return "".join(f"M{i} {(100 - h) // 2}v{h}" for i, h in enumerate(heights))
```

## Règles

| Règle | | Vérification |
|---|---|---|
| **AUD-01** | Rien ne se lance tout seul. | relecture |
| **AUD-02** | Un seul enregistrement joue à la fois. | test |
| **AUD-03** | Un enregistrement qui contient de la parole a sa transcription. | relecture |
| **AUD-04** | Chaque icône dit son nom dans une [infobulle](tooltip.md), qui suit l'action. | test |
| **AUD-05** | La ligne et la forme du son ont la même hauteur : rien ne bouge quand la seconde arrive. | test |
| **AUD-06** | Le fichier à télécharger annonce son format et son poids (LIE-04). | relecture |
| **AUD-07** | À zéro, le son est coupé. Le bouton du son rend le volume d'avant le dernier geste. | test |

## Clavier et lecteurs d'écran

Sur le curseur de lecture, les flèches avancent ou reculent de cinq secondes, Début et Fin vont aux extrémités. Sur celui du volume, elles changent le niveau de 5 %. Tab passe de la lecture à son curseur, à la vitesse, au bouton du son, puis au volume.

Le bouton du son et le volume disparaissent quand la place manque : un téléphone a ses touches. Sur un iPhone, une page ne peut pas changer le volume, et `brume.js` cache son curseur.

## Sans JavaScript, avec htmx

Le lecteur du navigateur s'affiche. Inséré plus tard par htmx, le lecteur marche sans réglage.

Une politique de sécurité stricte doit autoriser `media-src 'self'`. Le serveur doit répondre aux demandes partielles (`Range`), sinon certains navigateurs ne peuvent pas avancer dans le fichier. nginx et Caddy le font ; un serveur de développement, pas toujours.
