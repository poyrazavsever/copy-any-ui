/** Stitches drawn once per colour and stamped many times. */

/** Height of a row in stitch widths. */
export const ROW = 0.78;

export type Wool = { main: string; light: string; dark: string };
type Sprite = HTMLCanvasElement;
export type Skein = { wool: Wool; stitches: Sprite[] };

export function shade(ctx: CanvasRenderingContext2D, colour: string): Wool {
  // The canvas turns any CSS colour into #rrggbb.
  ctx.fillStyle = "#000";
  ctx.fillStyle = colour;
  const hex = String(ctx.fillStyle);
  const n = Number.parseInt(hex.slice(1), 16);
  const rgb = [n >> 16, (n >> 8) & 255, n & 255];
  const to = (target: number[], amount: number) =>
    `rgb(${rgb.map((v, i) => Math.round(v + (target[i] - v) * amount)).join(" ")})`;
  return { main: colour, light: to([255, 255, 255], 0.42), dark: to([60, 8, 66], 0.36) };
}

function leg(ctx: CanvasRenderingContext2D, wool: Wool, side: 1 | -1, wobble: number) {
  const curve = () => {
    ctx.beginPath();
    ctx.moveTo(side * 0.03, ROW * 0.68);
    ctx.bezierCurveTo(
      side * (0.13 + wobble),
      ROW * 0.3,
      side * 0.33,
      ROW * 0.12,
      side * 0.3,
      -ROW * 0.56,
    );
  };
  ctx.lineCap = "round";
  ctx.strokeStyle = wool.dark;
  ctx.lineWidth = 0.46;
  curve();
  ctx.stroke();
  ctx.strokeStyle = wool.main;
  ctx.lineWidth = 0.37;
  curve();
  ctx.stroke();
  // The twist of the yarn, then the light on its upper side.
  ctx.save();
  curve();
  ctx.lineCap = "butt";
  ctx.strokeStyle = wool.dark;
  ctx.globalAlpha = 0.3;
  ctx.lineWidth = 0.35;
  ctx.setLineDash([0.035, 0.15]);
  ctx.lineDashOffset = wobble;
  ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.translate(-0.075, -0.03);
  curve();
  ctx.strokeStyle = wool.light;
  ctx.globalAlpha = side < 0 ? 0.62 : 0.4;
  ctx.lineWidth = 0.1;
  ctx.stroke();
  ctx.restore();
}

export const SPRITE = { width: 1.4, height: 2 };

/** `size` is one stitch width in device pixels. */
export function spin(wool: Wool, size: number): Skein {
  const stitches = [0, 0.035, -0.03].map((wobble) => {
    const sprite = document.createElement("canvas");
    sprite.width = Math.ceil(SPRITE.width * size);
    sprite.height = Math.ceil(SPRITE.height * size);
    const ctx = sprite.getContext("2d");
    if (ctx) {
      ctx.scale(size, size);
      ctx.translate(SPRITE.width / 2, SPRITE.height / 2);
      leg(ctx, wool, 1, wobble);
      leg(ctx, wool, -1, wobble);
    }
    return sprite;
  });
  return { wool, stitches };
}

/** A length of yarn along any path. */
export function yarn(
  ctx: CanvasRenderingContext2D,
  wool: Wool,
  width: number,
  path: (ctx: CanvasRenderingContext2D) => void,
) {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const stroke = (colour: string, w: number, dash: number[] = [], alpha = 1) => {
    ctx.beginPath();
    path(ctx);
    ctx.setLineDash(dash);
    ctx.lineCap = dash.length ? "butt" : "round";
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = colour;
    ctx.lineWidth = w;
    ctx.stroke();
  };
  stroke(wool.dark, width * 1.3);
  stroke(wool.main, width);
  stroke(wool.dark, width * 0.95, [width * 0.12, width * 0.46], 0.32);
  stroke(wool.light, width * 0.26, [], 0.5);
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;
}
