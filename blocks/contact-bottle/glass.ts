/**
 * The bottle, lying on its side with the neck towards -x. The canvas and the drawn still use the
 * same outlines.
 */

export const BOTTLE_WIDTH = 384;
export const TILT = 21;
export const BODY =
  "M146 -62Q172 -62 172 -38V38Q172 62 146 62H-36C-76 62 -84 26 -116 25H-178V-25H-116C-84 -26 -76 -62 -36 -62Z";
export const LIP =
  "M-186 -31H-176Q-170 -31 -170 -25V25Q-170 31 -176 31H-186Q-192 31 -192 25V-25Q-192 -31 -186 -31Z";
export const BASE =
  "M146 -62Q172 -62 172 -38V38Q172 62 146 62C158 44 130 22 130 0C130 -22 158 -44 146 -62Z";
export const SHINE =
  "M-38 -50H112Q132 -50 132 -41Q132 -36 122 -36H-34C-60 -36 -72 -18 -88 -13C-78 -22 -66 -50 -38 -50ZM-168 -16H-112V-9H-168Z";
export const GLOW =
  "M-30 48H122Q136 48 140 38Q140 54 122 54H-34C-54 54 -62 44 -68 34C-58 44 -46 48 -30 48Z";
export const CORK =
  "M-24 -19L26 -23Q31 -23 31 -18V18Q31 23 26 23L-24 19Q-28 19 -28 15V-15Q-28 -19 -24 -19Z";
/** Middle of the cork once it sits in the neck. */
export const CORKED = -186;

export const BUOY = {
  body: "M-30 -8Q-30 -12 -26 -12H26Q30 -12 30 -8C28 6 16 13 0 13C-16 13 -28 6 -30 -8Z",
  band: "M-13 -62H13V-56H-13Z",
  mast: "M-19 -12L-9 -56M19 -12L9 -56M-19 -12L12 -38L-10 -52M19 -12L-12 -38L10 -52",
  lamp: "M-7 -62H7V-76Q7 -83 0 -83Q-7 -83 -7 -76Z",
};

type Colours = Record<"glass" | "rim" | "cork" | "corkShade" | "lamp" | "pale", string>;
const paths = () => ({
  body: new Path2D(BODY),
  lip: new Path2D(LIP),
  base: new Path2D(BASE),
  shine: new Path2D(SHINE),
  glow: new Path2D(GLOW),
  cork: new Path2D(CORK),
  buoy: new Path2D(BUOY.body),
  band: new Path2D(BUOY.band),
  mast: new Path2D(BUOY.mast),
  lampCase: new Path2D(BUOY.lamp),
});

/** Draws around 0 0; the caller moves, turns and scales. */
export class Glass {
  private p = paths();
  constructor(
    private ctx: CanvasRenderingContext2D,
    public c: Colours,
  ) {}

  back() {
    const { ctx, p, c } = this;
    ctx.fillStyle = c.glass;
    ctx.globalAlpha = 0.24;
    ctx.fill(p.body);
    ctx.globalAlpha = 0.5;
    ctx.fill(p.lip);
    ctx.globalAlpha = 1;
  }

  /** `light` runs from 0 to 1 and slides the reflection along the bottle. */
  front(light: number, lamp: number) {
    const { ctx, p, c } = this;
    const edge = ctx.createLinearGradient(0, -62, 0, 62);
    edge.addColorStop(0, c.glass);
    edge.addColorStop(0.2, "transparent");
    edge.addColorStop(0.72, "transparent");
    edge.addColorStop(1, c.glass);
    ctx.globalAlpha = 0.62;
    ctx.fillStyle = edge;
    ctx.fill(p.body);
    ctx.fillStyle = c.glass;
    ctx.globalAlpha = 0.42;
    ctx.fill(p.base);
    ctx.fill(p.lip);
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = c.pale;
    ctx.fill(p.shine);
    if (lamp > 0) {
      ctx.globalAlpha = 0.85 * lamp;
      ctx.fillStyle = c.lamp;
      ctx.fill(p.glow);
    }
    ctx.save();
    ctx.clip(p.body);
    const x = -230 + light * 460;
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = c.pale;
    ctx.beginPath();
    ctx.moveTo(x, -70);
    ctx.lineTo(x + 34, -70);
    ctx.lineTo(x - 26, 70);
    ctx.lineTo(x - 60, 70);
    ctx.moveTo(x + 48, -70);
    ctx.lineTo(x + 58, -70);
    ctx.lineTo(x - 2, 70);
    ctx.lineTo(x - 12, 70);
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = c.rim;
    ctx.lineWidth = 2;
    ctx.stroke(p.body);
    ctx.stroke(p.lip);
  }

  cork() {
    const { ctx, p, c } = this;
    ctx.fillStyle = c.cork;
    ctx.fill(p.cork);
    ctx.save();
    ctx.clip(p.cork);
    ctx.fillStyle = c.corkShade;
    ctx.fillRect(-30, 7, 64, 20);
    for (const [x, y] of [
      [-16, -9],
      [-2, 1],
      [12, -12],
      [20, 3],
      [-20, 2],
    ])
      ctx.fillRect(x, y, 6, 3);
    ctx.restore();
  }

  buoy(lamp: number) {
    const { ctx, p, c } = this;
    const halo = ctx.createRadialGradient(0, -72, 0, 0, -72, 150);
    halo.addColorStop(0, c.lamp);
    halo.addColorStop(1, "transparent");
    ctx.globalAlpha = 0.16 + 0.34 * lamp;
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, -72, 150, 0, 7);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = c.pale;
    ctx.lineWidth = 3;
    ctx.stroke(p.mast);
    ctx.fillStyle = c.lamp;
    ctx.fill(p.buoy);
    ctx.fill(p.band);
    ctx.fillStyle = lamp > 0.25 ? c.pale : c.lamp;
    ctx.fill(p.lampCase);
  }
}
