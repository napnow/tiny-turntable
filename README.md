# Tiny Turntable

A photorealistic isometric 3D desktop vinyl turntable showcase, built on top of [**vinyl-deck**](https://github.com/madebyalexander/vinyl-deck) by **Sasha** ([@builtbysasha](https://x.com/builtbysasha) / [@madebyalexander](https://github.com/madebyalexander)), paired with a tactile 7-inch Polaroid companion sleeve, real mechanical SFX, Light/Dark studio modes, and full-length track playback.

一个光追级 3D 迷你黑胶唱机桌面网页。唱机核心组件、Blender 光追渲染图集与交互设计参考并基于 **Sasha**（X: [@builtbysasha](https://x.com/builtbysasha) · GitHub: [madebyalexander/vinyl-deck](https://github.com/madebyalexander/vinyl-deck)）的开源作品，在此基础上加入了桌面 7 寸拍立得相卡、明暗影棚主题切换、预设歌单与本地 MP3 自动 ID3 封面解析。

## Features

- **Photorealistic Blender 3D Renders** — 211-frame ray-traced tonearm sprite grid (`assets/graphite/`) + real recorded CC0 mechanical lift/click SFX (`sfx/`).
- **Authentic Turntable Behaviour** — hover to pre-swing the tonearm over the platter, click to drop the vinyl and play, click again to lift the needle in place and coast to a stop, `Esc` to return the arm.
- **Tactile Tabletop Companion Sleeve** — archival cotton-paper Polaroid / 7-inch vinyl sleeve beside the deck with peeking circular vinyl disc and click-to-zoom preview.
- **Customizable Controls** — switch timer digit animations (`blur` / `roll` / `drop` / `flip`), click sounds (`classic` / `tap` / `key` / `off`), `Light` / `Dark` studio themes, or drop any local MP3 (ID3v2 title/artist/cover parsed automatically).
- **Also includes `tiny-turntable.js`** — an experimental zero-image procedural Canvas 3D Web Component (`<tiny-turntable>`) supporting multi-finish (`gunmetal` / `silver` / `obsidian` / `walnut`) & colored-vinyl rendering.

## Local Preview

```bash
node server.mjs
```

Then open [http://127.0.0.1:4179](http://127.0.0.1:4179) in your browser.

## Credits & Attribution

- **Original Inspiration & Turntable Engine**: **Sasha** — X: [@builtbysasha](https://x.com/builtbysasha) · GitHub: [madebyalexander/vinyl-deck](https://github.com/madebyalexander/vinyl-deck) (`vinyl-deck.js` & `assets/graphite/`, MIT License)
- **Original X Post**: [x.com/builtbysasha/status/2129645008240128117](https://x.com/builtbysasha/status/2129645008240128117)
- **Mechanical Sound Effects (`sfx/`)**: CC0 (see `sfx/LICENSE.txt`)
- **Tabletop Companion Layout & Customizations**: MIT
