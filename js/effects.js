// Visual effects: falling snow and frost crystals growing from the screen edges.

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function fitCanvas(canvas, ctx) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { w, h };
}

export function startSnow(canvas) {
  const ctx = canvas.getContext('2d');
  let size = fitCanvas(canvas, ctx);
  const flakes = [];

  const makeFlake = (anywhere) => ({
    x: Math.random() * size.w,
    y: anywhere ? Math.random() * size.h : -10,
    r: 1 + Math.random() * 3,
    vy: 0.3 + Math.random() * 0.9,
    phase: Math.random() * Math.PI * 2,
    phaseSpeed: 0.005 + Math.random() * 0.02,
    alpha: 0.5 + Math.random() * 0.5,
  });

  const syncFlakeCount = () => {
    const density = reducedMotion ? 30000 : 8000;
    const target = Math.round((size.w * size.h) / density);
    while (flakes.length < target) flakes.push(makeFlake(true));
    flakes.length = Math.min(flakes.length, target);
  };

  syncFlakeCount();
  window.addEventListener('resize', () => {
    size = fitCanvas(canvas, ctx);
    syncFlakeCount();
  });

  const tick = () => {
    ctx.clearRect(0, 0, size.w, size.h);
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(40, 80, 130, 0.7)';
    ctx.shadowBlur = 3;
    for (const f of flakes) {
      f.phase += f.phaseSpeed;
      f.y += f.vy * (f.r / 1.5);
      f.x += Math.sin(f.phase) * 0.5;
      if (f.y > size.h + 5) Object.assign(f, makeFlake(false));
      ctx.globalAlpha = f.alpha;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function drawBranch(ctx, x, y, angle, len, depth) {
  if (depth === 0 || len < 2) return;
  const x2 = x + Math.cos(angle) * len;
  const y2 = y + Math.sin(angle) * len;
  ctx.lineWidth = Math.max(0.4, depth * 0.35);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  // Side needles along the branch, like real frost ferns.
  for (let i = 1; i <= 2; i++) {
    const t = i / 3;
    const bx = x + (x2 - x) * t;
    const by = y + (y2 - y) * t;
    const spread = 0.6 + Math.random() * 0.4;
    drawBranch(ctx, bx, by, angle + spread, len * 0.45, depth - 1);
    drawBranch(ctx, bx, by, angle - spread, len * 0.45, depth - 1);
  }
  drawBranch(ctx, x2, y2, angle + (Math.random() - 0.5) * 0.4, len * 0.6, depth - 1);
}

function drawFrost(canvas, ctx) {
  const { w, h } = fitCanvas(canvas, ctx);
  ctx.clearRect(0, 0, w, h);
  const base = Math.min(w, h);

  // Icy haze in the corners.
  const corners = [
    [0, 0, 0],
    [w, 0, Math.PI / 2],
    [w, h, Math.PI],
    [0, h, (3 * Math.PI) / 2],
  ];
  for (const [cx, cy] of corners) {
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, base * 0.32);
    g.addColorStop(0, 'rgba(190, 225, 250, 0.75)');
    g.addColorStop(0.5, 'rgba(190, 225, 250, 0.2)');
    g.addColorStop(1, 'rgba(190, 225, 250, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  ctx.strokeStyle = 'rgba(120, 175, 220, 0.45)';
  ctx.lineCap = 'round';

  // Crystals growing inward from each corner.
  for (const [cx, cy, start] of corners) {
    for (const t of [0.15, 0.5, 0.85]) {
      const angle = start + (t + (Math.random() - 0.5) * 0.1) * (Math.PI / 2);
      drawBranch(ctx, cx, cy, angle, base * (0.1 + Math.random() * 0.06), 5);
    }
  }

  // Smaller crystals along the top and bottom edges.
  const step = 260;
  for (let x = step / 2; x < w; x += step) {
    const jitter = (Math.random() - 0.5) * 80;
    drawBranch(ctx, x + jitter, 0, Math.PI / 2 + (Math.random() - 0.5), base * 0.05, 4);
    drawBranch(ctx, x - jitter, h, -Math.PI / 2 + (Math.random() - 0.5), base * 0.05, 4);
  }
}

export function startFrost(canvas) {
  const ctx = canvas.getContext('2d');
  drawFrost(canvas, ctx);
  let timer;
  window.addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(() => drawFrost(canvas, ctx), 250);
  });
}
