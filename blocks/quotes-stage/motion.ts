const leave = { duration: 460, easing: "cubic-bezier(0.6, 0, 0.75, 0.6)" };
const arrive = { duration: 720, easing: "cubic-bezier(0.16, 0.9, 0.25, 1)" };
const step = 55;
/** The new line waits until the old line below it is nearly gone, so the two never touch. */
const gap = 390;
const away = "calc(100% + 0.1em)";

export const isCalm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const linesOf = (quote: HTMLElement) => [...quote.querySelectorAll<HTMLElement>("[data-line]")];

/** Where a line is right now, so a change half-way carries on from there. */
const place = (line: HTMLElement) =>
  `translateY(${new DOMMatrixReadOnly(getComputedStyle(line).transform).m42}px)`;

export function stop(quote: HTMLElement) {
  for (const running of quote.getAnimations({ subtree: true })) running.cancel();
}

/** Old lines leave through the top while the new ones follow; going back runs the other way. */
export function swap(from: HTMLElement, to: HTMLElement, forward: boolean) {
  if (isCalm()) {
    stop(from);
    stop(to);
    return;
  }
  const up = `translateY(calc(-1 * (${away})))`;
  const down = `translateY(${away})`;
  const rows = Math.max(linesOf(from).length, linesOf(to).length);
  const delay = (at: number) => (forward ? at : rows - 1 - at) * step;

  const onTheWay = to.getAnimations().some((running) => running.playState === "running");
  const wait = onTheWay ? 0 : gap;
  const total = wait + arrive.duration + rows * step;
  const starts = linesOf(to).map((line) => (onTheWay ? place(line) : forward ? down : up));
  const leaves = linesOf(from).map(place);
  stop(from);
  stop(to);

  from.animate([{ visibility: "visible" }, { visibility: "visible" }], total);
  to.animate([{ visibility: "visible" }, { visibility: "visible" }], total);
  linesOf(from).forEach((line, at) => {
    line.animate([{ transform: leaves[at] }, { transform: forward ? up : down }], {
      ...leave,
      delay: delay(at),
      fill: "both",
    });
  });
  linesOf(to).forEach((line, at) => {
    line.animate([{ transform: starts[at] }, { transform: "translateY(0)" }], {
      ...arrive,
      delay: wait + delay(at),
      fill: "backwards",
    });
  });
  // The coloured line is drawn once its words have arrived, row after row.
  [...to.querySelectorAll<HTMLElement>("[data-mark]")].forEach((mark, at) => {
    mark.animate([{ backgroundSize: "0% 0.09em" }, { backgroundSize: "100% 0.09em" }], {
      duration: 420,
      delay: total - 380 + at * 260,
      easing: "cubic-bezier(0.4, 0, 0.2, 1)",
      fill: "backwards",
    });
  });
}
