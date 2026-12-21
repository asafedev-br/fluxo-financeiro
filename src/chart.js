const PALETTE = ["#4F46E5", "#0E9F8E", "#E5484D", "#F59E0B", "#0EA5E9", "#A855F7", "#64748B", "#EC4899"];

function setup(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const { width, height } = canvas.getBoundingClientRect();
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  return { ctx, width, height };
}

const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** Barras agrupadas de entrada e saída por mês. */
export function drawMonthlyBars(canvas, totals, label) {
  const { ctx, width, height } = setup(canvas);
  const pad = { top: 16, right: 12, bottom: 30, left: 12 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const max = Math.max(1, ...totals.flatMap((m) => [m.income, m.expense]));
  const groupW = plotW / Math.max(1, totals.length);
  const barW = Math.min(34, groupW * 0.32);

  ctx.font = "12px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.strokeStyle = css("--linha");
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pad.left, pad.top + plotH + 0.5);
  ctx.lineTo(width - pad.right, pad.top + plotH + 0.5);
  ctx.stroke();

  totals.forEach((m, i) => {
    const cx = pad.left + groupW * i + groupW / 2;
    const bars = [
      [m.income, css("--entrada"), -barW - 2],
      [m.expense, css("--saida"), 2],
    ];
    for (const [value, color, dx] of bars) {
      const h = (value / max) * plotH;
      ctx.fillStyle = color;
      roundRect(ctx, cx + dx, pad.top + plotH - h, barW, h, 4);
    }
    ctx.fillStyle = css("--suave");
    ctx.fillText(label(m.month), cx, height - 10);
  });
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, h / 2, w / 2);
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
}

/** Rosca de gastos por categoria. Devolve a cor de cada categoria para a legenda. */
export function drawDonut(canvas, slices) {
  const { ctx, width, height } = setup(canvas);
  const total = slices.reduce((s, x) => s + x.cents, 0);
  const colors = new Map();
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) / 2 - 6;
  if (!total) return colors;

  let angle = -Math.PI / 2;
  slices.forEach((s, i) => {
    const color = PALETTE[i % PALETTE.length];
    colors.set(s.category, color);
    const sweep = (s.cents / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, angle, angle + sweep);
    ctx.arc(cx, cy, radius * 0.62, angle + sweep, angle, true);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    angle += sweep;
  });
  return colors;
}
