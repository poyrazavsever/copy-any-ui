/*
 * The typesetter. Every letter has one number, 0 thin and narrow to 1 fat and wide, that sets its
 * weight and width axes. Widths and kerning are measured once for nine steps of that number, so
 * each line can be set by hand in every frame: what one letter gains, the rest of its line gives.
 */

const STEPS = 9;
const REST = 0.4;
/** Which words share a line, wide and narrow. */
const SETS = [
  [[0, 1], [2, 3], [4]],
  [[0], [1, 2], [3], [4]],
];
/** Shares of the height and the way to the right, for three places of the scroll. */
const PLACES = [
  {
    at: [0, 0.32, 0.68],
    size: [
      [1.02, 0.74, 1.12],
      [0.6, 1.3, 0.86],
      [1.3, 0.6, 0.86],
    ],
    push: [
      [0, 0.92, 0],
      [0.5, 0, 0.7],
      [0, 0.5, 0],
    ],
  },
  {
    at: [0, 0.32, 0.68],
    size: [
      [1.05, 0.66, 1.3, 0.9],
      [0.7, 1, 0.8, 1.1],
      [1.2, 0.7, 0.9, 1],
    ],
    push: [
      [0, 1, 0.12, 0.7],
      [0.6, 0, 1, 0],
      [0, 1, 0.3, 1],
    ],
  },
];
/** Heights above and below the baseline, in ems. */
const UP = 0.735;
const LOW = 0.5;
const DOWN = 0.2;

export const axes = (t: number) =>
  `"opsz" 220, "wdth" ${(87.5 + 25 * t).toFixed(2)}, "wght" ${(300 + 600 * t).toFixed(1)}`;

const ease = (t: number) => t * t * (3 - 2 * t);

export function setType(stage: HTMLElement) {
  const box = stage.querySelector<HTMLElement>("[data-lines]");
  const side = stage.querySelector<HTMLElement>("[data-side]");
  if (!box || !side) return;
  const words = [...box.children].filter((e) => e.tagName === "SPAN");
  const letters = words.flatMap((w, word) =>
    [...w.querySelectorAll<HTMLElement>("[data-letter]")].map((el) => ({
      el,
      word,
      char: el.textContent ?? "",
      t: REST,
      v: 0,
      x: 0,
      y: 0,
      drawn: -1,
    })),
  );
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let wide: Record<string, number[]> = {};
  /** From the top of a letter with no line height down to its baseline, in ems. */
  let drop = 0;
  let ready = false;
  let gone = false;
  let frame = 0;
  let last = 0;
  let seen = true;
  let room = { w: 0, h: 0, top: 0, pad: 0, foot: 0, side: 0, set: 0 };
  /** Where the weight is, in stage pixels, and where it wants to be. */
  const spot = { x: 0, y: 0, tx: 0, ty: 0, on: false };

  const measure = () => {
    const probe = document.createElement("span");
    probe.className = box.className;
    probe.style.cssText =
      "position:absolute;visibility:hidden;white-space:pre;font-size:1000px;letter-spacing:0;width:auto;inset:auto";
    stage.append(probe);
    const width = (text: string) => {
      probe.textContent = text;
      return probe.getBoundingClientRect().width / 1000;
    };
    const next: typeof wide = {};
    for (let n = 0; n < STEPS; n++) {
      probe.style.fontVariationSettings = axes(n / (STEPS - 1));
      const add = (k: string, v: number) => {
        next[k] ??= [];
        next[k][n] = v;
      };
      for (const l of letters) add(l.char, width(l.char));
      letters.forEach((l, i) => {
        const m = letters[i + 1];
        if (!m) return;
        // A pair minus its two letters is the kerning; between words there is a space too.
        const pair = l.char + (m.word === l.word ? "" : " ") + m.char;
        add(pair, width(pair) - width(l.char) - width(m.char));
      });
    }
    probe.textContent = "x";
    probe.style.lineHeight = "0";
    const mark = document.createElement("i");
    mark.style.cssText = "display:inline-block;width:0;height:0";
    probe.append(mark);
    drop = (mark.getBoundingClientRect().bottom - probe.getBoundingClientRect().top) / 1000;
    probe.remove();
    wide = next;
  };

  const look = (key: string, t: number) => {
    const at = Math.max(0, Math.min(1, t)) * (STEPS - 1);
    const n = Math.min(STEPS - 2, Math.floor(at));
    const row = wide[key];
    return row[n] + (row[n + 1] - row[n]) * (at - n);
  };

  type Letter = (typeof letters)[number];
  const joint = (a: Letter, b: Letter) => a.char + (a.word === b.word ? "" : " ") + b.char;
  const length = (line: Letter[], of: (l: Letter) => number) =>
    line.reduce((sum, l, i) => {
      const m = line[i + 1];
      return sum + look(l.char, of(l)) + (m ? look(joint(l, m), (of(l) + of(m)) / 2) : 0);
    }, 0);

  const fit = () => {
    const css = getComputedStyle(stage);
    const small = side.dataset.flow === "" || css.getPropertyValue("--set").trim() === "1";
    const px = (name: string) => Number.parseFloat(css.getPropertyValue(name));
    room = {
      w: stage.clientWidth,
      h: stage.clientHeight,
      top: px("--top"),
      pad: px("--pad"),
      foot: small ? side.offsetHeight + px("--under") + 34 : px("--foot"),
      side: small ? 0 : side.offsetWidth + 40,
      set: small ? 1 : 0,
    };
    if (!spot.on) {
      [spot.tx, spot.ty] = home();
      if (!ready) [spot.x, spot.y] = [spot.tx, spot.ty];
    }
    wake();
  };

  /** Nobody there: the weight waits in the middle of the headline. */
  const home = () => (room.set ? [room.w * 0.36, room.h * 0.42] : [room.w * 0.36, room.h * 0.74]);

  const step = (now: number) => {
    const dt = Math.min(0.034, (now - last) / 1000 || 0.016);
    last = now;
    const still = calm.matches;
    const { w, h, top, pad, foot, set } = room;
    const place = PLACES[set];
    const lines = SETS[set].map((g) => letters.filter((l) => g.includes(l.word)));

    // How far the next section has come up over this one.
    const p = still
      ? 0
      : Math.max(0, Math.min(1, -(stage.parentElement?.getBoundingClientRect().top ?? 0) / h));
    const a = p < place.at[1] ? 0 : 1;
    const f = ease(Math.min(1, (p - place.at[a]) / (place.at[a + 1] - place.at[a])));
    const mix = (v: number[][]) => v[a].map((n, i) => n + (v[a + 1][i] - n) * f);
    const share = mix(place.size);
    const push = mix(place.push);

    // Sizes: as high as the free space, but no line wider than the page.
    const high =
      Math.max(h * (1 - p), h * 0.56) - top - (foot + (pad * 0.6 - foot) * Math.min(1, p * 3));
    const ems = lines.map((l) => length(l, () => REST));
    const under = lines.map((l) => (l.some((c) => "gyp".includes(c.char)) ? DOWN : 0.03));
    const over = lines.map((l) => (l.some((c) => /[bdfhkltT]/.test(c.char)) ? UP : LOW));
    const need = share.reduce(
      (n, k, i) => n + k * (over[i] + (i < share.length - 1 ? under[i] : 0.02)),
      0,
    );
    const free = w - pad * 2;
    const sizes = share.map((k, i) => {
      const cap = i === share.length - 1 ? free - room.side * (1 - Math.min(1, p * 2)) : free;
      return Math.min((k * high) / need, cap / ems[i]);
    });
    const used = sizes.reduce(
      (n, k, i) => n + k * (over[i] + (i < sizes.length - 1 ? under[i] : 0.02)),
      0,
    );
    const slack = Math.max(0, high - used) / Math.max(1, sizes.length - 1);

    const k = 1 - Math.exp(-dt * 11);
    spot.x += (spot.tx - spot.x) * (still ? 1 : k);
    spot.y += (spot.ty - spot.y) * (still ? 1 : k);
    let busy = Math.abs(spot.tx - spot.x) + Math.abs(spot.ty - spot.y) > 0.4;

    const reach = Math.max(120, w * (set ? 0.34 : 0.17));
    let y = top;
    lines.forEach((line, n) => {
      const size = sizes[n];
      y += over[n] * size;
      const pull = line.map((l) => {
        const dx = (l.x - spot.x) / reach;
        const dy = (y - size * 0.3 - spot.y) / (reach * 1.15);
        return still ? 0 : Math.exp(-(dx * dx + dy * dy)) * 0.95;
      });
      // Everybody gives a little until the line is as long as it was.
      const goal = (give: number) => (l: Letter) =>
        Math.max(0, Math.min(1, REST + pull[line.indexOf(l)] - give));
      let lo = 0;
      let hi = 1;
      for (let i = 0; i < 12; i++) {
        const mid = (lo + hi) / 2;
        if (length(line, goal(mid)) > ems[n]) lo = mid;
        else hi = mid;
      }
      const to = goal(hi);
      for (const l of line) {
        const want = to(l);
        if (still || !ready) {
          l.t = want;
          l.v = 0;
        } else
          for (let i = 0; i < 2; i++) {
            l.v += ((want - l.t) * 190 - l.v * 17) * (dt / 2);
            l.t += l.v * (dt / 2);
          }
        if (Math.abs(want - l.t) > 0.0015 || Math.abs(l.v) > 0.01) busy = true;
        else l.t = want;
      }
      const of = (l: Letter) => l.t;
      // Left over from the springs: shared out on both sides.
      let x =
        pad +
        push[n] * Math.max(0, (n === lines.length - 1 ? free - room.side : free) - ems[n] * size);
      x += ((ems[n] - length(line, of)) * size) / 2;
      line.forEach((l, i) => {
        const cw = look(l.char, l.t) * size;
        const t = Math.round(Math.max(0, Math.min(1, l.t)) * 400) / 400;
        if (t !== l.drawn) {
          l.drawn = t;
          l.el.style.fontVariationSettings = axes(t);
        }
        l.el.style.fontSize = `${size.toFixed(2)}px`;
        l.el.style.transform = `translate(${x.toFixed(2)}px, ${(y - drop * size).toFixed(2)}px)`;
        l.x = x + cw / 2;
        l.y = y;
        x += cw;
        const m = line[i + 1];
        if (m) x += look(joint(l, m), (l.t + m.t) / 2) * size;
      });
      y += under[n] * size + slack;
    });
    if (!ready) {
      ready = true;
      box.dataset.set = "";
      // The first pass only knew where the letters were not yet.
      busy = true;
    }
    frame = busy && seen ? requestAnimationFrame(step) : 0;
  };

  const wake = () => {
    if (frame || gone || !seen || !wide.T) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };

  const point = (e: PointerEvent) => {
    const r = stage.getBoundingClientRect();
    spot.on = true;
    spot.tx = e.clientX - r.left;
    spot.ty = e.clientY - r.top;
    wake();
  };
  const leave = () => {
    spot.on = false;
    [spot.tx, spot.ty] = home();
    wake();
  };

  const start = () => {
    if (gone) return;
    measure();
    fit();
  };
  // Every step of the axes comes from one file, so one load is enough.
  document.fonts.load(`400 100px ${getComputedStyle(box).fontFamily}`, "Take").then(start, start);
  const sizeEye = new ResizeObserver(() => wide.T && fit());
  sizeEye.observe(stage);
  sizeEye.observe(side);
  const eye = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    wake();
  });
  eye.observe(stage);
  stage.addEventListener("pointermove", point);
  stage.addEventListener("pointerdown", point);
  stage.addEventListener("pointerleave", leave);
  addEventListener("scroll", wake, { passive: true });
  return () => {
    gone = true;
    cancelAnimationFrame(frame);
    sizeEye.disconnect();
    eye.disconnect();
    stage.removeEventListener("pointermove", point);
    stage.removeEventListener("pointerdown", point);
    stage.removeEventListener("pointerleave", leave);
    removeEventListener("scroll", wake);
    delete box.dataset.set;
    for (const l of letters) l.el.removeAttribute("style");
  };
}
