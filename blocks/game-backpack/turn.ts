import s from "./game-backpack.module.css";

const STRIPS = 12;
const TIME = 1050;

const copy = (page: HTMLElement) => {
  const clone = page.cloneNode(true) as HTMLElement;
  clone.removeAttribute("id");
  for (const el of clone.querySelectorAll("[id]")) el.removeAttribute("id");
  return clone;
};

/**
 * Turns a page over the wire. The sheet is cut into upright strips that hang on each other, so it
 * bends as it goes, passes over the rings and slips in under the pad.
 */
export function turnPage(book: HTMLElement, sheet: HTMLElement, under: HTMLElement | null) {
  const { offsetWidth: width, offsetHeight: height, offsetLeft: left, offsetTop: top } = sheet;
  const flat = document.createElement("div");
  const stage = document.createElement("div");
  for (const el of [flat, stage]) {
    el.setAttribute("aria-hidden", "true");
    el.inert = true;
    Object.assign(el.style, {
      left: `${left}px`,
      top: `${top}px`,
      width: `${width}px`,
      height: `${height}px`,
    });
  }
  stage.className = s.stage;
  flat.className = s.under;

  const w = width / STRIPS;
  const strips: { el: HTMLElement; shade: HTMLElement }[] = [];
  let parent: HTMLElement = stage;
  for (let i = 0; i < STRIPS; i++) {
    const el = document.createElement("div");
    const face = document.createElement("div");
    const back = document.createElement("div");
    const shade = document.createElement("div");
    el.className = s.strip;
    face.className = s.face;
    back.className = s.back;
    shade.className = s.shade;
    Object.assign(el.style, {
      left: i ? `${w}px` : "0",
      width: `${w + 0.6}px`,
      height: `${height}px`,
    });
    const page = copy(sheet);
    Object.assign(page.style, {
      position: "absolute",
      inset: "auto",
      top: "0",
      left: `${-i * w}px`,
      width: `${width}px`,
      height: `${height}px`,
    });
    face.append(page, shade);
    el.append(face, back);
    parent.append(el);
    parent = el;
    strips.push({ el, shade });
  }
  if (under) {
    const page = copy(under);
    Object.assign(page.style, { position: "absolute", inset: "0", width: "100%", height: "100%" });
    flat.append(page);
    book.append(flat);
  }
  book.append(stage);

  const back = under !== null;
  let frame = 0;
  let over = false;
  const pose = (t: number) => {
    const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
    const total = -344 * e;
    const bend = -Math.sin(Math.PI * Math.min(1, t * 1.25)) * 6.5;
    let sum = 0;
    const dark = (deg: number) => Math.abs(Math.sin((deg * Math.PI) / 180)) * 0.4;
    strips.forEach(({ el, shade }, i) => {
      const angle = i ? bend * (1 - i / STRIPS) * 1.2 : total;
      const next = bend * (1 - (i + 1) / STRIPS) * 1.2;
      sum += angle;
      el.style.transform = `rotateY(${angle}deg)`;
      // Shade runs from half-way to the last strip to half-way to the next, so the bend looks round.
      const from = dark(sum - (i ? angle / 2 : 0));
      const to = dark(sum + next / 2);
      shade.style.background = `linear-gradient(90deg, rgb(var(--bp-dark) / ${from}), rgb(var(--bp-dark) / ${to}))`;
    });
    stage.style.zIndex = total < -178 ? "-1" : "4";
  };
  const stop = () => {
    if (over) return;
    over = true;
    cancelAnimationFrame(frame);
    stage.remove();
    flat.remove();
  };
  pose(back ? 1 : 0);
  let began = 0;
  const run = (now: number) => {
    began ||= now;
    const t = Math.min(1, (now - began) / TIME);
    pose(back ? 1 - t : t);
    if (t < 1) frame = requestAnimationFrame(run);
    else stop();
  };
  frame = requestAnimationFrame(run);
  return stop;
}
