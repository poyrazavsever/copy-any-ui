import s from "./saas-invoices.module.css";

/** When the letter is closed and starts to travel, and how long the trip takes. */
const CLOSED = 760;
const TRIP = 640;
const CREASE = "cubic-bezier(0.55, 0, 0.25, 1)";
const GLIDE = "cubic-bezier(0.6, 0, 0.12, 1)";

const box = (className: string | undefined, parent?: HTMLElement) => {
  const el = document.createElement("div");
  el.className = className ?? "";
  parent?.append(el);
  return el;
};

/** A picture of the sheet as it is now: same look, but no names or ids that could disturb the form. */
function copyOf(sheet: HTMLElement) {
  const copy = sheet.cloneNode(true) as HTMLElement;
  const values = sheet.querySelectorAll("input");
  copy.querySelectorAll("input").forEach((input, i) => {
    input.removeAttribute("name");
    input.removeAttribute("id");
    input.tabIndex = -1;
    input.value = values[i]?.value ?? "";
    input.checked = values[i]?.checked ?? false;
  });
  return copy;
}

/**
 * Folds a copy of the sheet in three like a letter, then lets it glide into the first row of the list.
 * Call it before the state changes; call the result once the new row is in the page.
 * What that returns stops the motion at once and leaves everything in its final place.
 */
export function foldInto(
  stage: HTMLElement | null,
  layer: HTMLElement | null,
  sheet: HTMLElement | null,
): (list: HTMLElement) => () => void {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!stage || !layer || !sheet) return () => () => {};

  const from = sheet.getBoundingClientRect();
  const origin = stage.getBoundingClientRect();
  const x = from.left - origin.left;
  const y = from.top - origin.top;
  const third = from.height / 3;
  const copies = still ? [] : [0, 1, 2].map(() => copyOf(sheet));

  return (list) => {
    const rows = [...list.children] as HTMLElement[];
    const row = rows[0];
    if (!row) return () => {};
    const seat = row.getBoundingClientRect();

    // On small screens the list is below the thumb: bring the landing place into view.
    const below = seat.bottom + 150 - innerHeight;
    if (below > 0) scrollBy({ top: below, behavior: still ? "auto" : "smooth" });
    if (still) return () => {};

    const running: Animation[] = [];
    const play = (el: Element, frames: Keyframe[], options: KeyframeAnimationOptions) => {
      const a = el.animate(frames, { fill: "both", ...options });
      running.push(a);
      return a;
    };

    const paper = box(s.paper, layer);
    paper.style.cssText = `left:${x}px;top:${y}px;width:${from.width}px;height:${from.height}px`;
    const panels = copies.map((copy, i) => {
      const panel = box(s.panel, paper);
      panel.style.cssText = `top:${i * third}px;height:${third}px;z-index:${i === 0 ? 1 : 0};transform-origin:50% ${i === 0 ? "100%" : "0"}`;
      const front = box(s.front, panel);
      copy.style.cssText = `position:absolute;top:${-i * third}px;left:0;width:${from.width}px;height:${from.height}px;margin:0`;
      front.append(copy);
      const back = box(s.back, panel);
      return { panel, shade: box(s.shade, front), dusk: box(s.shade, back) };
    });
    const [top, middle, bottom] = panels;
    if (top && middle && bottom) {
      play(
        bottom.panel,
        [{ transform: "rotateX(0deg)" }, { transform: "rotateX(180deg) translateZ(-1px)" }],
        { duration: 440, easing: CREASE },
      );
      play(
        top.panel,
        [{ transform: "rotateX(0deg)" }, { transform: "rotateX(-180deg) translateZ(-2px)" }],
        { duration: 460, delay: CLOSED - 460, easing: CREASE },
      );
      for (const { shade } of [bottom, middle]) {
        play(shade, [{ opacity: 0 }, { opacity: 0.16 }], { duration: 440 });
      }
      play(top.shade, [{ opacity: 0 }, { opacity: 0.12 }], { duration: 460, delay: CLOSED - 460 });
    }
    // The outside of a flap is darkest when it stands up and clears as it lies down.
    play(bottom.dusk, [{ opacity: 0.22 }, { opacity: 0 }], { duration: 440, easing: CREASE });
    play(top.dusk, [{ opacity: 0.22 }, { opacity: 0 }], {
      duration: 460,
      delay: CLOSED - 460,
      easing: CREASE,
    });
    play(paper, [{ opacity: 1 }, { opacity: 0 }], { duration: 1, delay: CLOSED });

    // The closed letter is a copy of the row itself, so the landing has no visible swap.
    const strip = box(s.strip, layer);
    const label = row.cloneNode(true) as HTMLElement;
    strip.append(label);
    play(strip, [{ opacity: 0 }, { opacity: 1 }], { duration: 1, delay: CLOSED - 1 });
    play(label, [{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: CLOSED + 40 });
    const trip = play(
      strip,
      [
        {
          transform: `translate(${x}px, ${y + third}px)`,
          width: `${from.width}px`,
          height: `${third}px`,
        },
        {
          transform: `translate(${seat.left - origin.left}px, ${seat.top - origin.top}px)`,
          width: `${seat.width}px`,
          height: `${seat.height}px`,
        },
      ],
      { duration: TRIP, delay: CLOSED, easing: GLIDE },
    );

    const step = (rows[1]?.getBoundingClientRect().top ?? seat.bottom) - seat.top;
    rows.forEach((el, i) => {
      if (i === 0) play(el, [{ opacity: 0 }, { opacity: 0 }], { duration: CLOSED + TRIP });
      else {
        play(el, [{ transform: `translateY(${-step}px)` }, { transform: "none" }], {
          duration: 520,
          delay: CLOSED + 40,
          easing: GLIDE,
        });
      }
    });
    play(
      sheet,
      [
        { opacity: 0, transform: "translateY(28px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 520, delay: CLOSED + 260, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
    );

    let over = false;
    const end = () => {
      if (over) return;
      over = true;
      for (const a of running) a.cancel();
      paper.remove();
      strip.remove();
    };
    trip.onfinish = () => {
      // The sheet may still be settling: hand over the row, let the rest play out.
      Promise.allSettled(running.map((a) => a.finished)).then(end);
    };
    return end;
  };
}
