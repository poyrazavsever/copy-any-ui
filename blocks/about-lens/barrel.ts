/** Draws the focus ring of a lens seen from the side: a scale and a band of ridges on a cylinder. */

const marks: [number, string][] = [
  [-0.62, "\u221e"],
  [-0.4, "10"],
  [-0.23, "5"],
  [-0.09, "3"],
  [0.04, "2"],
  [0.17, "1.5"],
  [0.31, "1"],
  [0.47, "0.7"],
  [0.66, "0.5 m"],
];

export function drawBarrel(canvas: HTMLCanvasElement, turn: number) {
  const c = canvas.getContext("2d");
  if (!c) return;
  const ratio = Math.min(devicePixelRatio || 1, 2);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }
  const style = getComputedStyle(canvas);
  const ink = style.color;
  c.setTransform(ratio, 0, 0, ratio, 0, 0);
  c.clearRect(0, 0, w, h);
  const radius = w * 0.52;
  const scale = h * 0.4;

  // The smooth part with the scale, lit from above left.
  const metal = c.createLinearGradient(0, 0, w, 0);
  const shine: [number, number][] = [
    [0, 0.02],
    [0.16, 0.07],
    [0.27, 0.2],
    [0.36, 0.1],
    [0.62, 0.055],
    [0.8, 0.12],
    [0.88, 0.05],
    [1, 0.01],
  ];
  c.fillStyle = metal;
  c.globalAlpha = 1;
  for (const [at, light] of shine) metal.addColorStop(at, `rgb(255 255 255 / ${light * 0.75})`);
  c.fillRect(0, 0, w, h);

  c.fillStyle = ink;
  c.textAlign = "center";
  c.textBaseline = "middle";
  const reach = Math.min(1, 900 / w) * 0.4 + 0.75;
  for (const [at, label] of marks) {
    const angle = at * reach * (w < 700 ? 1.9 : 1) + turn;
    if (Math.abs(angle) > 1.4) continue;
    const x = w / 2 + radius * Math.sin(angle);
    const flat = Math.cos(angle);
    c.save();
    c.translate(x, scale * 0.46);
    c.scale(flat, 1);
    c.globalAlpha = Math.max(0, flat * 1.2 - 0.25);
    c.font = `500 ${label === "\u221e" ? 24 : 15}px ${style.fontFamily}`;
    c.fillText(label, 0, 0);
    c.fillRect(-0.6, scale * 0.3, 1.2, scale * 0.24);
    c.restore();
  }

  // The ridges: each one a lit flank and a dark groove, crowding towards the sides.
  const step = Math.min(0.0215, 15 / radius);
  const from = Math.ceil((-Math.PI / 2 - turn) / step);
  const to = Math.floor((Math.PI / 2 - turn) / step);
  for (let i = from; i < to; i++) {
    const a = i * step + turn;
    const x0 = w / 2 + radius * Math.sin(a);
    const x1 = w / 2 + radius * Math.sin(a + step * 0.62);
    if (x1 < -2 || x0 > w + 2) continue;
    const facing = Math.cos(a);
    const glint =
      Math.exp(-(((a + 0.5) / 0.22) ** 2)) * 0.5 + Math.exp(-(((a - 0.62) / 0.16) ** 2)) * 0.2;
    c.fillStyle = ink;
    c.globalAlpha = 0.05 + facing * 0.09 + glint * 0.55;
    c.fillRect(x0, scale, Math.max(0.6, x1 - x0), h - scale);
    c.globalAlpha = 0.1 + glint;
    c.fillRect(x0, scale, Math.max(0.5, facing * 1.1), h - scale);
  }
  c.globalAlpha = 1;
}
