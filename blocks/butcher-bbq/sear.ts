const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const part = (el: Element, name: string) => el.querySelector(`[data-part="${name}"]`);

/** Up off the bars, over, and back down. */
export function turn(el: Element, delay = 0) {
  if (still()) return;
  const flip = part(el, "flip");
  for (const a of flip?.getAnimations() ?? []) a.cancel();
  flip?.animate(
    [
      { transform: "translateY(0) scale(1,1)", easing: "cubic-bezier(.3,0,.7,.6)" },
      {
        transform: "translateY(-34px) scale(1.16,.04)",
        offset: 0.4,
        easing: "cubic-bezier(.2,.5,.4,1)",
      },
      { transform: "translateY(-20px) scale(1.12,1.12)", offset: 0.72, easing: "ease-in" },
      { transform: "translateY(0) scale(1,1)" },
    ],
    { duration: 620, delay },
  );
}

/** Falls on the grate, takes its stripes, then turns. */
export function land(el: Element, delay = 0) {
  if (still()) return;
  const fill = "backwards" as const;
  part(el, "drop")?.animate(
    [
      { transform: "translateY(-120px) rotate(-16deg) scale(1.5,1.5)", opacity: 0 },
      { opacity: 1, offset: 0.3 },
      { transform: "translateY(0) rotate(0) scale(1,1)", offset: 0.7, easing: "ease-out" },
      { transform: "translateY(0) rotate(0) scale(1.06,.93)", offset: 0.82, easing: "ease-out" },
      { transform: "translateY(0) rotate(0) scale(1,1)", opacity: 1 },
    ],
    { duration: 480, delay, fill, easing: "cubic-bezier(.5,0,.9,.6)" },
  );
  part(el, "done")?.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration: 620,
    delay: delay + 420,
    fill,
    easing: "ease-in-out",
  });
  part(el, "marks")?.animate(
    [
      { strokeDashoffset: 1, opacity: 0 },
      { opacity: 1, offset: 0.1 },
      { strokeDashoffset: 0, opacity: 1 },
    ],
    { duration: 460, delay: delay + 560, fill, easing: "cubic-bezier(.3,.7,.3,1)" },
  );
  turn(el, delay + 1180);
}
