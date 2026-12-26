/*
 * The painter's bench. A doll's skin is one picture that is wrapped around it: its middle looks at
 * you, its left and right edge meet at the back. `at` puts the brush somewhere on the wood and
 * makes one unit there as long as one unit of the doll, so a circle stays a circle.
 */
import type { ColourId, HeroId } from "./heroes";
import type { Outline } from "./lathe";

export type Colours = Record<ColourId, string>;
type C = CanvasRenderingContext2D;

export const SKIN = { w: 1792, h: 1152 };

/** Main colour, pattern, and small things, for each colour the player can choose. */
const mixes: Record<ColourId, [ColourId, ColourId, ColourId]> = {
  ultramarine: ["ultramarine", "cream", "rose"],
  mint: ["mint", "cherry", "cream"],
  rose: ["rose", "ultramarine", "cream"],
  cherry: ["cherry", "rose", "mint"],
  cream: ["cream", "ultramarine", "rose"],
};

const ink = "#2a0a1a";
const TAU = Math.PI * 2;

export function paintSkin(
  canvas: HTMLCanvasElement,
  id: HeroId,
  colour: ColourId,
  line: Outline,
  p: Colours,
) {
  const c = canvas.getContext("2d");
  if (!c) return;
  const { w, h } = SKIN;
  canvas.width = w;
  canvas.height = h;
  const [a, b, d] = mixes[colour].map((k) => p[k]);
  const orange = "#ff9a2e";

  /** Where a height is found on the outline. */
  const find = (y: number) => {
    let i = line.points.findIndex((q, n) => n > 0 && q[1] >= y);
    if (i < 1) i = line.points.length - 1;
    const [r0, y0] = line.points[i - 1];
    const [r1, y1] = line.points[i];
    const f = y1 === y0 ? 0 : (y - y0) / (y1 - y0);
    return { r: r0 + (r1 - r0) * f, s: line.at[i - 1] + (line.at[i] - line.at[i - 1]) * f };
  };
  const down = (y: number) => h - (find(y).s / line.length) * h;
  /** Paint at an angle (in turns, 0 is the front) and a height, in units of the doll, y upwards. */
  const at = (turn: number, y: number, draw: (c: C) => void) => {
    const { r } = find(y);
    for (const k of [-1, 0, 1]) {
      c.save();
      c.translate((0.5 + turn + k) * w, down(y));
      c.scale(w / (TAU * Math.max(r, 0.1)), -h / line.length);
      draw(c);
      c.restore();
    }
  };
  const band = (from: number, to: number, fill: string) => {
    c.fillStyle = fill;
    c.fillRect(0, down(to), w, down(from) - down(to) + 1);
  };
  const dot = (g: C, x: number, y: number, r: number, fill: string, ry = r) => {
    g.fillStyle = fill;
    g.beginPath();
    g.ellipse(x, y, r, ry, 0, 0, TAU);
    g.fill();
  };
  const path = (g: C, fill: string, draw: (g: C) => void) => {
    g.fillStyle = fill;
    g.beginPath();
    draw(g);
    g.fill();
  };
  const stroke = (g: C, colour: string, width: number, draw: (g: C) => void) => {
    g.strokeStyle = colour;
    g.lineWidth = width;
    g.lineCap = "round";
    g.lineJoin = "round";
    g.beginPath();
    draw(g);
    g.stroke();
  };
  const around = (n: number, y: number, draw: (g: C, i: number) => void, shift = 0) => {
    for (let i = 0; i < n; i++) at((i + shift) / n - 0.5, y, (g) => draw(g, i));
  };
  /** Two eyes with a spark of light, and cheeks. */
  const eyes = (y: number, x: number, r: number, cheek?: string) =>
    at(0, y, (g) => {
      for (const s of [-1, 1]) {
        if (cheek) dot(g, s * (x + 0.13), -0.17, 0.085, cheek);
        dot(g, s * x, 0, r, ink, r * 1.12);
        dot(g, s * x - r * 0.3, r * 0.42, r * 0.33, "#fff");
      }
    });
  /** An arm that comes round from the side and ends in a paw. */
  const arms = (sleeve: string, paw: string, y: number, reach: number) =>
    at(0, y, (g) => {
      for (const s of [-1, 1]) {
        stroke(g, sleeve, 0.2, (k) => {
          k.moveTo(s * 0.74, 0.3);
          k.bezierCurveTo(s * 0.98, 0.1, s * 0.86, -0.04, s * reach, -0.02);
        });
        dot(g, s * (reach - 0.07), -0.015, 0.115, paw);
      }
    });

  c.fillStyle = a;
  c.fillRect(0, 0, w, h);
  c.fillStyle = b;
  c.fillRect(0, down(0.05), w, h);

  if (id === "bram") {
    band(1.45, 2.09, "#f4e4d0");
    band(2.075, 3, "#fff6e8");
    /* Folds of the hat. */
    around(16, 2.4, (g) =>
      stroke(g, "#ecd3b6", 0.022, (k) => {
        k.moveTo(0, -0.12);
        k.lineTo(0, 0.16);
      }),
    );
    band(2.1, 2.19, d);
    /* Grain: ears of wheat all the way round. */
    for (const [n, y] of [
      [12, 0.3],
      [12, 0.72],
    ])
      around(
        n,
        y,
        (g) => {
          stroke(g, b, 0.018, (k) => {
            k.moveTo(0, -0.17);
            k.lineTo(0, 0.12);
          });
          for (let i = 0; i < 3; i++)
            for (const s of [-1, 1])
              path(g, b, (k) =>
                k.ellipse(s * 0.045, -0.05 + i * 0.075, 0.026, 0.048, s * -0.5, 0, TAU),
              );
          path(g, b, (k) => k.ellipse(0, 0.175, 0.026, 0.05, 0, 0, TAU));
        },
        y > 0.5 ? 0.5 : 0,
      );
    /* Apron. */
    at(0, 0.7, (g) => {
      path(g, "#fff6e8", (k) => {
        k.moveTo(-0.5, 0.6);
        k.lineTo(0.5, 0.6);
        k.bezierCurveTo(0.78, 0.1, 0.72, -0.5, 0, -0.52);
        k.bezierCurveTo(-0.72, -0.5, -0.78, 0.1, -0.5, 0.6);
      });
      for (let i = -3; i <= 3; i++)
        dot(g, i * 0.13, -0.33 + Math.abs(i) * Math.abs(i) * 0.013, 0.028, d);
    });
    arms(a, ink, 0.98, 0.37);
    at(0, 0.98, (g) => {
      path(g, orange, (k) => k.ellipse(0, 0.0, 0.31, 0.19, 0, 0, TAU));
      path(g, "#e06f14", (k) => k.ellipse(0, -0.075, 0.24, 0.085, 0, 0, TAU));
      path(g, orange, (k) => k.ellipse(0, -0.02, 0.29, 0.13, 0, 0, TAU));
      for (const x of [-0.13, 0, 0.13])
        stroke(g, "#fff1dc", 0.036, (k) => {
          k.moveTo(x - 0.035, -0.05);
          k.lineTo(x + 0.035, 0.09);
        });
    });
    /* The badger's two stripes. */
    at(0, 1.8, (g) => {
      for (const s of [-1, 1])
        path(g, ink, (k) => {
          k.moveTo(s * 0.13, 0.32);
          k.bezierCurveTo(s * 0.1, 0.1, s * 0.12, -0.06, s * 0.2, -0.28);
          k.bezierCurveTo(s * 0.33, -0.26, s * 0.42, -0.1, s * 0.4, 0.32);
        });
      for (const s of [-1, 1]) {
        dot(g, s * 0.25, 0.02, 0.075, "#fff", 0.082);
        dot(g, s * 0.235, 0.015, 0.052, ink, 0.06);
        dot(g, s * 0.235 - 0.018, 0.04, 0.018, "#fff");
      }
    });
    at(0, 1.6, (g) =>
      stroke(g, ink, 0.022, (k) => {
        k.moveTo(-0.09, 0);
        k.quadraticCurveTo(-0.04, -0.05, 0, -0.005);
        k.quadraticCurveTo(0.04, -0.05, 0.09, 0);
      }),
    );
  }

  if (id === "pearl") {
    const fur = "#a35a3c";
    band(1.55, 3, fur);
    band(1.42, 1.555, d);
    /* Waves up to the waist. */
    [0.17, 0.35, 0.53, 0.71, 0.89].forEach((y, i) => {
      at(0, y, (g) =>
        stroke(g, i % 2 ? d : b, 0.06, (k) => {
          const half = Math.PI * find(y).r;
          for (let n = 0; n <= 160; n++)
            k.lineTo(
              (n / 80 - 1) * half,
              Math.cos((n / 160) * TAU * 10 + (i % 2) * Math.PI) * 0.055,
            );
        }),
      );
    });
    at(0, 0.8, (g) => dot(g, 0, 0, 0.5, a, 0.42));
    around(10, 1.2, (g) => dot(g, 0, 0, 0.035, d), 0.5);
    arms(b, fur, 0.92, 0.34);
    /* The key at last. */
    at(0, 0.92, (g) => {
      g.rotate(-0.5);
      stroke(g, orange, 0.06, (k) => k.arc(-0.13, 0, 0.09, 0, TAU));
      stroke(g, orange, 0.06, (k) => {
        k.moveTo(-0.03, 0);
        k.lineTo(0.27, 0);
        k.moveTo(0.26, 0);
        k.lineTo(0.26, -0.09);
        k.moveTo(0.16, 0);
        k.lineTo(0.16, -0.07);
      });
    });
    at(0, 1.76, (g) => {
      path(g, "#f8dcc0", (k) => {
        k.ellipse(-0.115, -0.06, 0.16, 0.135, 0, 0, TAU);
        k.ellipse(0.115, -0.06, 0.16, 0.135, 0, 0, TAU);
      });
      for (const s of [-1, 1])
        for (const [x, y] of [
          [0.13, -0.05],
          [0.19, -0.02],
          [0.18, -0.09],
        ])
          dot(g, s * x, y, 0.012, fur);
      stroke(g, ink, 0.02, (k) => {
        k.moveTo(-0.08, -0.12);
        k.quadraticCurveTo(-0.03, -0.16, 0, -0.1);
        k.quadraticCurveTo(0.03, -0.16, 0.08, -0.12);
      });
    });
    eyes(1.88, 0.25, 0.062);
    /* Goggles pushed up. */
    band(2.09, 2.13, b);
    at(0, 2.11, (g) => {
      for (const s of [-1, 1]) {
        dot(g, s * 0.17, 0, 0.145, b, 0.115);
        dot(g, s * 0.17, 0, 0.1, p.mint, 0.075);
        stroke(g, "#fff", 0.022, (k) => {
          k.moveTo(s * 0.17 - 0.05, 0.0);
          k.lineTo(s * 0.17 - 0.01, 0.04);
        });
      }
    });
  }

  if (id === "juno") {
    const down1 = "#b98aa2";
    band(1.45, 2.05, down1);
    band(2.05, 3, a);
    band(2.12, 2.2, d);
    at(0, 2.27, (g) => {
      path(g, orange, (k) => {
        k.moveTo(-0.1, 0.055);
        k.lineTo(0.1, 0.055);
        k.lineTo(0.1, -0.075);
        k.lineTo(-0.1, -0.075);
      });
      stroke(g, ink, 0.016, (k) => {
        k.moveTo(-0.09, 0.045);
        k.lineTo(0, -0.02);
        k.lineTo(0.09, 0.045);
      });
    });
    /* Feathers in rows. */
    [0.2, 0.36, 0.52, 0.68, 0.84].forEach((y, i) => {
      around(
        14,
        y,
        (g) =>
          path(g, i % 2 ? b : `color-mix(in oklab, ${b}, ${a} 45%)`, (k) => {
            k.moveTo(-0.1, 0.08);
            k.lineTo(0.1, 0.08);
            k.quadraticCurveTo(0.1, -0.09, 0, -0.1);
            k.quadraticCurveTo(-0.1, -0.09, -0.1, 0.08);
          }),
        i % 2 ? 0.5 : 0,
      );
    });
    /* Wings that hold the letter. */
    at(0, 0.8, (g) => {
      for (const s of [-1, 1])
        path(g, a, (k) => {
          k.moveTo(s * 0.62, 0.62);
          k.bezierCurveTo(s * 1.28, 0.3, s * 1.2, -0.5, s * 0.66, -0.52);
          k.bezierCurveTo(s * 0.56, -0.3, s * 0.36, -0.22, s * 0.22, -0.06);
          k.bezierCurveTo(s * 0.3, 0.2, s * 0.5, 0.3, s * 0.62, 0.62);
        });
      for (const s of [-1, 1])
        for (const [x, y] of [
          [0.7, -0.3],
          [0.86, -0.16],
          [0.62, -0.1],
          [0.8, 0.06],
        ])
          dot(g, s * x, y, 0.036, d);
    });
    at(0, 0.86, (g) => {
      g.rotate(0.1);
      path(g, "#fff6e8", (k) => k.roundRect(-0.31, -0.2, 0.62, 0.42, 0.03));
      stroke(g, "#e3b98f", 0.02, (k) => {
        k.moveTo(-0.29, 0.2);
        k.lineTo(0, -0.01);
        k.lineTo(0.29, 0.2);
      });
      dot(g, 0, -0.02, 0.07, orange);
    });
    at(0, 1.82, (g) => {
      for (const s of [-1, 1]) {
        dot(g, s * 0.21, 0.0, 0.205, "#fff1dc", 0.2);
        dot(g, s * 0.2, 0.0, 0.125, orange);
        dot(g, s * 0.19, 0.0, 0.085, ink);
        dot(g, s * 0.19 - 0.03, 0.035, 0.03, "#fff");
      }
    });
    around(16, 1.5, (g) => dot(g, 0, 0, 0.034, "#fff1dc"));
  }

  if (id === "nell") {
    const fur = "#f1d3bf";
    band(1.45, 3, fur);
    /* Broad slanting stripes, for speed. */
    for (let i = 0; i < 12; i++) {
      const x = (i / 12) * w;
      const y0 = down(0.05);
      const y1 = down(1.45);
      const s = w / 12;
      for (const k of [-w, 0]) {
        c.fillStyle = i % 2 ? b : a;
        c.beginPath();
        c.moveTo(x + k, y0);
        c.lineTo(x + k + s, y0);
        c.lineTo(x + k + s * 2.6, y1);
        c.lineTo(x + k + s * 1.6, y1);
        c.fill();
      }
    }
    band(1.36, 1.46, d);
    at(0, 0.82, (g) => {
      path(g, "#fff6e8", (k) => k.roundRect(-0.42, -0.36, 0.84, 0.74, 0.1));
      for (const [x, y] of [
        [-0.35, 0.31],
        [0.35, 0.31],
        [-0.35, -0.29],
        [0.35, -0.29],
      ])
        dot(g, x, y, 0.03, b);
      /* Her number: one line, drawn like a track. */
      stroke(g, b, 0.105, (k) => {
        k.moveTo(-0.13, 0.19);
        k.lineTo(0.13, 0.19);
        k.quadraticCurveTo(-0.02, 0.0, -0.05, -0.2);
      });
    });
    at(0, 1.77, (g) => {
      path(g, "#fff6ee", (k) => {
        k.ellipse(-0.09, -0.08, 0.125, 0.1, 0, 0, TAU);
        k.ellipse(0.09, -0.08, 0.125, 0.1, 0, 0, TAU);
      });
      path(g, "#fff", (k) => k.roundRect(-0.045, -0.2, 0.09, 0.09, 0.02));
      stroke(g, ink, 0.018, (k) => {
        k.moveTo(-0.1, -0.1);
        k.quadraticCurveTo(-0.04, -0.14, 0, -0.08);
        k.quadraticCurveTo(0.04, -0.14, 0.1, -0.1);
      });
      stroke(g, "#d9a98f", 0.012, (k) => {
        k.moveTo(0, -0.115);
        k.lineTo(0, -0.19);
      });
    });
    eyes(1.88, 0.24, 0.066, "#f7a08e");
    band(2.07, 2.15, b);
    around(18, 2.11, (g) => dot(g, 0, 0, 0.02, d));
  }

  if (id === "tuck") {
    const fur = "#5b4660";
    band(1.45, 2.0, fur);
    band(1.995, 3, orange);
    around(
      3,
      2.3,
      (g) =>
        stroke(g, "#ffc27a", 0.05, (k) => {
          k.moveTo(0, -0.14);
          k.lineTo(0, 0.2);
        }),
      0.5,
    );
    /* Cut stones, set all round. */
    for (const [y, s] of [
      [0.26, 0],
      [0.62, 0.5],
    ])
      around(
        11,
        y,
        (g, i) => {
          const f = i % 2 ? b : d;
          path(g, f, (k) => {
            k.moveTo(0, 0.155);
            k.lineTo(0.13, 0.05);
            k.lineTo(0, -0.155);
            k.lineTo(-0.13, 0.05);
          });
          path(g, `color-mix(in oklab, ${f}, #fff 32%)`, (k) => {
            k.moveTo(0, 0.155);
            k.lineTo(0.13, 0.05);
            k.lineTo(0, 0.05);
          });
        },
        s,
      );
    /* Waistcoat with three buttons. */
    at(0, 0.7, (g) => {
      path(g, b, (k) => {
        k.moveTo(-0.55, 0.66);
        k.lineTo(0.55, 0.66);
        k.bezierCurveTo(0.7, 0.2, 0.62, -0.3, 0.12, -0.42);
        k.lineTo(0, -0.28);
        k.lineTo(-0.12, -0.42);
        k.bezierCurveTo(-0.62, -0.3, -0.7, 0.2, -0.55, 0.66);
      });
      path(g, "#fff6e8", (k) => {
        k.moveTo(-0.2, 0.7);
        k.lineTo(0.2, 0.7);
        k.lineTo(0, 0.38);
      });
      for (const y of [0.24, 0.02, -0.18]) dot(g, 0, y, 0.045, orange);
    });
    arms(b, "#f787ad", 1.0, 0.43);
    at(0, 0.98, (g) => {
      for (const s of [-1, 1])
        for (const i of [-1, 0, 1])
          path(g, "#fff1dc", (k) =>
            k.ellipse(
              s * (0.27 - Math.abs(i) * 0.01),
              i * 0.065,
              0.055,
              0.024,
              s * i * 0.3,
              0,
              TAU,
            ),
          );
    });
    /* Round glasses, eyes shut and quite happy. */
    at(0, 1.84, (g) => {
      for (const s of [-1, 1]) {
        dot(g, s * 0.235, 0, 0.15, "#8d7596");
        stroke(g, "#fff1dc", 0.028, (k) => k.arc(s * 0.235, 0, 0.15, 0, TAU));
        stroke(g, ink, 0.03, (k) => k.arc(s * 0.235, -0.05, 0.075, 0.35, Math.PI - 0.35));
      }
      stroke(g, "#fff1dc", 0.028, (k) => {
        k.moveTo(-0.085, 0.02);
        k.quadraticCurveTo(0, 0.05, 0.085, 0.02);
        k.moveTo(-0.385, 0.02);
        k.lineTo(-0.9, 0.06);
        k.moveTo(0.385, 0.02);
        k.lineTo(0.9, 0.06);
      });
    });
    at(0, 1.56, (g) =>
      stroke(g, "#f7b9c9", 0.022, (k) => k.arc(0, 0.045, 0.1, Math.PI + 0.5, -0.5)),
    );
  }

  if (id === "pip") {
    const fur = "#cbbad6";
    band(1.45, 2.23, fur);
    /* The thimble. */
    band(2.215, 3, "#ffd27a");
    band(2.215, 2.27, orange);
    for (const [y, n] of [
      [2.33, 12],
      [2.4, 12],
      [2.47, 12],
    ])
      around(n, y, (g) => dot(g, 0, 0, 0.022, "#e08a1e"), y === 2.4 ? 0.5 : 0);
    /* Big running stitches in two directions. */
    for (let row = 0; row < 4; row++)
      around(
        13,
        0.2 + row * 0.2,
        (g) =>
          stroke(g, row % 2 ? d : b, 0.034, (k) => {
            k.moveTo(-0.055, -0.055);
            k.lineTo(0.055, 0.055);
            k.moveTo(0.055, -0.055);
            k.lineTo(-0.055, 0.055);
          }),
        row % 2 ? 0.5 : 0,
      );
    /* A measuring tape round the neck. */
    band(1.33, 1.46, orange);
    around(32, 1.395, (g, i) =>
      stroke(g, ink, 0.013, (k) => {
        k.moveTo(0, 0.05);
        k.lineTo(0, i % 4 ? 0.015 : -0.03);
      }),
    );
    at(0, 0.98, (g) => {
      for (const s of [-1, 1]) {
        path(g, orange, (k) => {
          k.moveTo(s * 0.24, 0.42);
          k.lineTo(s * 0.4, 0.4);
          k.lineTo(s * 0.44, -0.24);
          k.lineTo(s * 0.29, -0.24);
        });
        for (let i = 0; i < 6; i++)
          stroke(g, ink, 0.013, (k) => {
            k.moveTo(s * (0.3 + i * -0.003), 0.3 - i * 0.09);
            k.lineTo(s * (i % 2 ? 0.34 : 0.37), 0.3 - i * 0.09);
          });
      }
    });
    arms(a, fur, 0.76, 0.42);
    /* One very large button. */
    at(0, 0.76, (g) => {
      dot(g, 0, 0, 0.31, d);
      dot(g, 0, 0, 0.25, `color-mix(in oklab, ${d}, #38091f 14%)`);
      dot(g, 0, 0, 0.225, d);
      for (const [x, y] of [
        [-0.07, 0.07],
        [0.07, 0.07],
        [-0.07, -0.07],
        [0.07, -0.07],
      ])
        dot(g, x, y, 0.036, ink);
      stroke(g, "#fff1dc", 0.026, (k) => {
        k.moveTo(-0.07, 0.07);
        k.lineTo(0.07, -0.07);
        k.moveTo(0.07, 0.07);
        k.lineTo(-0.07, -0.07);
      });
    });
    at(0, 1.74, (g) => {
      for (const s of [-1, 1])
        for (const y of [0.03, -0.03, -0.09])
          stroke(g, "#8f79a0", 0.011, (k) => {
            k.moveTo(s * 0.13, -0.04 + y * 0.4);
            k.lineTo(s * 0.4, y - 0.02);
          });
      stroke(g, ink, 0.02, (k) => {
        k.moveTo(-0.07, -0.11);
        k.quadraticCurveTo(0, -0.17, 0.07, -0.11);
      });
    });
    eyes(1.89, 0.23, 0.075, "#f79ab8");
  }
}
