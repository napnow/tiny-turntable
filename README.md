# Tiny Turntable

A tiny, zero-dependency isometric 3D vinyl turntable Web Component (`<tiny-turntable>`) with realistic 3-stage tonearm physics, Web Audio needle-drop & vinyl crackle, and customizable finishes.

一个零依赖、高质感的等距 3D 迷你黑胶唱机 Web Component，内置三段式物理唱臂动画、黑胶落针音效与多材质主题定制。

## Features

- **Zero dependencies & Shadow DOM encapsulated** — drop a single ES module (`tiny-turntable.js`) into plain HTML, React, Vue, Astro, or any static site without CSS collisions.
- **High-DPI 3D Isometric Canvas Renderer** — smooth anodized aluminum plinth, cosine-smoothed anisotropic brushed metal platter, 180g vinyl with concentric grooves & static softbox reflections, rotating album art label, and sculpted 3D tonearm hardware.
- **3-Stage Gimballed Tonearm Physics** — cueing lever lifts the tonearm off the Y-cradle → 2nd-order spring-damper S-curve glide → hydraulic cue drop onto the groove with height-coupled cast shadow, progressive groove tracking, and subtle record micro-breathe.
- **Morphing Now Playing Pill** — smoothly transitions from `click to play` into an expanded player bar with album art, live elapsed timer, and an accessible `<progress>` ring with an orbiting indicator dot.
- **Built-in Web Audio Engine** — tactile needle-drop thump, needle-lift click, subtle vinyl crackle, and a warm lo-fi Rhodes chord synth fallback when no audio file is supplied.
- **Highly Customizable** — 4 chassis finishes (`gunmetal`, `silver`, `obsidian`, `walnut`), custom vinyl colors, stylus/cartridge colors, RPM speed, and local MP3/FLAC/cover uploads.

## Quick Start

```html
<script type="module" src="./tiny-turntable.js"></script>

<tiny-turntable
  title="用背脊唱情歌"
  artist="Gareth.T"
  cover="./assets/gareth-back.jpg"
  src="./assets/your-track.mp3"
  theme="gunmetal"
  size="440px"
  cartridge-color="#2678f5">
</tiny-turntable>
```

## Local Preview

```bash
node server.mjs
```

Then open [http://127.0.0.1:4179](http://127.0.0.1:4179) in your browser.

> **Note on audio assets**: Large/copyrighted audio files (`*.flac`, `*.mp3`) are excluded via `.gitignore`. Without local audio files in `assets/`, the player automatically falls back to the built-in Web Audio vinyl synth, or you can load any local MP3/FLAC file using the **Load MP3** button in the bottom dock.

## Attributes & JS API

| Attribute | Default | Description |
| :--- | :--- | :--- |
| `title` | `"Headlines"` | Track title displayed in the Now Playing pill |
| `artist` | `"Drake"` | Artist name displayed alongside elapsed time |
| `cover` | Built-in SVG | Square album cover URL (used on both the vinyl label and pill) |
| `src` | `""` | Optional audio URL (MP3 / FLAC / M4A / WAV); falls back to built-in synth if omitted or unavailable |
| `theme` | `"gunmetal"` | Chassis finish: `gunmetal`, `silver`, `obsidian`, `walnut` |
| `size` | `"360px"` | CSS width of the turntable stage |
| `vinyl-color` | `"#0b0c10"` | Vinyl disc base color (hex/CSS color) |
| `cartridge-color` | `"#2678f5"` | Stylus cartridge accent color |
| `rpm` | `10.5` | Visual platter rotation speed in RPM |
| `crackle` | `"true"` | Set `"false"` to mute background vinyl dust/crackle |

### Methods & Events

```js
const player = document.querySelector('tiny-turntable');
player.play();
player.pause();
player.toggle();
player.setTrack({ title: 'Track', artist: 'Artist', cover: './cover.jpg', src: './song.mp3' });

player.addEventListener('turntable-play', () => {});
player.addEventListener('turntable-pause', () => {});
player.addEventListener('turntable-ended', () => {});
```

## License

MIT
