// A street, drawn as one line. p = 0 is the full noise, p = 1 is flat. Same input, same line.
const N = 300;

export function wavePath(p: number, phase: number) {
  const loud = Math.max(0, 1 - p) ** 1.25;
  let d = "";
  for (let i = 0; i <= N; i++) {
    const x = i / N;
    const a = x * 46 + phase;
    // Bursts: a tram, a van, somebody laughing.
    const burst =
      0.34 +
      0.66 * Math.max(0, Math.sin(x * 7.4 + phase * 0.21 + 0.4)) ** 2 +
      0.3 * Math.max(0, Math.sin(x * 17 - phase * 0.13)) ** 3;
    const v =
      Math.sin(a * 1.7) * 0.42 +
      Math.sin(a * 3.9 + 1.3) * 0.34 +
      Math.sin(a * 7.3 - phase * 0.6) * 0.24 +
      Math.sin(a * 0.6 + 2) * 0.18;
    const y = 100 + v * burst * loud * 88;
    d += `${i ? "L" : "M"}${(x * 1000).toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}
