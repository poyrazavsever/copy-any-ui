import { copy } from "./turn";

type Box = { left: number; top: number; width: number; height: number };

/**
 * Folds the open paper back around one story, the way people do on a train: the sides go behind first,
 * then the top and the bottom, while what is left grows to the width of the reading sheet.
 */
export function foldAround(
  pages: HTMLElement[],
  story: HTMLElement,
  target: { left: number; top: number; width: number },
  names: { fold: string; group: string; piece: string; shade: string },
) {
  const boxes = pages.map((p) => p.getBoundingClientRect());
  const x0 = Math.min(...boxes.map((b) => b.left));
  const x1 = Math.max(...boxes.map((b) => b.right));
  const y0 = Math.min(...boxes.map((b) => b.top));
  const y1 = Math.max(...boxes.map((b) => b.bottom));
  const r = story.getBoundingClientRect();
  const a = { left: r.left - 14, top: r.top - 10, right: r.right + 14, bottom: r.bottom + 10 };
  a.left = Math.max(a.left, x0);
  a.right = Math.min(a.right, x1);
  a.top = Math.max(a.top, y0);
  a.bottom = Math.min(a.bottom, y1);

  const host = document.createElement("div");
  host.className = names.fold;
  host.ariaHidden = "true";
  const group = document.createElement("div");
  group.className = names.group;
  host.append(group);
  const cx = (a.left + a.right) / 2;
  const cy = (a.top + a.bottom) / 2;
  host.style.perspectiveOrigin = `${cx}px ${cy}px`;
  group.style.transformOrigin = `${cx}px ${cy}px`;

  const all: Animation[] = [];
  const time = { fill: "both" as const, easing: "cubic-bezier(0.45, 0.05, 0.3, 1)" };

  const piece = (b: Box, origin: string, turn: string, delay: number) => {
    if (b.width < 1 || b.height < 1) return;
    const el = document.createElement("div");
    el.className = names.piece;
    el.style.cssText = `left:${b.left}px;top:${b.top}px;width:${b.width}px;height:${b.height}px;transform-origin:${origin}`;
    pages.forEach((p, i) => {
      const c = copy(p);
      const q = boxes[i];
      c.style.cssText = `position:absolute;left:${q.left - b.left}px;top:${q.top - b.top}px;width:${q.width}px;height:${q.height}px;margin:0`;
      el.append(c);
    });
    group.append(el);
    if (!turn) return;
    const shade = document.createElement("div");
    shade.className = names.shade;
    el.append(shade);
    all.push(
      el.animate([{ transform: "none" }, { transform: turn }], { ...time, duration: 560, delay }),
      shade.animate([{ opacity: 0 }, { opacity: 0.8 }], { ...time, duration: 560, delay }),
    );
  };
  const wide = a.right - a.left;
  const high = a.bottom - a.top;
  piece({ left: a.left, top: a.top, width: wide, height: high }, "50% 50%", "", 0);
  piece(
    { left: x0, top: y0, width: a.left - x0, height: y1 - y0 },
    "100% 50%",
    "rotateY(-94deg)",
    0,
  );
  piece(
    { left: a.right, top: y0, width: x1 - a.right, height: y1 - y0 },
    "0 50%",
    "rotateY(94deg)",
    60,
  );
  piece(
    { left: a.left, top: y0, width: wide, height: a.top - y0 },
    "50% 100%",
    "rotateX(94deg)",
    150,
  );
  piece(
    { left: a.left, top: a.bottom, width: wide, height: y1 - a.bottom },
    "50% 0",
    "rotateX(-94deg)",
    210,
  );

  const scale = target.width / wide;
  const dx = target.left + target.width / 2 - cx;
  const dy = target.top + (high * scale) / 2 - cy;
  all.push(
    group.animate(
      [{ transform: "none" }, { transform: `translate(${dx}px,${dy}px) scale(${scale})` }],
      {
        duration: 780,
        fill: "both",
        easing: "cubic-bezier(0.5, 0, 0.12, 1)",
      },
    ),
  );
  return { host, animations: all, height: high * scale };
}
