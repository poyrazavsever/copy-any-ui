/** The way of a thing into the slot, and of the paper out of it. All plain Web Animations. */

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

const done = (a: Animation) => a.finished.catch(() => undefined);

/** Lifts every thing on the counter over the slot and lets it in, one after another. */
export async function intoSlot(stage: HTMLElement) {
  const slot = stage.getBoundingClientRect();
  const things = [...stage.querySelectorAll<HTMLElement | SVGElement>("[data-goes]")];
  await Promise.all(
    things.map((el, i) => {
      const kind = el.dataset.goes;
      const style = getComputedStyle(el);
      const was = style.transform === "none" ? "" : style.transform;
      const box = el.getBoundingClientRect();
      const [w, h] = [Number.parseFloat(style.width), Number.parseFloat(style.height)];
      const dx = (slot.left + slot.right) / 2 - (box.left + box.right) / 2;
      const middle = slot.bottom - (box.top + box.bottom) / 2;
      const delay = i * 190;
      if (kind === "phone") {
        // It bows to the button, stays a moment and steps aside.
        const near = middle - h / 2 + 34;
        return done(
          el.animate(
            [
              { transform: "none", opacity: 1, easing: "cubic-bezier(.4,0,.2,1)" },
              {
                transform: `translate(${dx}px,${near}px) perspective(900px) rotateX(-24deg)`,
                offset: 0.34,
                easing: "ease-in-out",
              },
              {
                transform: `translate(${dx}px,${near - 4}px) perspective(900px) rotateX(-22deg)`,
                opacity: 1,
                offset: 0.66,
                easing: "cubic-bezier(.5,0,.8,.4)",
              },
              { transform: `translate(${dx + 60}px,${near - 60}px) rotate(8deg)`, opacity: 0 },
            ],
            { duration: 2100, fill: "forwards" },
          ),
        );
      }
      const turned = kind === "coin" ? 0 : 90;
      const half = (turned ? w : h) / 2;
      const over = middle - half - 10;
      const spin = `rotate(${turned}deg)`;
      return done(
        el.animate(
          [
            { transform: was || "none", easing: "cubic-bezier(.5,0,.15,1)" },
            {
              transform: `translate(${dx}px,${over}px) ${spin}`,
              offset: 0.46,
              easing: "ease-in-out",
            },
            {
              transform: `translate(${dx}px,${over + 22}px) ${spin}`,
              offset: 0.58,
              easing: "cubic-bezier(.45,0,.3,1)",
            },
            { transform: `translate(${dx}px,${middle + half + 30}px) ${spin}` },
          ],
          { duration: kind === "coin" ? 950 : 1500, delay, fill: "forwards" },
        ),
      );
    }),
  );
}

/** Prints: the paper jerks up line by line. */
export const print = (el: HTMLElement) => {
  const lines = 9;
  const frames = Array.from({ length: lines * 2 + 1 }, (_, i) => ({
    transform: `translateY(${(100 * (1 - Math.ceil(i / 2) / lines)).toFixed(2)}%)`,
    easing: i % 2 ? "linear" : "cubic-bezier(.3,0,.2,1)",
  }));
  return done(el.animate(frames, { duration: 1250, fill: "backwards" }));
};

/** The customer takes it. */
export const tearOff = (el: HTMLElement) =>
  done(
    el.animate(
      [
        { transform: "none", opacity: 1 },
        { transform: "translateY(-10px) rotate(-3deg)", opacity: 1, offset: 0.3 },
        { transform: "translateY(-160px) rotate(-9deg)", opacity: 0 },
      ],
      { duration: 480, easing: "cubic-bezier(.4,0,.6,1)", fill: "forwards" },
    ),
  );
