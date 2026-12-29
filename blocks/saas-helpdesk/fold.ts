/** Folds a stamped sheet in half like a letter, then tips it away while the list below rises. */
export function foldAway(item: HTMLElement, sheet: HTMLElement, hold: number, done: () => void) {
  const running: Animation[] = [];
  let stage: HTMLElement | undefined;
  let stopped = false;

  const play = (el: HTMLElement, frames: Keyframe[], duration: number, easing: string) => {
    const a = el.animate(frames, { duration, easing, fill: "forwards" });
    running.push(a);
    return a.finished;
  };

  const box = (css: Partial<CSSStyleDeclaration>) => {
    const d = document.createElement("div");
    Object.assign(d.style, { position: "absolute", left: "0", right: "0" }, css);
    return d;
  };

  const copy = (shift: number, height: number) => {
    const c = sheet.cloneNode(true) as HTMLElement;
    c.dataset.still = "";
    for (const el of c.querySelectorAll("[id]")) el.removeAttribute("id");
    const holder = box({ top: `${shift}px`, height: `${height}px` });
    c.style.height = "100%";
    holder.append(c);
    return holder;
  };

  const run = async () => {
    const full = sheet.offsetHeight;
    const gap = item.offsetHeight - full;
    const half = full / 2;

    stage = box({ top: "0", height: `${half}px`, transformOrigin: "50% 0" });
    stage.style.transformStyle = "preserve-3d";
    stage.inert = true;
    stage.setAttribute("aria-hidden", "true");
    const top = box({ top: "0", height: `${half}px`, overflow: "hidden" });
    top.append(copy(0, full));
    const flap = box({ top: `${half}px`, height: `${half}px`, transformOrigin: "50% 0" });
    flap.style.transformStyle = "preserve-3d";
    const front = box({ top: "0", bottom: "0", overflow: "hidden", backfaceVisibility: "hidden" });
    front.append(copy(-half, full));
    const back = box({
      top: "0",
      bottom: "0",
      background: "var(--sec-fold)",
      backfaceVisibility: "hidden",
      transform: "rotateX(180deg)",
    });
    flap.append(front, back);
    stage.append(top, flap);
    item.append(stage);
    sheet.style.visibility = "hidden";

    const lens = "perspective(2600px)";
    stage.style.transform = lens;
    await Promise.all([
      play(
        flap,
        [{ transform: "rotateX(0deg)" }, { transform: "rotateX(179.9deg)" }],
        460,
        "cubic-bezier(.55,.05,.3,1)",
      ),
      play(
        item,
        [
          { height: `${full + gap}px` },
          { height: `${full + gap}px`, offset: 0.35 },
          { height: `${half + gap}px` },
        ],
        460,
        "ease-in-out",
      ),
    ]);
    if (stopped) return;
    await Promise.all([
      play(
        stage,
        [
          { transform: `${lens} rotateX(0deg)`, opacity: 1 },
          { opacity: 1, offset: 0.7 },
          { transform: `${lens} rotateX(88deg)`, opacity: 0 },
        ],
        340,
        "cubic-bezier(.4,0,.3,1)",
      ),
      play(
        item,
        [
          { height: `${half + gap}px`, paddingBottom: `${gap}px` },
          { height: "0px", paddingBottom: "0px" },
        ],
        420,
        "cubic-bezier(.4,0,.15,1)",
      ),
    ]);
    if (!stopped) done();
  };

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const timer = setTimeout(() => (still ? done() : run().catch(() => {})), hold);

  return () => {
    stopped = true;
    clearTimeout(timer);
    for (const a of running) a.cancel();
    stage?.remove();
    sheet.style.visibility = "";
  };
}
