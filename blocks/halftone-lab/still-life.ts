/*
 * The picture on the sheet, painted once into a canvas. It is not a colour picture: red, green and
 * blue hold how much of the first, second and third ink belongs in each spot, so one gradient can
 * run through all three separations at the same time.
 */

export const TEX_W = 1024;
export const TEX_H = 1280;

type Mix = [first: number, second: number, third: number];
const mix = ([a, b, c]: Mix) =>
  `rgb(${Math.round(a * 2.55)} ${Math.round(b * 2.55)} ${Math.round(c * 2.55)})`;

export function paintStillLife(canvas: HTMLCanvasElement) {
  canvas.width = TEX_W;
  canvas.height = TEX_H;
  const c = canvas.getContext("2d", { willReadFrequently: true });
  if (!c) return null;

  const stops = (g: CanvasGradient, list: [number, Mix][]) => {
    for (const [at, m] of list) g.addColorStop(at, mix(m));
    return g;
  };
  const across = (x0: number, y0: number, x1: number, y1: number, list: [number, Mix][]) =>
    stops(c.createLinearGradient(x0, y0, x1, y1), list);
  const around = (x: number, y: number, r: number, list: [number, Mix][], fx = x, fy = y) =>
    stops(c.createRadialGradient(fx, fy, 0, x, y, r), list);
  const shape = (d: string, fill: CanvasGradient | string) => {
    c.fillStyle = fill;
    c.fill(new Path2D(d));
  };

  c.fillStyle = "#000";
  c.fillRect(0, 0, TEX_W, TEX_H);

  c.save();
  c.beginPath();
  c.rect(56, 56, 912, 1080);
  c.clip();

  // Wall, lit by the lamp.
  c.fillStyle = around(640, 470, 860, [
    [0, [34, 0, 0]],
    [0.3, [52, 8, 0]],
    [0.62, [48, 46, 4]],
    [1, [30, 84, 30]],
  ]);
  c.fillRect(56, 56, 912, 1080);

  // Table.
  c.fillStyle = around(650, 860, 760, [
    [0, [12, 0, 6]],
    [0.4, [8, 4, 22]],
    [1, [0, 26, 74]],
  ]);
  c.fillRect(56, 836, 912, 300);

  // Shadows fall away from the lamp.
  shape("M556 1000C470 960 250 950 56 984V1096C240 1100 470 1080 560 1040Z", mix([6, 30, 82]));
  shape("M430 880C330 852 180 850 56 862V930C200 940 350 936 440 916Z", mix([0, 22, 66]));
  shape("M700 1010C760 980 900 970 968 978V1030C880 1050 760 1052 700 1040Z", mix([0, 8, 34]));

  // Lamp: foot, stem, shade.
  shape(
    "M612 900C612 872 668 858 738 858S864 872 864 900V914C864 940 808 952 738 952S612 940 612 914Z",
    across(612, 0, 864, 0, [
      [0, [20, 96, 62]],
      [0.34, [10, 62, 0]],
      [0.6, [10, 88, 10]],
      [1, [20, 100, 70]],
    ]),
  );
  shape(
    "M716 440H760V888C760 898 716 898 716 888Z",
    across(716, 0, 760, 0, [
      [0, [10, 90, 50]],
      [0.4, [6, 40, 0]],
      [1, [20, 100, 60]],
    ]),
  );
  shape("M458 440C470 470 590 486 738 486S1006 470 1018 440Z", mix([30, 0, 0]));
  shape(
    "M456 446C456 262 570 148 738 148S1020 262 1020 446C1020 466 898 478 738 478S456 466 456 446Z",
    around(
      738,
      400,
      400,
      [
        [0, [18, 30, 0]],
        [0.28, [16, 72, 0]],
        [0.62, [14, 96, 12]],
        [1, [10, 100, 74]],
      ],
      650,
      262,
    ),
  );
  shape(
    "M480 452C520 470 620 478 738 478S956 470 996 452C950 440 840 432 738 432S520 440 480 452Z",
    mix([26, 0, 0]),
  );

  // Jug: handle first, then the body.
  c.lineCap = "round";
  c.lineWidth = 46;
  c.strokeStyle = across(130, 0, 300, 0, [
    [0, [0, 14, 96]],
    [1, [0, 0, 62]],
  ]);
  c.stroke(new Path2D("M268 548C160 520 128 610 168 680C196 728 232 752 262 758"));
  shape(
    "M262 470C300 484 420 486 488 452C498 446 506 456 500 468C480 508 470 540 484 590C500 646 546 690 546 774C546 868 484 920 384 920S222 868 222 774C222 690 266 646 276 590C284 540 276 508 252 482C246 474 252 466 262 470Z",
    across(222, 0, 560, 0, [
      [0, [0, 18, 100]],
      [0.32, [0, 4, 84]],
      [0.66, [0, 0, 40]],
      [0.84, [10, 0, 5]],
      [1, [14, 0, 26]],
    ]),
  );
  shape(
    "M252 474C300 492 440 490 498 456C480 480 430 500 372 502S270 494 252 474Z",
    mix([0, 26, 100]),
  );
  // Two brushed bands on the belly.
  shape("M225 748C300 776 470 776 543 748L546 776C470 806 296 806 222 776Z", mix([0, 88, 34]));
  shape("M224 806C300 834 470 834 545 806L541 822C468 850 300 850 228 822Z", mix([0, 88, 34]));

  // Pear, in front.
  c.lineWidth = 15;
  c.strokeStyle = mix([40, 60, 96]);
  c.stroke(new Path2D("M590 704C588 676 594 652 616 632"));
  shape(
    "M590 700C632 700 652 734 656 780C662 838 722 868 722 956C722 1040 664 1084 588 1084S452 1040 452 956C452 868 520 838 526 780C530 734 550 700 590 700Z",
    around(
      588,
      920,
      250,
      [
        [0, [34, 0, 0]],
        [0.22, [92, 0, 0]],
        [0.55, [100, 22, 6]],
        [0.8, [100, 34, 38]],
        [1, [100, 40, 76]],
      ],
      644,
      900,
    ),
  );
  c.restore();

  // Margin: a step wedge like the ones printers use, register marks, and the job number.
  for (let i = 0; i < 10; i++) {
    for (const [row, plate] of [
      [0, 0],
      [1, 1],
      [2, 2],
    ]) {
      const v: Mix = [0, 0, 0];
      v[plate] = 100 - i * 10;
      c.fillStyle = mix(v);
      c.fillRect(56 + i * 34, 1164 + row * 26, 34, 26);
    }
  }
  c.strokeStyle = mix([100, 100, 100]);
  c.lineWidth = 3;
  c.lineCap = "butt";
  for (const [x, y] of [
    [512, 28],
    [28, 596],
    [996, 596],
    [934, 1204],
  ]) {
    c.beginPath();
    c.arc(x, y, 9, 0, 7);
    c.moveTo(x - 18, y);
    c.lineTo(x + 18, y);
    c.moveTo(x, y - 18);
    c.lineTo(x, y + 18);
    c.stroke();
  }
  return c;
}

/** A coarse copy of the separations for the readouts: values from 0 to 1. */
export function sampler(c: CanvasRenderingContext2D) {
  const w = 64;
  const h = 80;
  const px = c.getImageData(0, 0, TEX_W, TEX_H).data;
  const at = (x: number, y: number, plate: number) => {
    const i = Math.min(TEX_H - 1, Math.max(0, y | 0)) * TEX_W + Math.min(TEX_W - 1, x | 0);
    return px[i * 4 + plate] / 255;
  };
  const step = TEX_W / w;
  return {
    /** Ink in a small patch around a point given in sheet widths. */
    patch(x: number, y: number, plate: number) {
      if (x < 0 || x > 1) return 0;
      let sum = 0;
      for (let j = -1; j <= 1; j++)
        for (let i = -1; i <= 1; i++) sum += at(x * TEX_W + i * 8, y * TEX_W + j * 8, plate);
      return sum / 9;
    },
    /** How much of the paper no ink touches, with each plate slid right by off sheet widths. */
    bare(off: number[]) {
      let sum = 0;
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          let open = 1;
          for (let k = 0; k < 3; k++) {
            const from = (x + 0.5) * step - off[k] * TEX_W;
            if (from >= 0) open *= 1 - at(from, (y + 0.5) * step, k);
          }
          sum += open;
        }
      return sum / (w * h);
    },
  };
}
