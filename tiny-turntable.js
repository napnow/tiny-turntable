/**
 * <tiny-turntable> — Studio-grade isometric 3D turntable Web Component.
 * True 3D-projected High-DPI Canvas 2D renderer + HTML/CSS morphing pill + Web Audio engine.
 * Zero dependencies. Shadow DOM encapsulated.
 */

const THEMES = {
  gunmetal: {
    deckTopLight: '#a9aeb4',
    deckTopMid: '#7d8288',
    deckTopDark: '#585c62',
    deckBevel: 'rgba(255,255,255,0.52)',
    wallLeft: '#0c0d10',
    wallLeftHi: '#1c1e23',
    wallRight: '#24272d',
    wallRightHi: '#3a3f48',
    platterDark: '#16181c',
    platterMid: '#4c5159',
    platterBright: '#a4aab3',
    led: '#68c3ff',
  },
  silver: {
    deckTopLight: '#f3f5f8',
    deckTopMid: '#d5dae0',
    deckTopDark: '#b2b8c1',
    deckBevel: 'rgba(255,255,255,0.92)',
    wallLeft: '#6a7078',
    wallLeftHi: '#858b94',
    wallRight: '#969da6',
    wallRightHi: '#bcc2cb',
    platterDark: '#262930',
    platterMid: '#686e78',
    platterBright: '#d4dae2',
    led: '#38bdf8',
  },
  obsidian: {
    deckTopLight: '#3f434b',
    deckTopMid: '#24272d',
    deckTopDark: '#14161a',
    deckBevel: 'rgba(255,255,255,0.2)',
    wallLeft: '#050608',
    wallLeftHi: '#101216',
    wallRight: '#15171c',
    wallRightHi: '#262a33',
    platterDark: '#0e1013',
    platterMid: '#31353d',
    platterBright: '#787f8a',
    led: '#f59e0b',
  },
  walnut: {
    deckTopLight: '#966541',
    deckTopMid: '#6d4528',
    deckTopDark: '#472a16',
    deckBevel: 'rgba(255,226,194,0.34)',
    wallLeft: '#1e0f06',
    wallLeftHi: '#341c0d',
    wallRight: '#3c2110',
    wallRightHi: '#5a361d',
    platterDark: '#151414',
    platterMid: '#484a4f',
    platterBright: '#9aa0a8',
    led: '#fbbf24',
  },
};

const DEFAULT_COVER = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
    <defs>
      <radialGradient id="g" cx="55%" cy="42%" r="68%">
        <stop offset="0%" stop-color="#f8cd82"/>
        <stop offset="36%" stop-color="#ae6d2c"/>
        <stop offset="72%" stop-color="#3a200f"/>
        <stop offset="100%" stop-color="#120a05"/>
      </radialGradient>
    </defs>
    <rect width="160" height="160" fill="url(#g)"/>
    <circle cx="82" cy="62" r="32" fill="#e2a354" opacity="0.22"/>
    <rect x="22" y="88" width="116" height="48" rx="5" fill="#170d06" opacity="0.58"/>
    <circle cx="58" cy="64" r="15" fill="#1b1008" opacity="0.74"/>
    <path d="M32 132 C38 94, 78 92, 86 132 Z" fill="#180e07" opacity="0.84"/>
    <rect x="106" y="44" width="8" height="62" rx="3" fill="#f7d38a" opacity="0.76"/>
    <ellipse cx="110" cy="40" rx="5.5" ry="9" fill="#fff2cc" opacity="0.9"/>
    <text x="20" y="144" fill="#ecd096" font-family="Georgia,serif" font-style="italic" font-size="14" opacity="0.86">Take Care</text>
  </svg>`
)}`;

const STYLES = /* css */ `
@property --tt-progress {
  syntax: '<number>';
  inherits: true;
  initial-value: 0;
}

:host {
  display: inline-block;
  position: relative;
  --tt-size: 360px;
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Segoe UI", Inter, Roboto, sans-serif;
  user-select: none;
  -webkit-user-select: none;
  touch-action: manipulation;
}

:host([hidden]) {
  display: none;
}

.root {
  position: relative;
  width: var(--tt-size);
  padding-top: calc(var(--tt-size) * 0.25);
  display: flex;
  flex-direction: column;
  align-items: center;
}

/* ---------- Floating Pill Tooltip / Smoothly Morphing Now Playing Bar ---------- */
.pill-anchor {
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%) translateY(10px) scale(0.92);
  opacity: 0;
  pointer-events: none;
  z-index: 20;
  transition:
    opacity 0.26s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.36s cubic-bezier(0.22, 1, 0.36, 1);
}

.root[data-hovered="true"] .pill-anchor,
.root[data-playing="true"] .pill-anchor,
.root:has(:focus-visible) .pill-anchor {
  opacity: 1;
  transform: translateX(-50%) translateY(0) scale(1);
  pointer-events: auto;
}

.pill {
  position: relative;
  background: linear-gradient(180deg, #141518 0%, #090a0c 100%);
  color: #f8f9fa;
  border-radius: 22px;
  border: 1px solid rgba(255, 255, 255, 0.07);
  box-shadow:
    0 18px 40px rgba(0, 0, 0, 0.24),
    0 4px 12px rgba(0, 0, 0, 0.14),
    inset 0 1px 0 rgba(255, 255, 255, 0.11);
  width: 162px;
  height: 58px;
  transition:
    width 0.44s cubic-bezier(0.22, 1, 0.36, 1),
    height 0.44s cubic-bezier(0.22, 1, 0.36, 1),
    border-radius 0.44s cubic-bezier(0.22, 1, 0.36, 1);
  white-space: nowrap;
}

.pill-body {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: inherit;
  overflow: hidden;
}

.pill::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: -6.5px;
  width: 13px;
  height: 13px;
  background: #0a0b0d;
  transform: translateX(-50%) rotate(45deg);
  border-radius: 2px;
  z-index: -1;
}

.pill-idle {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 500;
  letter-spacing: -0.02em;
  color: #f4f5f7;
  opacity: 1;
  transform: scale(1);
  transition: opacity 0.18s ease, transform 0.24s ease;
  pointer-events: none;
}

.pill-active {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 0 12px 0 11px;
  box-sizing: border-box;
  opacity: 0;
  transform: scale(0.95);
  pointer-events: none;
  transition: opacity 0.26s ease 0.06s, transform 0.36s cubic-bezier(0.22, 1, 0.36, 1) 0.05s;
}

.root[data-engaged="true"] .pill {
  width: 288px;
  height: 70px;
  border-radius: 23px;
}

.root[data-engaged="true"] .pill-idle {
  opacity: 0;
  transform: scale(0.92);
}

.root[data-engaged="true"] .pill-active {
  opacity: 1;
  transform: scale(1);
  pointer-events: auto;
}

.pill-cover {
  width: 48px;
  height: 48px;
  border-radius: 11px;
  object-fit: cover;
  flex-shrink: 0;
  background: #222;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.45);
}

.pill-meta {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
  margin-right: 2px;
}

.pill-title {
  font-size: 16.5px;
  font-weight: 600;
  letter-spacing: -0.005em;
  line-height: 1.22;
  color: #ffffff;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pill-sub {
  font-size: 14.5px;
  font-weight: 450;
  color: #9ca3af;
  line-height: 1.25;
  margin-top: 2px;
  font-variant-numeric: tabular-nums;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ---------- Progress Ring + Orbiting Dot + Play/Pause Button ---------- */
.ctrl-wrap {
  position: relative;
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

progress.ring {
  --ring-size: 44px;
  --ring-thick: 2.3px;
  --track-color: rgba(255, 255, 255, 0.16);
  --fill-color: rgba(255, 255, 255, 0.9);
  appearance: none;
  -webkit-appearance: none;
  width: var(--ring-size);
  height: var(--ring-size);
  border-radius: 50%;
  background: conic-gradient(
    var(--fill-color) calc(var(--tt-progress) * 1%),
    var(--track-color) 0
  );
  background-clip: border-area;
  border: var(--ring-thick) solid transparent;
  background-origin: border-box;
  pointer-events: none;
  transition: --tt-progress 0s linear;
}

@media (prefers-reduced-motion: no-preference) {
  progress.ring {
    transition-duration: 0.25s;
  }
}

@supports not (background-clip: border-area) {
  progress.ring {
    border: 0;
    mask-image: radial-gradient(
      transparent calc(50% - var(--ring-thick)),
      #000 calc(50% - var(--ring-thick) + 0.6px)
    );
    -webkit-mask-image: radial-gradient(
      transparent calc(50% - var(--ring-thick)),
      #000 calc(50% - var(--ring-thick) + 0.6px)
    );
  }
}

@media (forced-colors: active) {
  progress.ring {
    forced-color-adjust: none;
    --fill-color: CanvasText;
    --track-color: Canvas;
  }
}

progress.ring::-webkit-progress-bar,
progress.ring::-webkit-progress-value { display: none; background: none; }
progress.ring::-moz-progress-bar { display: none; background: none; }

.ring-orbit {
  position: absolute;
  inset: 0;
  pointer-events: none;
  transform: rotate(calc(var(--tt-progress) * 3.6deg));
  transition: transform 0.25s linear;
}

.ring-dot {
  position: absolute;
  top: -1px;
  left: 50%;
  width: 4.5px;
  height: 4.5px;
  margin-left: -2.25px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 0 6px rgba(255, 255, 255, 0.9);
  opacity: 0;
  transition: opacity 0.22s ease;
}

.root[data-engaged="true"] .ring-dot { opacity: 1; }

.ctrl-btn {
  position: absolute;
  inset: 3px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: #ffffff;
  display: grid;
  place-items: center;
  cursor: pointer;
  padding: 0;
  transition: background 0.16s ease, transform 0.14s ease;
}

.ctrl-btn:hover { background: rgba(255, 255, 255, 0.12); }
.ctrl-btn:active { transform: scale(0.91); }
.ctrl-btn:focus-visible { outline: 2px solid #60a5fa; outline-offset: 2px; }

.icon-pause, .icon-play { width: 14px; height: 14px; fill: currentColor; }
.root[data-playing="true"] .icon-play { display: none; }
.root[data-playing="false"] .icon-pause { display: none; }

/* ---------- High-DPI 3D Canvas Stage ---------- */
.deck-trigger {
  position: relative;
  width: var(--tt-size);
  height: calc(var(--tt-size) * 0.74);
  border: 0;
  background: transparent;
  padding: 0;
  cursor: pointer;
  outline: none;
  display: block;
}

.deck-trigger:focus-visible {
  outline: 2px solid #3b82f6;
  outline-offset: 6px;
  border-radius: 20px;
}

canvas.stage {
  width: 100%;
  height: 100%;
  display: block;
  transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}

.deck-trigger:active canvas.stage {
  transform: translateY(1.5px) scale(0.992);
}

@media (prefers-reduced-motion: reduce) {
  .pill-anchor, .pill, .pill-idle, .pill-active, .ring-orbit, canvas.stage {
    transition-duration: 0.01ms !important;
  }
}
`;

/* ===================== True 3D Isometric Studio Renderer ===================== */
// Logical canvas space: 600 x 444 (rendered at DPR * 2x crispness)
const W = 600;
const H = 444;
const CX = 300;
const CY = 216;

// Isometric projection basis (matches Sasha's ~30° camera elevation, slight perspective feel)
const COS = 0.866;
const SIN = 0.5;
const iso = (x, y, z = 0) => [
  CX + (x - y) * COS,
  CY + (x + y) * SIN - z,
];

function parseHex(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function lerpColor(c1, c2, t, boost = 0) {
  const a = parseHex(c1);
  const b = parseHex(c2);
  const k = Math.max(0, Math.min(1, t));
  const r = Math.min(255, Math.round(a[0] + (b[0] - a[0]) * k + boost));
  const g = Math.min(255, Math.round(a[1] + (b[1] - a[1]) * k + boost));
  const bl = Math.min(255, Math.round(a[2] + (b[2] - a[2]) * k + boost));
  return `rgb(${r},${g},${bl})`;
}

function addSmoothAnisotropicStops(cg, darkHex, midHex, brightHex) {
  // Smooth cosine-bell metallic reflection: bright at 10 o'clock & 4 o'clock, deep black at 1 & 7 o'clock
  const samples = 24;
  for (let i = 0; i <= samples; i++) {
    const u = i / samples;
    const wave = 0.5 + 0.5 * Math.cos(u * Math.PI * 4); // 2 bright lobes, 2 dark lobes
    const shaped = Math.pow(wave, 1.25);
    const col = shaped < 0.5
      ? lerpColor(darkHex, midHex, shaped * 2)
      : lerpColor(midHex, brightHex, (shaped - 0.5) * 2);
    cg.addColorStop(u, col);
  }
}

function roundedRectPoints(hw, hd, r, segs = 28) {
  const pts = [];
  const corners = [
    [hw - r, hd - r, 0, Math.PI / 2],
    [-hw + r, hd - r, Math.PI / 2, Math.PI],
    [-hw + r, -hd + r, Math.PI, Math.PI * 1.5],
    [hw - r, -hd + r, Math.PI * 1.5, Math.PI * 2],
  ];
  for (const [cx, cy, a0, a1] of corners) {
    for (let i = 0; i <= segs; i++) {
      const a = a0 + ((a1 - a0) * i) / segs;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  }
  return pts;
}

function traceIsoPoly(ctx, pts, z) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => {
    const [sx, sy] = iso(x, y, z);
    i === 0 ? ctx.moveTo(sx, sy) : ctx.lineTo(sx, sy);
  });
  ctx.closePath();
}

function drawCylinder(ctx, cx, cy, z0, h, r, {
  sideLeft, sideMid, sideRight, topGrad, topRim, rimWidth = 0.9, shadowAlpha = 0.35, shadowBlur = 6, shadowOffset = [-3, 4.5],
}) {
  const [bx, by] = iso(cx, cy, z0);
  const [tx, ty] = iso(cx, cy, z0 + h);
  const rx = r * Math.SQRT2 * COS;
  const ry = r * Math.SQRT2 * SIN;

  if (shadowAlpha > 0) {
    ctx.save();
    ctx.filter = `blur(${shadowBlur}px)`;
    ctx.fillStyle = `rgba(0,0,0,${shadowAlpha})`;
    ctx.beginPath();
    ctx.ellipse(bx + shadowOffset[0], by + shadowOffset[1], rx * 1.03, ry * 1.03, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const wg = ctx.createLinearGradient(bx - rx, by, bx + rx, by);
  wg.addColorStop(0, sideLeft);
  wg.addColorStop(0.38, sideMid);
  wg.addColorStop(0.74, sideRight);
  wg.addColorStop(0.89, sideMid);
  wg.addColorStop(1, sideLeft);

  ctx.beginPath();
  ctx.ellipse(bx, by, rx, ry, 0, 0, Math.PI);
  ctx.lineTo(tx - rx, ty);
  ctx.ellipse(tx, ty, rx, ry, 0, Math.PI, 0, true);
  ctx.closePath();
  ctx.fillStyle = wg;
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(tx, ty, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = typeof topGrad === 'function' ? topGrad(tx, ty, rx, ry) : topGrad;
  ctx.fill();

  if (topRim) {
    ctx.strokeStyle = topRim;
    ctx.lineWidth = rimWidth;
    ctx.stroke();
  }

  return { bx, by, tx, ty, rx, ry };
}

function drawVerticalChromePin(ctx, cx, cy, z0, h, r, footR) {
  const [bx, by] = iso(cx, cy, z0);
  const [tx, ty] = iso(cx, cy, z0 + h);

  // Crisp directional pin shadow on deck
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.filter = 'blur(2.2px)';
  ctx.beginPath();
  ctx.ellipse(bx - h * 0.24, by + h * 0.14, Math.max(2.5, footR * 1.25), Math.max(1.5, footR * 0.65), -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Delicate machined dark-chrome base collar (no thick cartoon outline)
  if (footR > 0) {
    drawCylinder(ctx, cx, cy, z0, 2.4, footR, {
      sideLeft: '#0e1013',
      sideMid: '#525862',
      sideRight: '#cfd6e0',
      topGrad: (x, y, rx) => {
        const g = ctx.createLinearGradient(x - rx, y, x + rx, y);
        g.addColorStop(0, '#2c3038');
        g.addColorStop(0.42, '#e2e8f0');
        g.addColorStop(1, '#181a1f');
        return g;
      },
      topRim: 'rgba(255,255,255,0.22)',
      rimWidth: 0.7,
      shadowAlpha: 0,
    });
  }

  // Slender high-contrast chrome vertical shaft
  const g = ctx.createLinearGradient(bx - r, by, bx + r, by);
  g.addColorStop(0, '#181b20');
  g.addColorStop(0.34, '#ffffff');
  g.addColorStop(0.66, '#6c737f');
  g.addColorStop(1, '#101216');
  ctx.fillStyle = g;
  ctx.fillRect(tx - r, ty, r * 2, by - ty);

  ctx.beginPath();
  ctx.ellipse(tx, ty, r, r * 0.55, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#e5eaf0';
  ctx.fill();
  return { bx, by, tx, ty };
}

class TurntableRenderer {
  #ctx;
  #plinthPts = roundedRectPoints(124, 152, 24, 28);
  #coverImg = null;
  #coverReady = false;
  #coverUrl = '';

  constructor(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    this.#ctx = canvas.getContext('2d');
    this.#ctx.scale(dpr, dpr);
  }

  setCover(url) {
    if (url === this.#coverUrl) return;
    this.#coverUrl = url;
    this.#coverReady = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (this.#coverUrl === url) {
        this.#coverImg = img;
        this.#coverReady = true;
      }
    };
    img.src = url;
  }

  render(state) {
    const ctx = this.#ctx;
    const t = THEMES[state.theme] || THEMES.gunmetal;
    ctx.clearRect(0, 0, W, H);

    const liftZ = state.hoverEase * 3.0;
    const deckZ = 34 + liftZ;

    // 1. Tight, photographic studio floor shadow
    this.#drawFloorShadows(ctx, liftZ);

    // 2. Seamlessly shaded 3D anodized plinth with soft filleted top bevel
    this.#drawPlinth(ctx, t, liftZ, deckZ);

    // 3. Precision machined rotary knob, tactile push-buttons & pinpoint blue LED
    this.#drawKnobs(ctx, t, deckZ, state.playing);

    // 4. Machined aluminum platter with video-aligned anisotropic reflection
    const platterCX = -20;
    const platterCY = -16;
    const platterR = 96;
    const platterH = 13.5;
    this.#drawPlatter(ctx, t, platterCX, platterCY, deckZ, platterH, platterR, state.vinylEase);

    // 5. Glossy 180g vinyl record (flush over platter so no double-rim artifact)
    if (state.vinylEase > 0.005) {
      this.#drawVinyl(
        ctx,
        platterCX,
        platterCY,
        deckZ + platterH + (1 - state.vinylEase) * 16,
        platterR,
        state
      );
    }

    // 6. Delicate center chrome spindle (no oversized washer on top of album label!)
    this.#drawCenterSpindle(ctx, platterCX, platterCY, deckZ + platterH, state.vinylEase);

    // 7. Delicate jewel-like chrome Y-cradle & animated cueing lever
    this.#drawArmSupports(ctx, deckZ, state.cueLift || 0);

    // 8. Complete 3D tonearm: anisotropic black-chrome gimbal, yoke, connected rear shaft + counterweight, trapezoidal headshell & faceted blue cartridge
    this.#drawTonearm(ctx, deckZ, platterH, state);
  }

  #drawFloorShadows(ctx, liftZ) {
    // Soft directional studio shadow tightly hugging front-bottom overhang
    ctx.save();
    ctx.filter = 'blur(13px)';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
    traceIsoPoly(ctx, this.#plinthPts, -5 - liftZ * 0.35);
    ctx.fill();
    ctx.restore();

    // Tight dark contact occlusion directly under the plinth base
    ctx.save();
    ctx.filter = 'blur(3px)';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    traceIsoPoly(ctx, this.#plinthPts, -0.8);
    ctx.fill();
    ctx.restore();
  }

  #drawPlinth(ctx, t, z0, z1) {
    const pts = this.#plinthPts;
    const n = pts.length;

    // Find leftmost and rightmost projected vertices to form ONE unified, 100% seamless 3D extruded wall path
    let minX = Infinity, maxX = -Infinity, minIdx = 0, maxIdx = 0;
    const proj0 = pts.map(([x, y], idx) => {
      const p = iso(x, y, z0);
      if (p[0] < minX) { minX = p[0]; minIdx = idx; }
      if (p[0] > maxX) { maxX = p[0]; maxIdx = idx; }
      return p;
    });
    const proj1 = pts.map(([x, y]) => iso(x, y, z1));

    // Walk front-facing perimeter from rightmost vertex -> front corner -> leftmost vertex
    ctx.beginPath();
    let idx = maxIdx;
    ctx.moveTo(proj1[idx][0], proj1[idx][1]);
    const frontChain = [idx];
    while (idx !== minIdx) {
      idx = (idx + 1) % n;
      frontChain.push(idx);
      ctx.lineTo(proj1[idx][0], proj1[idx][1]);
    }
    for (let k = frontChain.length - 1; k >= 0; k--) {
      const j = frontChain[k];
      ctx.lineTo(proj0[j][0], proj0[j][1]);
    }
    ctx.closePath();

    // Single continuous horizontal studio gradient across left wall -> curved front corner -> right wall (ZERO quad hairlines!)
    const frontCornerX = iso(124 - 12, 152 - 12, z0)[0];
    const cPos = Math.max(0.15, Math.min(0.85, (frontCornerX - minX) / (maxX - minX)));
    const wg = ctx.createLinearGradient(minX, 0, maxX, 0);
    wg.addColorStop(0, t.wallLeft);
    wg.addColorStop(Math.max(0.02, cPos - 0.11), t.wallLeftHi);
    wg.addColorStop(cPos, lerpColor(t.wallLeftHi, t.wallRightHi, 0.72, 18));
    wg.addColorStop(Math.min(0.98, cPos + 0.1), t.wallRightHi);
    wg.addColorStop(0.88, t.wallRight);
    wg.addColorStop(1, lerpColor(t.wallRight, t.wallLeft, 0.45));
    ctx.fillStyle = wg;
    ctx.fill();

    // Subtle vertical top-to-bottom falloff on the extruded side wall
    ctx.save();
    ctx.clip();
    const vg = ctx.createLinearGradient(0, CY + 40, 0, CY + 205);
    vg.addColorStop(0, 'rgba(255,255,255,0.06)');
    vg.addColorStop(0.45, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.32)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    // Top brushed-aluminum deck surface with soft metallic tonal variation
    const [topL, topT] = iso(-124, -152, z1);
    const [botR, botB] = iso(124, 152, z1);
    const dg = ctx.createLinearGradient(topL - 40, topT, botR + 20, botB);
    dg.addColorStop(0, t.deckTopLight);
    dg.addColorStop(0.32, t.deckTopMid);
    dg.addColorStop(0.68, t.deckTopDark);
    dg.addColorStop(1, t.deckTopLight);

    traceIsoPoly(ctx, pts, z1);
    ctx.fillStyle = dg;
    ctx.fill();

    // Realistic brushed-aluminum sheen + subtle ambient dark reflections on the deck
    ctx.save();
    ctx.clip();

    // Soft bright metallic highlight on front corner & left shoulder (matches Sasha's f1.jpg)
    const frontX = CX;
    const frontY = CY + 135;
    const cornerGlow = ctx.createRadialGradient(frontX - 10, frontY - 25, 8, frontX - 10, frontY - 25, 190);
    cornerGlow.addColorStop(0, 'rgba(255,255,255,0.24)');
    cornerGlow.addColorStop(0.55, 'rgba(255,255,255,0.05)');
    cornerGlow.addColorStop(1, 'rgba(0,0,0,0.06)');
    ctx.fillStyle = cornerGlow;
    ctx.fillRect(0, 0, W, H);

    // Fine directional brushed-metal micro-lines along the deck length
    ctx.strokeStyle = 'rgba(255,255,255,0.018)';
    ctx.lineWidth = 1;
    for (let d = -240; d <= 240; d += 3.5) {
      const [lx0, ly0] = iso(-130, d, z1);
      const [lx1, ly1] = iso(130, d, z1);
      ctx.beginPath();
      ctx.moveTo(lx0, ly0);
      ctx.lineTo(lx1, ly1);
      ctx.stroke();
    }

    // Soft filleted inner bevel glow along front-facing edges
    traceIsoPoly(ctx, pts, z1);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 3.2;
    ctx.stroke();
    ctx.restore();

    // Directional chamfer specular rim (bright on front/left/right bevel, subtle at back — never a cartoon outline)
    const rimGrad = ctx.createLinearGradient(CX, CY - 150, CX, CY + 150);
    rimGrad.addColorStop(0, 'rgba(255,255,255,0.12)');
    rimGrad.addColorStop(0.45, t.deckBevel);
    rimGrad.addColorStop(1, 'rgba(255,255,255,0.62)');
    traceIsoPoly(ctx, pts, z1);
    ctx.strokeStyle = rimGrad;
    ctx.lineWidth = 1.05;
    ctx.stroke();
  }

  #drawKnobs(ctx, t, deckZ, playing) {
    // 1. Large low-profile machined rotary dial with radial anisotropic top (no white cookie-cutter ring!)
    const kMain = { x: -94, y: 86, r: 9.0, h: 4.4 };
    drawCylinder(ctx, kMain.x, kMain.y, deckZ, kMain.h, kMain.r, {
      sideLeft: '#08090b',
      sideMid: '#262930',
      sideRight: '#7c838e',
      topGrad: (tx, ty) => {
        if (ctx.createConicGradient) {
          const cg = ctx.createConicGradient(2.35, tx, ty);
          addSmoothAnisotropicStops(cg, '#1e2025', '#686e77', '#d8dde5');
          return cg;
        }
        return '#7c828c';
      },
      topRim: 'rgba(255,255,255,0.24)',
      rimWidth: 0.75,
      shadowAlpha: 0.48,
      shadowBlur: 3.5,
      shadowOffset: [-2, 3],
    });

    // 2. Pinpoint ice-blue indicator LED tucked neatly near the rotary dial (matches Sasha's tiny crisp dot)
    const [lx, ly] = iso(-78, 92, deckZ + 0.3);
    ctx.save();
    ctx.beginPath();
    ctx.arc(lx, ly, playing ? 3.6 : 2.4, 0, Math.PI * 2);
    ctx.fillStyle = t.led;
    ctx.globalAlpha = playing ? 0.38 : 0.2;
    ctx.filter = 'blur(2px)';
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(lx, ly, 1.35, 0, Math.PI * 2);
    ctx.fillStyle = playing ? '#dff4ff' : t.led;
    ctx.fill();

    // 3. Two smaller dark-anodized tactile push-buttons seated in dark recessed bezels
    for (const kb of [
      { x: -68, y: 103, r: 5.0, h: 3.0 },
      { x: -50, y: 115, r: 5.0, h: 3.0 },
    ]) {
      // Dark recessed bezel ring on deck
      const [bx, by] = iso(kb.x, kb.y, deckZ + 0.1);
      ctx.beginPath();
      ctx.ellipse(bx, by, kb.r * 1.32, kb.r * 0.76, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fill();

      drawCylinder(ctx, kb.x, kb.y, deckZ, kb.h, kb.r, {
        sideLeft: '#07080a',
        sideMid: '#1f2228',
        sideRight: '#5a606a',
        topGrad: (tx, ty, rx) => {
          const g = ctx.createRadialGradient(tx - rx * 0.28, ty - rx * 0.18, 0.5, tx, ty, rx * 1.1);
          g.addColorStop(0, '#9aa1ac');
          g.addColorStop(0.55, '#353941');
          g.addColorStop(1, '#16181d');
          return g;
        },
        topRim: 'rgba(255,255,255,0.18)',
        rimWidth: 0.65,
        shadowAlpha: 0.32,
        shadowBlur: 2.5,
        shadowOffset: [-1.5, 2.2],
      });
    }
  }

  #drawPlatter(ctx, t, cx, cy, deckZ, h, r, vinylEase = 0) {
    const [bx, by] = iso(cx, cy, deckZ);
    const rx = r * Math.SQRT2 * COS;
    const ry = r * Math.SQRT2 * SIN;

    // Deep soft ambient shadow cast by platter onto brushed aluminum deck
    ctx.save();
    ctx.filter = 'blur(9px)';
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.beginPath();
    ctx.ellipse(bx - 5, by + 7.5, rx * 1.02, ry * 1.02, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Thick 3D matte-black cylindrical platter + silky cosine-smoothed anisotropic top
    // Phase 2.52 rad puts bright satin lobes at 10 o'clock & 4 o'clock, deep black at 1 & 7 o'clock (exact match to Sasha's f1.jpg!)
    const { tx, ty } = drawCylinder(ctx, cx, cy, deckZ, h, r, {
      sideLeft: '#060709',
      sideMid: '#15171c',
      sideRight: '#383d46',
      topGrad: (x, y) => {
        if (ctx.createConicGradient) {
          const cg = ctx.createConicGradient(2.52, x, y);
          addSmoothAnisotropicStops(cg, '#0f1114', t.platterMid, t.platterBright);
          return cg;
        }
        return t.platterMid;
      },
      topRim: vinylEase > 0.8 ? null : 'rgba(255,255,255,0.14)',
      rimWidth: 0.9,
      shadowAlpha: 0,
    });

    if (vinylEase < 0.98) {
      // Ultra-fine concentric lathe turnings on empty metal platter
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(tx, ty, rx, ry, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.strokeStyle = 'rgba(255,255,255,0.024)';
      ctx.lineWidth = 0.75;
      for (let f = 0.18; f < 0.98; f += 0.045) {
        ctx.beginPath();
        ctx.ellipse(tx, ty, rx * f, ry * f, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // Signature bright machined-silver chamfer highlight along lower-right platter rim
      ctx.save();
      ctx.globalAlpha = 1 - vinylEase * 0.7;
      ctx.beginPath();
      ctx.ellipse(tx, ty, rx - 0.6, ry - 0.6, 0, -0.22, 0.98);
      const rimG = ctx.createLinearGradient(tx + rx * 0.35, ty - ry * 0.35, tx + rx, ty + ry * 0.85);
      rimG.addColorStop(0, 'rgba(255,255,255,0)');
      rimG.addColorStop(0.48, 'rgba(255,255,255,0.88)');
      rimG.addColorStop(1, 'rgba(255,255,255,0.06)');
      ctx.strokeStyle = rimG;
      ctx.lineWidth = 2.1;
      ctx.stroke();
      ctx.restore();
    }
  }

  #drawVinyl(ctx, cx, cy, z, r, state) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, state.vinylEase * 1.35);

    const [tx, ty] = iso(cx, cy, z);
    const rx = r * Math.SQRT2 * COS;
    const ry = r * Math.SQRT2 * SIN;
    const baseColor = state.vinylColor || '#090a0d';

    // 180g vinyl dark slab thickness
    ctx.beginPath();
    ctx.ellipse(tx, ty + 2.2, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#040507';
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(tx, ty, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = baseColor;
    ctx.fill();

    ctx.save();
    ctx.clip();

    // Dense micro-grooves + subtle glossy inter-track bands
    for (let f = 0.37; f <= 0.965; f += 0.016) {
      const isGap = Math.abs(f - 0.56) < 0.009 || Math.abs(f - 0.75) < 0.009;
      ctx.beginPath();
      ctx.ellipse(tx, ty, rx * f, ry * f, 0, 0, Math.PI * 2);
      ctx.strokeStyle = isGap ? 'rgba(0,0,0,0.55)' : 'rgba(255,255,255,0.068)';
      ctx.lineWidth = isGap ? 2.1 : 0.75;
      ctx.stroke();
    }

    // Studio softbox anisotropic sheen across vinyl grooves (fixed in light space, aligned to 10 & 4 o'clock!)
    if (ctx.createConicGradient) {
      const sg = ctx.createConicGradient(2.52, tx, ty);
      sg.addColorStop(0.0, 'rgba(255,255,255,0.22)');
      sg.addColorStop(0.09, 'rgba(255,255,255,0.03)');
      sg.addColorStop(0.25, 'rgba(255,255,255,0)');
      sg.addColorStop(0.41, 'rgba(255,255,255,0.04)');
      sg.addColorStop(0.5, 'rgba(255,255,255,0.24)');
      sg.addColorStop(0.59, 'rgba(255,255,255,0.03)');
      sg.addColorStop(0.75, 'rgba(255,255,255,0)');
      sg.addColorStop(0.91, 'rgba(255,255,255,0.04)');
      sg.addColorStop(1.0, 'rgba(255,255,255,0.22)');
      ctx.fillStyle = sg;
      ctx.fillRect(tx - rx, ty - ry, rx * 2, ry * 2);
    }

    // Rotating circular center album label projected into isometric ellipse
    const labelF = 0.345;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(tx, ty, rx * labelF, ry * labelF, 0, 0, Math.PI * 2);
    ctx.clip();

    ctx.translate(tx, ty);
    ctx.scale(1, SIN / COS);
    ctx.rotate(state.vinylAngle);
    const labelR = rx * labelF;
    if (this.#coverReady && this.#coverImg) {
      ctx.drawImage(this.#coverImg, -labelR, -labelR, labelR * 2, labelR * 2);
    } else {
      ctx.fillStyle = '#3b2614';
      ctx.fillRect(-labelR, -labelR, labelR * 2, labelR * 2);
    }
    ctx.restore();

    // Label outer seam + subtle paper-press inner ring
    ctx.beginPath();
    ctx.ellipse(tx, ty, rx * labelF, ry * labelF, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(0,0,0,0.58)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.restore();

    // Smooth glossy vinyl outer rim catchlight (especially bright along lower-right edge like Sasha's f6.jpg!)
    ctx.beginPath();
    ctx.ellipse(tx, ty, rx - 0.6, ry - 0.6, 0, -0.25, 1.05);
    const vRim = ctx.createLinearGradient(tx + rx * 0.3, ty - ry * 0.3, tx + rx, ty + ry * 0.85);
    vRim.addColorStop(0, 'rgba(255,255,255,0)');
    vRim.addColorStop(0.5, 'rgba(255,255,255,0.78)');
    vRim.addColorStop(1, 'rgba(255,255,255,0.08)');
    ctx.strokeStyle = vRim;
    ctx.lineWidth = 2.0;
    ctx.stroke();

    ctx.restore();
  }

  #drawCenterSpindle(ctx, cx, cy, surfaceZ, vinylEase) {
    const zBase = surfaceZ + (vinylEase > 0.5 ? 1.5 : 0);
    const [bx, by] = iso(cx, cy, zBase);
    const h = 9.5;
    const r = 1.65;
    const [tx, ty] = iso(cx, cy, zBase + h);

    // Tiny dark spindle hole / subtle collar (NO giant silver washer over the album art!)
    ctx.beginPath();
    ctx.ellipse(bx, by, 3.2, 1.85, 0, 0, Math.PI * 2);
    ctx.fillStyle = vinylEase > 0.5 ? 'rgba(10,10,12,0.82)' : 'rgba(20,22,26,0.75)';
    ctx.fill();

    // Crisp short directional shadow from spindle pin
    ctx.save();
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx - 5.5, by + 3.2);
    ctx.stroke();
    ctx.restore();

    // Delicate machined chrome spindle pin
    const g = ctx.createLinearGradient(bx - r, by, bx + r, by);
    g.addColorStop(0, '#14161a');
    g.addColorStop(0.35, '#ffffff');
    g.addColorStop(0.7, '#6b727e');
    g.addColorStop(1, '#0e1013');
    ctx.fillStyle = g;
    ctx.fillRect(tx - r, ty, r * 2, by - ty);

    ctx.beginPath();
    ctx.ellipse(tx, ty, r, r * 0.58, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#eef2f6';
    ctx.fill();
  }

  #drawArmSupports(ctx, deckZ, cueLift = 0) {
    // 1. Delicate chrome Y-cradle tonearm rest seated directly under the parked tonearm
    const restPin = drawVerticalChromePin(ctx, 82, 42, deckZ, 19.5, 1.75, 4.4);
    // Sculpted dark-and-chrome Y-fork cradle on top
    ctx.save();
    ctx.strokeStyle = '#20242b';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(restPin.tx - 5.2, restPin.ty - 3.8);
    ctx.quadraticCurveTo(restPin.tx, restPin.ty + 2.2, restPin.tx + 5.2, restPin.ty - 3.8);
    ctx.stroke();
    ctx.strokeStyle = '#dfe5ec';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.restore();

    // 2. Delicate chrome cueing lever post — lever handle tilts UP when lifting tonearm!
    const cueLiftH = 14.2 + cueLift * 2.4;
    const cuePin = drawVerticalChromePin(ctx, 96, -20, deckZ, cueLiftH, 1.65, 3.8);
    const leverDropY = 6.4 - cueLift * 4.2;
    ctx.save();
    ctx.strokeStyle = '#181b20';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cuePin.tx, cuePin.ty + 3.2);
    ctx.lineTo(cuePin.tx - 9.5, cuePin.ty + leverDropY);
    ctx.stroke();
    ctx.strokeStyle = '#e5ebf2';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.restore();
  }

  #drawTonearm(ctx, deckZ, platterH, state) {
    const gx = 82;
    const gy = -68;

    // 1. Wide polished black-chrome cylindrical gimbal base with radial anisotropic reflections (matches Sasha's f1/f6!)
    drawCylinder(ctx, gx, gy, deckZ, 9.5, 19.5, {
      sideLeft: '#040507',
      sideMid: '#181b21',
      sideRight: '#78808e',
      topGrad: (x, y) => {
        if (ctx.createConicGradient) {
          const cg = ctx.createConicGradient(2.45, x, y);
          addSmoothAnisotropicStops(cg, '#060709', '#23272f', '#aeb6c2');
          return cg;
        }
        return '#181a1f';
      },
      topRim: 'rgba(255,255,255,0.18)',
      rimWidth: 0.75,
      shadowAlpha: 0.5,
      shadowBlur: 7,
      shadowOffset: [-3.5, 5.5],
    });

    // Inner stepped black-chrome collar on gimbal base
    drawCylinder(ctx, gx, gy, deckZ + 9.5, 3.5, 11.5, {
      sideLeft: '#050608',
      sideMid: '#242830',
      sideRight: '#9aa2af',
      topGrad: '#14171c',
      topRim: 'rgba(255,255,255,0.22)',
      rimWidth: 0.65,
      shadowAlpha: 0,
    });

    // 2. Sculpted dark-anodized gimbal yoke / pivot tower rising to tonearm height
    drawCylinder(ctx, gx, gy, deckZ + 13, 15.5, 6.6, {
      sideLeft: '#07080a',
      sideMid: '#252932',
      sideRight: '#b8c0cc',
      topGrad: (x, y, rx) => {
        const g = ctx.createLinearGradient(x - rx, y, x + rx, y);
        g.addColorStop(0, '#232730');
        g.addColorStop(0.45, '#cfd6e0');
        g.addColorStop(1, '#101216');
        return g;
      },
      topRim: 'rgba(255,255,255,0.35)',
      rimWidth: 0.7,
      shadowAlpha: 0,
    });

    // True 3D gimballed tonearm kinematics:
    // Pivot stays anchored at fixed gimbal height; cueing mechanism pitches the headshell tip UP/DOWN
    // like a precision seesaw, and riding the spinning vinyl adds an organic micro-breathe!
    const onRecord = Math.max(0, Math.min(1, state.armEase)) * (1 - (state.cueLift || 0));
    const microSway = onRecord * state.spinRatio * Math.cos(state.vinylAngle) * 0.0026;
    const microPitch = onRecord * state.spinRatio * Math.sin(state.vinylAngle) * 0.48;

    const armAngle = state.armAngle + microSway;
    const pivotZ = deckZ + 25.5;
    const baseTipOffset = -0.8 - Math.min(1, Math.max(0, state.armEase)) * 2.6;
    const tipOffsetZ = baseTipOffset + (state.cueLift || 0) * 6.2 + microPitch;
    const tipZ = pivotZ + tipOffsetZ;
    const backZ = pivotZ - tipOffsetZ * 0.28;

    const dirX = -Math.sin(armAngle);
    const dirY = Math.cos(armAngle);

    const backShaftLen = 47;
    const armLen = 138;
    const headLen = 24;

    const pBack = [gx - dirX * backShaftLen, gy - dirY * backShaftLen];
    const pPivot = [gx, gy];
    const pTip = [gx + dirX * armLen, gy + dirY * armLen];

    const hAngle = armAngle + 0.28;
    const hDirX = -Math.sin(hAngle);
    const hDirY = Math.cos(hAngle);
    const hPerpX = -hDirY;
    const hPerpY = hDirX;
    const pHeadEnd = [pTip[0] + hDirX * headLen, pTip[1] + hDirY * headLen];

    // 3. Dynamic height-coupled shadow: spreads & softens when cue-lifted, converges tightly under blue stylus when dropped!
    const overVinyl = Math.min(1, Math.max(0, (state.armEase - 0.35) / 0.65)) * state.vinylEase;
    const surfaceZ = deckZ + overVinyl * (platterH + 1.5);
    const tipClearance = Math.max(1.2, tipZ - 5.2 - surfaceZ);
    const shOffX = -2.2 - tipClearance * 0.42;
    const shOffY = 2.8 + tipClearance * 0.55;
    const [sbx, sby] = iso(pBack[0] - 6.5, pBack[1] + 8.5, deckZ + 0.5);
    const [spvx, spvy] = iso(pPivot[0] - 6.5, pPivot[1] + 8.5, deckZ + 0.5);
    const [stx, sty] = iso(pHeadEnd[0] + shOffX, pHeadEnd[1] + shOffY, surfaceZ);
    ctx.save();
    ctx.filter = `blur(${(2.4 + tipClearance * 0.22).toFixed(1)}px)`;
    ctx.strokeStyle = `rgba(0,0,0,${(0.42 - Math.min(0.14, tipClearance * 0.008)).toFixed(2)})`;
    ctx.lineWidth = 5.8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(sbx, sby);
    ctx.lineTo(spvx, spvy);
    ctx.lineTo(stx, sty);
    ctx.stroke();
    ctx.restore();

    // 4. CONTINUOUS rear chrome counterweight shaft (pitches subtly opposite to front arm)
    const sPivot = iso(pPivot[0], pPivot[1], pivotZ);
    const sShaftEnd = iso(pBack[0], pBack[1], backZ);
    this.#draw3DRod(ctx, sPivot, sShaftEnd, 4.2, '#0e1014', '#f8fafc', '#454b56', false);

    // 5. Fat machined satin-black counterweight drum mounted ON the rear chrome shaft (with silver dial ring)
    const cwZ0 = pivotZ + (backZ - pivotZ) * (19 / backShaftLen);
    const cwZ1 = pivotZ + (backZ - pivotZ) * (42 / backShaftLen);
    const cwFront = iso(gx - dirX * 19, gy - dirY * 19, cwZ0);
    const cwBack = iso(gx - dirX * 42, gy - dirY * 42, cwZ1);
    this.#draw3DRod(ctx, cwFront, cwBack, 15.2, '#07080a', '#7c8492', '#171a20', true);
    const cwRing0 = iso(gx - dirX * 19.5, gy - dirY * 19.5, cwZ0);
    const cwRing1 = iso(gx - dirX * 22.2, gy - dirY * 22.2, pivotZ + (backZ - pivotZ) * (22.2 / backShaftLen));
    this.#draw3DRod(ctx, cwRing0, cwRing1, 15.4, '#2a2e36', '#e2e8f0', '#58606d', false);

    // 6. Sleek high-contrast black/chrome 3D tonearm tube extending forward from gimbal yoke
    const sTip = iso(pTip[0], pTip[1], tipZ);
    this.#draw3DRod(ctx, sPivot, sTip, 4.3, '#090b0e', '#ffffff', '#181b21', false);

    // 7. Dark machined gimbal saddle block clamping the arm pivot
    const yk0 = iso(gx - dirX * 7, gy - dirY * 7, pivotZ + 0.5 - tipOffsetZ * 0.04);
    const yk1 = iso(gx + dirX * 8, gy + dirY * 8, pivotZ + 0.5 + tipOffsetZ * 0.05);
    this.#draw3DRod(ctx, yk0, yk1, 9.6, '#08090c', '#6e7684', '#161920', true);

    // 8. Faceted 3D cobalt-blue cartridge block + sculpted trapezoidal headshell plate + finger-lift tab
    this.#drawHeadshellAndCartridge(ctx, pTip, pHeadEnd, hDirX, hDirY, hPerpX, hPerpY, tipZ, state.cartridgeColor || '#2678f5');
  }

  #drawHeadshellAndCartridge(ctx, p0, p1, dx, dy, px, py, zTop, cartColor) {
    // Cartridge 3D box hanging below headshell (from 22% to 92% of headshell length)
    const c0 = [p0[0] + dx * 5, p0[1] + dy * 5];
    const c1 = [p0[0] + dx * 21.5, p0[1] + dy * 21.5];
    const hw = 3.6;
    const zBot = zTop - 5.2;

    // Cartridge left-front & bottom-front 3D quads
    const bFL = iso(c1[0] - px * hw, c1[1] - py * hw, zBot);
    const bFR = iso(c1[0] + px * hw, c1[1] + py * hw, zBot);
    const bBL = iso(c0[0] - px * hw, c0[1] - py * hw, zBot);
    const tFL = iso(c1[0] - px * hw, c1[1] - py * hw, zTop - 0.8);
    const tFR = iso(c1[0] + px * hw, c1[1] + py * hw, zTop - 0.8);
    const tBL = iso(c0[0] - px * hw, c0[1] - py * hw, zTop - 0.8);

    // Side face of blue cartridge (bright cobalt)
    ctx.beginPath();
    ctx.moveTo(tBL[0], tBL[1]);
    ctx.lineTo(tFL[0], tFL[1]);
    ctx.lineTo(bFL[0], bFL[1]);
    ctx.lineTo(bBL[0], bBL[1]);
    ctx.closePath();
    ctx.fillStyle = cartColor;
    ctx.fill();

    // Front face of blue cartridge (deeper shaded cobalt)
    ctx.beginPath();
    ctx.moveTo(tFL[0], tFL[1]);
    ctx.lineTo(tFR[0], tFR[1]);
    ctx.lineTo(bFR[0], bFR[1]);
    ctx.lineTo(bFL[0], bFL[1]);
    ctx.closePath();
    ctx.fillStyle = lerpColor(cartColor, '#060b19', 0.38);
    ctx.fill();

    // Tiny chrome finger-lift cueing tab protruding from right side of headshell
    const fl0 = iso(p0[0] + dx * 13 + px * 4.0, p0[1] + dy * 13 + py * 4.0, zTop - 0.4);
    const fl1 = iso(p0[0] + dx * 15 + px * 9.2, p0[1] + dy * 15 + py * 9.2, zTop + 1.2);
    ctx.save();
    ctx.strokeStyle = '#cfd6e0';
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(fl0[0], fl0[1]);
    ctx.lineTo(fl1[0], fl1[1]);
    ctx.stroke();
    ctx.restore();

    // Trapezoidal sculpted metallic headshell top plate (tapers cleanly from arm joint to cartridge front)
    const wRear = 2.8;
    const wFront = 4.6;
    const hBL = iso(p0[0] - px * wRear, p0[1] - py * wRear, zTop + 0.5);
    const hBR = iso(p0[0] + px * wRear, p0[1] + py * wRear, zTop + 0.5);
    const hFL = iso(p1[0] - px * wFront, p1[1] - py * wFront, zTop - 0.8);
    const hFR = iso(p1[0] + px * wFront, p1[1] + py * wFront, zTop - 0.8);
    const hFLb = iso(p1[0] - px * wFront, p1[1] - py * wFront, zTop - 2.4);
    const hBLb = iso(p0[0] - px * wRear, p0[1] - py * wRear, zTop - 1.1);

    // Dark side skirt of headshell plate
    ctx.beginPath();
    ctx.moveTo(hBL[0], hBL[1]);
    ctx.lineTo(hFL[0], hFL[1]);
    ctx.lineTo(hFLb[0], hFLb[1]);
    ctx.lineTo(hBLb[0], hBLb[1]);
    ctx.closePath();
    ctx.fillStyle = '#121418';
    ctx.fill();

    // Brushed gunmetal/silver top face of headshell
    const hg = ctx.createLinearGradient(hBL[0], hBL[1], hFR[0], hFR[1]);
    hg.addColorStop(0, '#9aa2af');
    hg.addColorStop(0.5, '#525864');
    hg.addColorStop(1, '#262a32');
    ctx.beginPath();
    ctx.moveTo(hBL[0], hBL[1]);
    ctx.lineTo(hBR[0], hBR[1]);
    ctx.lineTo(hFR[0], hFR[1]);
    ctx.lineTo(hFL[0], hFL[1]);
    ctx.closePath();
    ctx.fillStyle = hg;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.38)';
    ctx.lineWidth = 0.7;
    ctx.stroke();
  }

  #draw3DRod(ctx, p0, p1, thickness, dark, hi, mid, capEnd) {
    const dx = p1[0] - p0[0];
    const dy = p1[1] - p0[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = (-dy / len) * (thickness * 0.5);
    const ny = (dx / len) * (thickness * 0.5);
    const mx = (p0[0] + p1[0]) * 0.5;
    const my = (p0[1] + p1[1]) * 0.5;

    const g = ctx.createLinearGradient(mx - nx, my - ny, mx + nx, my + ny);
    g.addColorStop(0, dark);
    g.addColorStop(0.3, hi);
    g.addColorStop(0.64, mid);
    g.addColorStop(1, dark);

    ctx.save();
    ctx.strokeStyle = g;
    ctx.lineWidth = thickness;
    ctx.lineCap = capEnd ? 'butt' : 'round';
    ctx.beginPath();
    ctx.moveTo(p0[0], p0[1]);
    ctx.lineTo(p1[0], p1[1]);
    ctx.stroke();

    if (capEnd) {
      const ang = Math.atan2(dy, dx);
      ctx.save();
      ctx.translate(p1[0], p1[1]);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.ellipse(0, 0, thickness * 0.32, thickness * 0.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#1b1e24';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.32)';
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
}

/* ===================== Web Audio Engine ===================== */
class VinylAudioEngine {
  #ctx = null;
  #master = null;
  #crackleNode = null;
  #crackleGain = null;
  #synthTimer = null;
  #audioEl = null;
  #step = 0;

  #ensureContext() {
    if (!this.#ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      this.#ctx = new Ctx();
      this.#master = this.#ctx.createGain();
      this.#master.gain.value = 0.72;
      this.#master.connect(this.#ctx.destination);
    }
    if (this.#ctx.state === 'suspended') this.#ctx.resume().catch(() => {});
    return this.#ctx;
  }

  playNeedleDrop() {
    const ctx = this.#ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.085);
    g.gain.setValueAtTime(0.28, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(g).connect(this.#master);
    osc.start(now);
    osc.stop(now + 0.12);

    const len = Math.floor(ctx.sampleRate * 0.06);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.28));
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2400;
    filter.Q.value = 1.4;
    const ng = ctx.createGain();
    ng.gain.value = 0.22;
    noise.connect(filter).connect(ng).connect(this.#master);
    noise.start(now + 0.01);
  }

  playNeedleLift() {
    const ctx = this.#ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.045);
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(g).connect(this.#master);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  startCrackle() {
    const ctx = this.#ensureContext();
    if (!ctx || this.#crackleNode) return;
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const dust = (Math.random() * 2 - 1) * 0.007;
      const pop = Math.random() < 0.00028 ? (Math.random() * 2 - 1) * 0.21 : 0;
      data[i] = dust + pop;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 950;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.14, ctx.currentTime + 0.35);
    src.connect(hp).connect(gain).connect(this.#master);
    src.start();
    this.#crackleNode = src;
    this.#crackleGain = gain;
  }

  stopCrackle() {
    if (this.#crackleNode) {
      try { this.#crackleNode.stop(); } catch {}
      this.#crackleNode.disconnect();
      this.#crackleNode = null;
    }
    if (this.#crackleGain) {
      this.#crackleGain.disconnect();
      this.#crackleGain = null;
    }
  }

  startBuiltInSynth() {
    const ctx = this.#ensureContext();
    if (!ctx || this.#synthTimer) return;
    const chords = [
      [185.0, 220.0, 277.18, 329.63, 415.3],
      [146.83, 185.0, 220.0, 277.18, 329.63],
      [123.47, 146.83, 185.0, 220.0, 277.18],
      [138.59, 164.81, 207.65, 246.94, 329.63],
    ];
    const playChord = () => {
      if (!this.#ctx) return;
      const now = this.#ctx.currentTime;
      const notes = chords[this.#step % chords.length];
      this.#step++;
      notes.forEach((freq, idx) => {
        const osc = this.#ctx.createOscillator();
        const lp = this.#ctx.createBiquadFilter();
        const g = this.#ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime((Math.random() - 0.5) * 4, now);
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(1120, now);
        lp.frequency.exponentialRampToValueAtTime(420, now + 2.3);
        const amp = idx === 0 ? 0.08 : 0.048;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(amp, now + 0.09 + idx * 0.025);
        g.gain.exponentialRampToValueAtTime(0.0008, now + 2.45);
        osc.connect(lp).connect(g).connect(this.#master);
        osc.start(now + idx * 0.02);
        osc.stop(now + 2.5);
      });
    };
    playChord();
    this.#synthTimer = setInterval(playChord, 2400);
  }

  stopBuiltInSynth() {
    if (this.#synthTimer) { clearInterval(this.#synthTimer); this.#synthTimer = null; }
  }

  playUrl(url, onTimeUpdate, onEnded, onError) {
    if (!this.#audioEl) {
      this.#audioEl = new Audio();
      this.#audioEl.volume = 0.92;
    }
    const resolved = new URL(url, location.href).href;
    if (this.#audioEl.src !== resolved) this.#audioEl.src = resolved;
    this.#audioEl.ontimeupdate = () => onTimeUpdate(this.#audioEl.currentTime, this.#audioEl.duration || 0);
    this.#audioEl.onended = () => onEnded();
    this.#audioEl.onerror = () => onError?.();
    this.#audioEl.play().catch(() => onError?.());
  }

  pauseUrl() { if (this.#audioEl) this.#audioEl.pause(); }
  resetUrl() { if (this.#audioEl) { this.#audioEl.pause(); this.#audioEl.currentTime = 0; } }

  destroy() {
    this.stopCrackle();
    this.stopBuiltInSynth();
    this.pauseUrl();
    if (this.#ctx) { this.#ctx.close().catch(() => {}); this.#ctx = null; }
  }
}

function formatTime(sec) {
  const s = Math.max(0, Math.floor(Number.isFinite(sec) ? sec : 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
}

export class TinyTurntable extends HTMLElement {
  static observedAttributes = [
    'title', 'artist', 'cover', 'src', 'theme', 'size', 'vinyl-color', 'cartridge-color', 'duration', 'crackle', 'rpm',
  ];

  #internals;
  #audio = new VinylAudioEngine();
  #renderer = null;
  #playing = false;
  #engaged = false;
  #hovered = false;
  #elapsed = 0;
  #duration = 180;
  #tickTimer = null;
  #swingTimer = null;
  #vinylTimer = null;
  #dropTimer = null;
  #needleTimer = null;
  #rafId = 0;
  #lastTs = 0;
  #mounted = false;
  #els = {};

  // 2nd-order physical spring-damper + 3-stage cueing state (Lift -> Glide -> Hydraulic Drop)
  #anim = {
    armPos: 0,
    armVel: 0,
    armTarget: 0,
    cueLift: 0,
    cueTarget: 0,
    vinylEase: 0,
    vinylTarget: 0,
    hoverEase: 0,
    vinylAngle: 0,
    spinVel: 0,
  };

  constructor() {
    super();
    this.#internals = this.attachInternals ? this.attachInternals() : null;
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    if (!this.#mounted) {
      this.#buildDOM();
      this.#bindEvents();
      this.#mounted = true;
    }
    this.#syncAllAttributes();
    this.#startLoop();
  }

  disconnectedCallback() {
    this.#clearTimers();
    if (this.#rafId) { cancelAnimationFrame(this.#rafId); this.#rafId = 0; }
    this.#audio.destroy();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this.#mounted) return;
    if (name === 'src') {
      this.#elapsed = 0;
      this.#audio.resetUrl();
      if (this.#playing) { this.pause(); this.play(); }
    }
    if (name === 'crackle' && this.#playing) {
      newVal === 'false' ? this.#audio.stopCrackle() : this.#audio.startCrackle();
    }
    this.#syncAllAttributes();
  }

  get trackTitle() { return this.getAttribute('title') || 'Headlines'; }
  set trackTitle(v) { v ? this.setAttribute('title', v) : this.removeAttribute('title'); }
  get artist() { return this.getAttribute('artist') || 'Drake'; }
  set artist(v) { v ? this.setAttribute('artist', v) : this.removeAttribute('artist'); }
  get cover() { return this.getAttribute('cover') || DEFAULT_COVER; }
  set cover(v) { v ? this.setAttribute('cover', v) : this.removeAttribute('cover'); }
  get src() { return this.getAttribute('src') || ''; }
  set src(v) { v ? this.setAttribute('src', v) : this.removeAttribute('src'); }
  get playing() { return this.#playing; }

  setTrack({ title, artist, cover, src, duration } = {}) {
    if (title !== undefined) this.setAttribute('title', title);
    if (artist !== undefined) this.setAttribute('artist', artist);
    if (cover !== undefined) this.setAttribute('cover', cover);
    if (src !== undefined) src ? this.setAttribute('src', src) : this.removeAttribute('src');
    if (duration !== undefined) this.setAttribute('duration', String(duration));
  }

  toggle() { this.#playing ? this.pause() : this.play(); }

  play() {
    if (this.#playing) return;
    this.#playing = true;
    this.#clearTimers();

    const isFirstDrop = !this.#engaged;
    this.#setStateFlags();

    // Stage 1 (0ms): Cueing lever lifts tonearm tip UP clear of the Y-cradle first!
    this.#anim.cueTarget = 1;

    // Stage 2 (95ms): Weighted S-curve horizontal glide onto the lead-in groove
    const pct = this.#duration > 0 ? Math.min(1, this.#elapsed / this.#duration) : 0;
    this.#swingTimer = setTimeout(() => {
      if (!this.#playing) return;
      this.#anim.armTarget = 1 + pct * 0.32;
    }, 95);

    // Mid-swing (~250ms): Glossy vinyl glides onto platter & pill morphs into Now Playing bar
    const vinylDelay = isFirstDrop ? 250 : 40;
    this.#vinylTimer = setTimeout(() => {
      if (!this.#playing) return;
      this.#engaged = true;
      this.#anim.vinylTarget = 1;
      this.#setStateFlags();
    }, vinylDelay);

    // Stage 3 (~470ms): Hydraulic cue damper gently lowers stylus down onto the spinning vinyl!
    const dropDelay = isFirstDrop ? 470 : 320;
    this.#dropTimer = setTimeout(() => {
      if (!this.#playing) return;
      this.#anim.cueTarget = 0;
    }, dropDelay);

    // Stylus contact (~580ms): Tactile needle-drop thump + crackle + music begin right as shadow meets stylus!
    const audioDelay = isFirstDrop ? 580 : 420;
    this.#needleTimer = setTimeout(() => {
      if (!this.#playing) return;
      this.#audio.playNeedleDrop();
      if (this.getAttribute('crackle') !== 'false') this.#audio.startCrackle();

      const startSynthFallback = () => {
        if (!this.#playing || this.#tickTimer) return;
        this.#audio.startBuiltInSynth();
        const startAt = performance.now() - this.#elapsed * 1000;
        this.#tickTimer = setInterval(() => {
          this.#elapsed = (performance.now() - startAt) / 1000;
          if (this.#elapsed >= this.#duration) this.#elapsed = 0;
          if (this.#playing) {
            const p = this.#duration > 0 ? Math.min(1, this.#elapsed / this.#duration) : 0;
            this.#anim.armTarget = 1 + p * 0.32;
          }
          this.#updateProgressUI();
        }, 250);
      };

      if (this.src) {
        this.#audio.playUrl(
          this.src,
          (cur, dur) => {
            this.#elapsed = cur;
            if (dur && Number.isFinite(dur)) this.#duration = dur;
            if (this.#playing) {
              const p = this.#duration > 0 ? Math.min(1, this.#elapsed / this.#duration) : 0;
              this.#anim.armTarget = 1 + p * 0.32;
            }
            this.#updateProgressUI();
          },
          () => {
            this.pause();
            this.#elapsed = 0;
            this.#updateProgressUI();
            this.dispatchEvent(new CustomEvent('turntable-ended', { bubbles: true, composed: true }));
          },
          startSynthFallback
        );
      } else {
        startSynthFallback();
      }
    }, audioDelay);

    this.#updateProgressUI();
    this.dispatchEvent(new CustomEvent('turntable-play', { bubbles: true, composed: true }));
  }

  pause() {
    if (!this.#playing) return;
    this.#playing = false;
    this.#clearTimers();
    this.#audio.stopCrackle();
    this.#audio.stopBuiltInSynth();
    this.#audio.pauseUrl();
    this.#audio.playNeedleLift();
    this.#setStateFlags();

    // Reverse 3-stage cue return: 1) Lift stylus off record -> 2) Glide back to rest -> 3) Settle into Y-cradle
    this.#anim.cueTarget = 1;
    this.#swingTimer = setTimeout(() => {
      if (this.#playing) return;
      this.#anim.armTarget = 0;
    }, 110);
    this.#dropTimer = setTimeout(() => {
      if (this.#playing) return;
      this.#anim.cueTarget = 0;
    }, 520);

    this.dispatchEvent(new CustomEvent('turntable-pause', { bubbles: true, composed: true }));
  }

  #clearTimers() {
    if (this.#tickTimer) { clearInterval(this.#tickTimer); this.#tickTimer = null; }
    if (this.#swingTimer) { clearTimeout(this.#swingTimer); this.#swingTimer = null; }
    if (this.#vinylTimer) { clearTimeout(this.#vinylTimer); this.#vinylTimer = null; }
    if (this.#dropTimer) { clearTimeout(this.#dropTimer); this.#dropTimer = null; }
    if (this.#needleTimer) { clearTimeout(this.#needleTimer); this.#needleTimer = null; }
  }

  #setStateFlags() {
    const r = this.#els.root;
    if (!r) return;
    r.dataset.playing = String(this.#playing);
    r.dataset.engaged = String(this.#engaged);
    this.#els.ctrlBtn.setAttribute('aria-label', this.#playing ? 'Pause playback' : 'Play record');
    this.#els.deckBtn.setAttribute('aria-pressed', String(this.#playing));
    if (this.#internals?.states) {
      this.#playing ? this.#internals.states.add('playing') : this.#internals.states.delete('playing');
      this.#engaged ? this.#internals.states.add('engaged') : this.#internals.states.delete('engaged');
    }
  }

  #updateProgressUI() {
    const pct = this.#duration > 0 ? Math.min(100, (this.#elapsed / this.#duration) * 100) : 0;
    const pctStr = pct.toFixed(2);
    this.#els.sub.textContent = `${this.artist} · ${formatTime(this.#elapsed)}`;
    this.#els.progress.value = pct;
    this.#els.ctrlWrap.style.setProperty('--tt-progress', pctStr);
    this.#els.progress.setAttribute('aria-valuetext', `${formatTime(this.#elapsed)} of ${formatTime(this.#duration)}`);
  }

  #syncAllAttributes() {
    const size = this.getAttribute('size');
    if (size) this.style.setProperty('--tt-size', size);
    const durAttr = Number(this.getAttribute('duration'));
    if (Number.isFinite(durAttr) && durAttr > 0) this.#duration = durAttr;
    this.#els.title.textContent = this.trackTitle;
    this.#els.pillCover.src = this.cover;
    this.#renderer?.setCover(this.cover);
    this.#updateProgressUI();
  }

  #startLoop() {
    if (this.#rafId) return;
    this.#lastTs = performance.now();
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const tick = (now) => {
      const dt = Math.min(0.05, (now - this.#lastTs) / 1000);
      this.#lastTs = now;

      const a = this.#anim;
      if (reduceMotion) {
        a.armPos = a.armTarget;
        a.armVel = 0;
        a.cueLift = a.cueTarget;
        a.vinylEase = a.vinylTarget;
        a.hoverEase = this.#hovered ? 1 : 0;
      } else {
        const stiffness = 68;
        const damping = 14.6;
        const subDt = dt * 0.5;
        for (let s = 0; s < 2; s++) {
          const force = (a.armTarget - a.armPos) * stiffness - a.armVel * damping;
          a.armVel += force * subDt;
          a.armPos += a.armVel * subDt;
        }
        const cueRate = a.cueTarget > a.cueLift ? 16 : 7.5;
        a.cueLift += (a.cueTarget - a.cueLift) * (1 - Math.exp(-cueRate * dt));
        a.vinylEase += (a.vinylTarget - a.vinylEase) * (1 - Math.exp(-10 * dt));
        a.hoverEase += ((this.#hovered ? 1 : 0) - a.hoverEase) * (1 - Math.exp(-11 * dt));
      }

      // Smooth motor torque spin-up / spin-down:
      // Default 10.5 RPM (~1.10 rad/s, ~5.7s/rev) matches Sasha's video cadence & keeps album art legible
      const rpmAttr = Number(this.getAttribute('rpm'));
      const rpm = Number.isFinite(rpmAttr) && rpmAttr > 0 ? rpmAttr : 10.5;
      const fullVel = (rpm * Math.PI * 2) / 60;
      const targetVel = this.#playing && this.#engaged && !reduceMotion ? fullVel : 0;
      a.spinVel += (targetVel - a.spinVel) * (1 - Math.exp(-3.8 * dt));
      a.vinylAngle = (a.vinylAngle + a.spinVel * dt) % (Math.PI * 2);

      this.#renderer.render({
        theme: this.getAttribute('theme') || 'gunmetal',
        vinylColor: this.getAttribute('vinyl-color') || '#0b0c10',
        cartridgeColor: this.getAttribute('cartridge-color') || '#2678f5',
        playing: this.#playing,
        armEase: a.armPos,
        armAngle: a.armPos * 0.388,
        cueLift: a.cueLift,
        spinRatio: fullVel > 0 ? a.spinVel / fullVel : 0,
        vinylEase: a.vinylEase,
        hoverEase: a.hoverEase,
        vinylAngle: a.vinylAngle,
      });

      this.#rafId = requestAnimationFrame(tick);
    };
    this.#rafId = requestAnimationFrame(tick);
  }

  #buildDOM() {
    const style = document.createElement('style');
    style.textContent = STYLES;

    const tpl = document.createElement('template');
    tpl.innerHTML = `
      <div class="root" data-playing="false" data-engaged="false" data-hovered="false">
        <div class="pill-anchor">
          <div class="pill">
            <div class="pill-body">
              <span class="pill-idle">click to play</span>
              <div class="pill-active">
                <img class="pill-cover" alt="" />
                <div class="pill-meta">
                  <div class="pill-title"></div>
                  <div class="pill-sub"></div>
                </div>
                <div class="ctrl-wrap">
                  <progress class="ring" value="0" max="100" aria-label="Playback progress"></progress>
                  <div class="ring-orbit" aria-hidden="true"><span class="ring-dot"></span></div>
                  <button class="ctrl-btn" type="button" aria-label="Play record">
                    <svg class="icon-pause" viewBox="0 0 16 16" aria-hidden="true">
                      <rect x="3.5" y="2.5" width="3.2" height="11" rx="1.1"/>
                      <rect x="9.3" y="2.5" width="3.2" height="11" rx="1.1"/>
                    </svg>
                    <svg class="icon-play" viewBox="0 0 16 16" aria-hidden="true">
                      <path d="M4.5 2.7a.9.9 0 0 1 1.36-.77l8.2 5.3a.9.9 0 0 1 0 1.54l-8.2 5.3A.9.9 0 0 1 4.5 13.3V2.7z"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <button class="deck-trigger" type="button" aria-label="Tiny turntable player" aria-pressed="false">
          <canvas class="stage" aria-hidden="true"></canvas>
        </button>
      </div>
    `;

    this.shadowRoot.append(style, tpl.content.cloneNode(true));
    const q = (s) => this.shadowRoot.querySelector(s);
    this.#els = {
      root: q('.root'),
      deckBtn: q('.deck-trigger'),
      canvas: q('canvas.stage'),
      ctrlWrap: q('.ctrl-wrap'),
      ctrlBtn: q('.ctrl-btn'),
      title: q('.pill-title'),
      sub: q('.pill-sub'),
      pillCover: q('.pill-cover'),
      progress: q('progress.ring'),
    };
    this.#renderer = new TurntableRenderer(this.#els.canvas);
  }

  #bindEvents() {
    const { root, deckBtn, ctrlBtn } = this.#els;
    root.addEventListener('pointerenter', () => {
      this.#hovered = true;
      root.dataset.hovered = 'true';
      this.#internals?.states?.add('hovered');
    });
    root.addEventListener('pointerleave', () => {
      this.#hovered = false;
      root.dataset.hovered = 'false';
      this.#internals?.states?.delete('hovered');
    });
    deckBtn.addEventListener('click', () => this.toggle());
    ctrlBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggle();
    });
  }
}

if (!customElements.get('tiny-turntable')) {
  customElements.define('tiny-turntable', TinyTurntable);
}
