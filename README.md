# Tiny Turntable

A photorealistic isometric 3D desktop vinyl turntable showcase powered by [`vinyl-deck`](https://github.com/madebyalexander/vinyl-deck) (MIT), paired with a tactile 7-inch Polaroid companion sleeve, real mechanical SFX, Light/Dark studio modes, and full-length track playback.

一个光追级 3D 迷你黑胶唱机桌面网页：融合了开源 [`vinyl-deck`](https://github.com/madebyalexander/vinyl-deck) 的 Blender 光追序列帧与真实机械采样音效，并搭配桌面 7 寸拍立得狗狗黑胶相卡、明暗影棚主题切换与本地 MP3 自动 ID3 封面解析。

## Features

- **Photorealistic Blender 3D Renders** — 211-frame ray-traced tonearm sprite grid (`assets/graphite/`) + real recorded CC0 mechanical lift/click SFX (`sfx/`).
- **Authentic Turntable Behaviour** — hover to pre-swing the tonearm over the platter, click to drop the vinyl and play, click again to lift the needle in place and coast to a stop, `Esc` to return the arm.
- **Tactile Tabletop Companion Sleeve** — archival cotton-paper Polaroid / 7-inch vinyl sleeve beside the deck with peeking circular vinyl disc and click-to-zoom preview.
- **Customizable Controls** — switch timer digit animations (`blur` / `roll` / `drop` / `flip`), click sounds (`classic` / `tap` / `key` / `off`), `Light` / `Dark` studio themes, or drop any local MP3 (ID3v2 title/artist/cover parsed automatically).
- **Also includes `tiny-turntable.js`** — our pure-code zero-image procedural Canvas 3D Web Component (`<tiny-turntable>`) for multi-finish (`gunmetal` / `silver` / `obsidian` / `walnut`) & colored-vinyl embedding.

## Local Preview

```bash
node server.mjs
```

Then open [http://127.0.0.1:4179](http://127.0.0.1:4179) in your browser.

## Credits & License

- Project code & tabletop layout: MIT
- `vinyl-deck.js` & `assets/graphite/`: [madebyalexander/vinyl-deck](https://github.com/madebyalexander/vinyl-deck) (MIT)
- `sfx/`: CC0 (see `sfx/LICENSE.txt`)
