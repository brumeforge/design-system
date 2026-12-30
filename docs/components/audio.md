# Audio

Listen to a recording without leaving the page.

<!-- Also called: player sound recording podcast voice message mp3 waveform -->

- **Use it** for a meeting, a voice message, an excerpt.
- **Use something else** if the recording is mostly there to be kept: a [link](link.md#file-to-download).

## Example

The shape of the sound shows the silences, and a click jumps to any place in it. The settings are below, then the transcript, which unfolds.

```html demo
<figure class="player">
  <figcaption>
    <strong>Monday meeting</strong>
    <p>December 28, 2026, with Camille and Sacha</p>
  </figcaption>
  <audio controls preload="metadata" src="../../examples/media/reunion.mp3"></audio>
  <div class="player-bar" role="group" aria-label="Playback controls" hidden>
    <button class="btn btn-icon" type="button" data-player="play" data-label="Pause" aria-label="Play"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#player-play"/></svg></button>
    <div class="player-wave">
      <svg viewBox="-0.5 0 96 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 10v80M1 6v88M2 34v32M3 41v17M4 7v85M5 4v92M6 21v58M7 2v95M8 24v51M9 25v50M10 23v54M11 48v4M12 48v4M13 48v4M14 18v63M15 7v85M16 3v94M17 11v78M18 8v83M19 29v42M20 19v62M21 24v52M22 15v69M23 13v73M24 28v43M25 16v67M26 29v42M27 48v4M28 48v4M29 48v4M30 8v84M31 10v79M32 15v70M33 12v76M34 13v73M35 12v75M36 18v63M37 15v70M38 27v46M39 9v82M40 4v91M41 12v75M42 7v85M43 48v4M44 48v4M45 48v4M46 18v64M47 16v67M48 11v77M49 42v15M50 18v63M51 9v81M52 13v74M53 48v4M54 27v46M55 16v67M56 13v74M57 18v63M58 0v100M59 42v16M60 48v4M61 48v4M62 32v36M63 17v66M64 11v78M65 22v55M66 14v72M67 6v88M68 12v76M69 32v35M70 19v62M71 10v79M72 9v81M73 23v54M74 22v55M75 16v68M76 22v55M77 48v4M78 48v4M79 48v4M80 22v56M81 16v67M82 12v75M83 21v57M84 10v80M85 2v95M86 23v54M87 44v12M88 19v62M89 25v49M90 10v79M91 23v53M92 19v61M93 48v4M94 48v4M95 48v4"/></svg>
      <input type="range" step="any" value="0" aria-label="Position" data-position="{at} of {duration}">
    </div>
    <span class="player-time"></span>
    <div class="player-options">
      <select class="input" aria-label="Speed">
        <option value="0.75">0.75×</option>
        <option value="1" selected>1×</option>
        <option value="1.25">1.25×</option>
        <option value="1.5">1.5×</option>
        <option value="2">2×</option>
      </select>
      <button class="btn btn-quiet btn-icon" type="button" data-player="mute" data-label="Unmute" aria-label="Mute"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#volume"/></svg></button>
      <input type="range" min="0" max="100" step="5" value="100" aria-label="Volume" data-player="volume">
    </div>
  </div>
  <div class="message message-danger player-error" hidden>
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#alert-circle"/></svg>
    <div><p>This browser cannot play the recording. <a href="../../examples/media/reunion.mp3" download>Download it (MP3, 122 KB)</a></p></div>
  </div>
  <details>
    <summary><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-right"/></svg>Transcript</summary>
    <div class="prose prose-small">
      <p>Hello everyone. Let’s start with last night’s backup. It stopped at 3:12, because the remote disk was full. Camille freed forty gigabytes this morning, and started it again at nine.</p>
      <p>Second point: the summer photos. Everyone can see them now. The names of the folders are still to be checked. Sacha will do it by Friday.</p>
      <p>We meet again on Monday, at the same time. Thank you, and have a good day.</p>
    </div>
  </details>
</figure>
```

## Variants and states

**Without the shape of the sound.** A line of the same height takes its place: for a file that is not analyzed yet, or that the server cannot analyze. Only the slider changes in the HTML.

```html demo
<figure class="player">
  <figcaption>
    <strong>Board_2026-12-14_full-recording_track-1.mp3</strong>
    <p>Added yesterday by Anne-Sophie Vandenbroucke</p>
  </figcaption>
  <audio controls preload="metadata" src="../../examples/media/reunion.mp3"></audio>
  <div class="player-bar" role="group" aria-label="Playback controls" hidden>
    <button class="btn btn-icon" type="button" data-player="play" data-label="Pause" aria-label="Play"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#player-play"/></svg></button>
    <input type="range" step="any" value="0" aria-label="Position" data-position="{at} of {duration}">
    <span class="player-time"></span>
    <div class="player-options">
      <select class="input" aria-label="Speed">
        <option value="0.75">0.75×</option>
        <option value="1" selected>1×</option>
        <option value="1.25">1.25×</option>
        <option value="1.5">1.5×</option>
        <option value="2">2×</option>
      </select>
      <button class="btn btn-quiet btn-icon" type="button" data-player="mute" data-label="Unmute" aria-label="Mute"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#volume"/></svg></button>
      <input type="range" min="0" max="100" step="5" value="100" aria-label="Volume" data-player="volume">
    </div>
  </div>
  <div class="message message-danger player-error" hidden>
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#alert-circle"/></svg>
    <div><p>This browser cannot play the recording. <a href="../../examples/media/reunion.mp3" download>Download it (MP3, 122 KB)</a></p></div>
  </div>
</figure>
```

**The essentials.** The speed, the mute button and the volume are optional. For a short excerpt, the play button and the time are enough.

```html demo
<figure class="player">
  <figcaption>
    <strong>Excerpt of the Monday meeting</strong>
  </figcaption>
  <audio controls preload="metadata" src="../../examples/media/reunion.mp3"></audio>
  <div class="player-bar" role="group" aria-label="Playback controls" hidden>
    <button class="btn btn-icon" type="button" data-player="play" data-label="Pause" aria-label="Play"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#player-play"/></svg></button>
    <input type="range" step="any" value="0" aria-label="Position" data-position="{at} of {duration}">
    <span class="player-time"></span>
  </div>
  <div class="message message-danger player-error" hidden>
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#alert-circle"/></svg>
    <div><p>This browser cannot play the recording. <a href="../../examples/media/reunion.mp3" download>Download it (MP3, 122 KB)</a></p></div>
  </div>
</figure>
```

**Waiting for the network.** The play button spins, like any waiting [button](btn.md), but it can still pause. `brume.js` sets and removes `aria-busy`.

```html demo
<figure class="player">
  <figcaption>
    <strong>Voice message</strong>
  </figcaption>
  <!-- `aria-busy` and `preload="none"` are only here to keep this example waiting. -->
  <audio controls preload="none" src="../../examples/media/reunion.mp3"></audio>
  <div class="player-bar" role="group" aria-label="Playback controls" hidden>
    <button class="btn btn-icon" type="button" data-player="play" data-label="Pause" aria-label="Play" aria-busy="true"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#player-play"/></svg></button>
    <input type="range" step="any" value="0" aria-label="Position" data-position="{at} of {duration}">
    <span class="player-time"></span>
  </div>
  <div class="message message-danger player-error" hidden>
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#alert-circle"/></svg>
    <div><p>This browser cannot play the recording. <a href="../../examples/media/reunion.mp3" download>Download it (MP3, 122 KB)</a></p></div>
  </div>
</figure>
```

**Unknown length.** For a live sound, or a recording whose file does not give its length, only the time gone shows, without a slider.

**Cannot be played.** `brume.js` replaces the bar with the message, which offers the file.

```html demo
<figure class="player">
  <figcaption>
    <strong>Voice message</strong>
  </figcaption>
  <!-- This file is not a sound: it shows what happens when the browser cannot play one. -->
  <audio controls preload="metadata" src="../../examples/media/nuages.vtt"></audio>
  <div class="player-bar" role="group" aria-label="Playback controls" hidden>
    <button class="btn btn-icon" type="button" data-player="play" data-label="Pause" aria-label="Play"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#player-play"/></svg></button>
    <input type="range" step="any" value="0" aria-label="Position" data-position="{at} of {duration}">
    <span class="player-time"></span>
  </div>
  <div class="message message-danger player-error" hidden>
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#alert-circle"/></svg>
    <div><p>This browser cannot play the recording. <a href="../../examples/media/reunion.mp3" download>Download it (MP3, 122 KB)</a></p></div>
  </div>
</figure>
```

## Contract

| Element, class or attribute | Role |
|---|---|
| `<figure class="player">` | Required. |
| `<figcaption>` | Required: the name in a `<strong>` and, if needed, a line in a `<p>`. |
| `<audio controls preload="metadata" src="…">` | Required. `controls` serves without a script, `brume.js` removes it. |
| `player-bar`, `hidden` | Required. The bar only shows if it can work. |
| `data-player` | On an icon button: `play`, required, with `player-play`, or `mute` with `volume`. |
| `<input type="range" data-player="volume">` | Optional: the volume, from 0 to 100, right after the `mute` button. The attributes are those of the example. |
| `aria-label`, `data-label` | On these buttons: the action, then the one that replaces it once done. The [tooltip](tooltip.md) shows the first one. |
| `data-position` | Required, on the playback slider: the sentence read at each move. `{at}` and `{duration}` take their value. |
| `player-time` | Required, empty: `brume.js` writes the time gone and the length in it. |
| `player-wave` | Optional. Around the slider, with the shape of the sound in an `<svg>`. |
| `<select class="input">` | Optional: the speed. The values are those of the example. |
| `player-options` | Around the speed, the mute button and the volume. |
| `player-error` | Required, with `hidden`: a [message](message.md) and the file to download, with its format and its size. |
| `<details>` | The transcript, in a [long text](prose.md) with `prose-small`. |

## The shape of the sound

The server computes it once, when the file arrives: 96 vertical lines, centered, 4 to 100 high. The horizontal position is the rank of the line. With `ffmpeg`:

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

## Rules

| Rule | | Check |
|---|---|---|
| **AUD-01** | Nothing starts by itself. | review |
| **AUD-02** | Only one recording plays at a time. | test |
| **AUD-03** | A recording that holds speech has its transcript. | review |
| **AUD-04** | Each icon says its name in a [tooltip](tooltip.md), which follows the action. | test |
| **AUD-05** | The line and the shape of the sound have the same height: nothing moves when the second one arrives. | test |
| **AUD-06** | The file to download states its format and its size (LIE-04). | review |
| **AUD-07** | At zero, the sound is muted. The mute button gives back the volume from before the last gesture. | test |

## Keyboard and screen readers

On the playback slider, the arrows go forward or back by five seconds, Home and End go to both ends. On the volume slider, they change the level by 5%. Tab goes from the play button to its slider, to the speed, to the mute button, then to the volume.

The mute button and the volume go away when there is little room: a phone has its own keys. On an iPhone, a page cannot change the volume, and `brume.js` hides its slider.

## Without JavaScript, with htmx

The player of the browser shows. Inserted later by htmx, the player works with nothing to set.

A strict security policy must allow `media-src 'self'`. The server must answer partial requests (`Range`), otherwise some browsers cannot move forward in the file. nginx and Caddy do; a development server, not always.
