/* Without WebGL the same pieces are pictures inside one drawing. They only get new places. */
import type { Painter } from "./theatre";

export function flatPainter(svg: SVGSVGElement): Painter {
  const pieces = new Map<string, SVGElement>();
  for (const el of svg.querySelectorAll<SVGElement>("[data-piece]"))
    pieces.set(el.dataset.piece ?? "", el);
  const rods = [...svg.querySelectorAll<SVGLineElement>("[data-rod]")];
  const glow = svg.querySelector("[data-glow]");
  const dawn = svg.querySelector<SVGElement>("[data-dawn]");
  return {
    resize: () => {},
    draw: ({ items, rods: lines, lamp }, light) => {
      for (const { key, m, z, alpha } of items) {
        const el = pieces.get(key);
        if (!el) continue;
        el.setAttribute("transform", `matrix(${m.map((v) => v.toFixed(3)).join(" ")})`);
        el.style.opacity = (alpha * (1 - z * 0.7)).toFixed(3);
      }
      lines.forEach(({ from, to }, i) => {
        const l = rods[i];
        l?.setAttribute("x1", from[0].toFixed(1));
        l?.setAttribute("y1", from[1].toFixed(1));
        l?.setAttribute("x2", to[0].toFixed(1));
        l?.setAttribute("y2", to[1].toFixed(1));
      });
      glow?.setAttribute("transform", `translate(${lamp[0].toFixed(1)} ${lamp[1].toFixed(1)})`);
      if (dawn) dawn.style.opacity = light.dawn.toFixed(3);
    },
    destroy: () => {},
  };
}
