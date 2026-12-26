/* Forty-four strips cut from old tins. They fall once, turn, flash and are gone. */

export function throwConfetti(canvas: HTMLCanvasElement, colours: string[], done: () => void) {
  const c = canvas.getContext("2d");
  if (!c) return done();
  const dpr = Math.min(2, devicePixelRatio || 1);
  const w = canvas.offsetWidth;
  const h = canvas.offsetHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  c.scale(dpr, dpr);
  const strips = Array.from({ length: 44 }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    return {
      x: w * (0.5 + side * (0.3 + Math.random() * 0.16)),
      y: h * 0.62,
      vx: -side * w * (0.1 + Math.random() * 0.62),
      vy: -h * (0.95 + Math.random() * 0.85),
      long: 14 + Math.random() * 20,
      wide: 4 + Math.random() * 4,
      a: Math.random() * 7,
      va: (Math.random() - 0.5) * 9,
      roll: Math.random() * 7,
      vroll: 7 + Math.random() * 11,
      curl: (Math.random() - 0.5) * 9,
      colour: colours[i % colours.length],
    };
  });
  let frame = 0;
  let last = 0;
  let age = 0;
  const tick = (now: number) => {
    const dt = Math.min(0.034, last ? (now - last) / 1000 : 0.016);
    last = now;
    age += dt;
    c.clearRect(0, 0, w, h);
    let any = false;
    for (const s of strips) {
      s.vy += h * 1.9 * dt;
      s.vx *= 1 - 1.1 * dt;
      s.vy *= 1 - 1.5 * dt;
      s.x += (s.vx + Math.sin(s.roll) * 40) * dt;
      s.y += s.vy * dt;
      s.a += s.va * dt;
      s.roll += s.vroll * dt;
      if (s.y > h + 40) continue;
      any = true;
      const flat = Math.cos(s.roll);
      c.save();
      c.translate(s.x, s.y);
      c.rotate(s.a);
      c.scale(1, Math.max(0.12, Math.abs(flat)));
      c.beginPath();
      c.moveTo(-s.long / 2, -s.wide / 2);
      c.quadraticCurveTo(0, -s.wide / 2 + s.curl, s.long / 2, -s.wide / 2);
      c.lineTo(s.long / 2, s.wide / 2);
      c.quadraticCurveTo(0, s.wide / 2 + s.curl, -s.long / 2, s.wide / 2);
      c.closePath();
      // Printed on one side, bare tin on the other, with a flash when it faces the light.
      c.fillStyle = flat > 0 ? s.colour : "#c9d5dd";
      c.fill();
      const flash = Math.max(0, Math.cos(s.roll - 0.5)) ** 14;
      if (flash > 0.02) {
        c.fillStyle = `rgb(255 255 255 / ${flash * 0.9})`;
        c.fill();
      }
      c.restore();
    }
    if (any && age < 5) frame = requestAnimationFrame(tick);
    else done();
  };
  frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
}
