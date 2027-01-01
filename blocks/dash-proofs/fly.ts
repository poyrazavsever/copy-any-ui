/** Lets a copy of a picture shrink from where it hangs into its frame. */
export async function fly(from: Element, slot: HTMLElement) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const a = from.getBoundingClientRect();
  const b = slot.getBoundingClientRect();
  if (!a.width || !b.width) return;

  const copy = from.cloneNode(true) as HTMLElement;
  // The picture covers the frame; what does not fit is clipped on the way.
  const scale = Math.max(b.width / a.width, b.height / a.height);
  const cutX = (a.width - b.width / scale) / 2;
  const cutY = (a.height - b.height / scale) / 2;
  const x = b.left + b.width / 2 - (a.left + a.width / 2);
  const y = b.top + b.height / 2 - (a.top + a.height / 2);
  Object.assign(copy.style, {
    position: "fixed",
    zIndex: "50",
    left: `${a.left}px`,
    top: `${a.top}px`,
    width: `${a.width}px`,
    height: `${a.height}px`,
    margin: "0",
    pointerEvents: "none",
  });
  copy.setAttribute("aria-hidden", "true");
  // Beside the room, so the theme still reaches it.
  (slot.closest("main") ?? document.body).append(copy);
  slot.dataset.landing = "true";

  const mid = 0.45;
  const between = 1 + (scale - 1) * 0.72;
  const run = copy.animate(
    [
      {
        transform: "none",
        clipPath: "inset(0px 0px)",
        easing: "cubic-bezier(0.45, 0, 0.7, 0.6)",
      },
      {
        offset: mid,
        transform: `translate(${x * 0.42}px, ${y * 0.34}px) scale(${between})`,
        clipPath: `inset(${cutY * 0.6}px ${cutX * 0.6}px)`,
        easing: "cubic-bezier(0.25, 0.5, 0.25, 1)",
      },
      {
        transform: `translate(${x}px, ${y}px) scale(${scale})`,
        clipPath: `inset(${cutY}px ${cutX}px)`,
      },
    ],
    { duration: 680, fill: "forwards" },
  );
  await run.finished.catch(() => {});
  delete slot.dataset.landing;
  copy.remove();
}
