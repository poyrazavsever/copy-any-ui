/*
 * The rings on the water: a small height field that follows the wave equation. Its rows belong to
 * places on the page and are used round and round, so scrolling moves the window and not the waves.
 */
export class Ripples {
  readonly cols: number;
  readonly rows: number;
  private height: Float32Array;
  /** What the picture needs of every cell: slope across, slope down, hollow, nothing. */
  readonly shape: Float32Array;
  private speed: Float32Array;
  private first = 0;
  /** For every row of the page, how many cells from the left are water. */
  private shore: Uint16Array;

  constructor(
    readonly cell: number,
    width: number,
    tall: number,
    page: number,
    waterAt: (y: number) => number,
  ) {
    this.cols = Math.ceil(width / cell);
    this.rows = Math.ceil(tall / cell) + 4;
    this.height = new Float32Array(this.cols * this.rows);
    this.speed = new Float32Array(this.cols * this.rows);
    this.shape = new Float32Array(this.cols * this.rows * 4);
    this.shore = new Uint16Array(Math.ceil(page / cell) + 2);
    for (let i = 0; i < this.shore.length; i++)
      this.shore[i] = Math.min(this.cols, Math.round(waterAt((i + 0.5) * cell) / cell));
  }

  private row(line: number) {
    return (((line % this.rows) + this.rows) % this.rows) * this.cols;
  }

  /** The top of the window, in page pixels. Rows that come into sight start calm. */
  look(top: number) {
    const next = Math.floor(top / this.cell) - 1;
    const by = next - this.first;
    if (!by) return;
    const fresh = Math.min(this.rows, Math.abs(by));
    for (let i = 0; i < fresh; i++) {
      const start = this.row(by > 0 ? this.first + this.rows + i : next + i);
      this.height.fill(0, start, start + this.cols);
      this.speed.fill(0, start, start + this.cols);
    }
    this.first = next;
  }

  /** Push the water at a place on the page. */
  push(x: number, y: number, radius: number, force: number) {
    const { cell, cols } = this;
    const [cx, cy, r] = [x / cell - 0.5, y / cell - 0.5, Math.max(1.2, radius / cell)];
    for (let j = Math.floor(cy - r); j <= Math.ceil(cy + r); j++) {
      if (j <= this.first || j >= this.first + this.rows - 1) continue;
      const start = this.row(j);
      const end = this.shore[j] ?? 0;
      for (let i = Math.max(0, Math.floor(cx - r)); i <= Math.min(end - 1, cols - 1, cx + r); i++) {
        const far = Math.hypot(i - cx, j - cy) / r;
        if (far < 1) this.speed[start + i] += force * (1 - far * far) ** 2;
      }
    }
  }

  step() {
    const { cols, rows, height, speed, shore, first } = this;
    for (let j = first; j < first + rows; j++) {
      const here = this.row(j);
      const end = shore[j] ?? 0;
      const [above, below] = [j > first ? this.row(j - 1) : here, this.row(j + 1)];
      const [upEnd, downEnd] = [shore[j - 1] ?? 0, shore[j + 1] ?? 0];
      const last = j === first + rows - 1;
      for (let i = 0; i < end; i++) {
        const mid = height[here + i];
        const l = i ? height[here + i - 1] : mid;
        const r = i < end - 1 ? height[here + i + 1] : mid;
        const u = i < upEnd ? height[above + i] : mid;
        const d = i < downEnd && !last ? height[below + i] : mid;
        const v = (speed[here + i] + (l + r + u + d - 4 * mid) * 0.22) * 0.984;
        speed[here + i] = v;
      }
    }
    for (let i = 0; i < cols * rows; i++) height[i] = (height[i] + speed[i]) * 0.996;
  }

  /** Works the slopes out, once for every picture. */
  carve() {
    const { cols, rows, height, shape, shore, first } = this;
    for (let j = first; j < first + rows; j++) {
      const here = this.row(j);
      const above = j > first ? this.row(j - 1) : here;
      const below = j < first + rows - 1 ? this.row(j + 1) : here;
      const [end, upEnd, downEnd] = [shore[j] ?? 0, shore[j - 1] ?? 0, shore[j + 1] ?? 0];
      for (let i = 0; i < cols; i++) {
        const at = (here + i) * 4;
        const mid = height[here + i];
        const l = i ? height[here + i - 1] : mid;
        const r = i < end - 1 ? height[here + i + 1] : mid;
        const u = i < upEnd ? height[above + i] : mid;
        const d = i < downEnd ? height[below + i] : mid;
        shape[at] = r - l;
        shape[at + 1] = d - u;
        shape[at + 2] = l + r + u + d - 4 * mid;
      }
    }
    return shape;
  }
}
