/* The theatre without WebGL: the same sheets as pictures, moved in CSS 3D by the same numbers. */

import { EYE, type Painter } from "./rail";
import { sheetUrl } from "./sheets";
import { type SetId, sets } from "./story";

export function flatPainter(box: HTMLElement, first: SetId): Painter {
  const pictures = new Map<string, HTMLImageElement>();
  // The first set came with the page.
  for (const img of box.querySelectorAll("img")) {
    if (sets[first].layers.some((l) => l.id === img.dataset.sheet))
      pictures.set(img.dataset.sheet ?? "", img);
    else img.remove();
  }
  let unit = 1;
  let height = 0;
  const resize = () => {
    unit = (pictures.values().next().value?.offsetWidth ?? 0) / 1800 || unit;
    height = box.offsetHeight;
  };
  resize();

  const ready = async (set: SetId) => {
    await Promise.all(
      sets[set].layers.map(async ({ id }) => {
        if (pictures.has(id)) return;
        const img = document.createElement("img");
        img.alt = "";
        img.dataset.sheet = id;
        img.src = sheetUrl(id);
        img.style.visibility = "hidden";
        pictures.set(id, img);
        box.append(img);
        await img.decode().catch(() => {});
      }),
    );
  };

  return {
    ready,
    resize,
    draw: ({ sheets, eye }) => {
      const top = height - 1000 * unit;
      const left = box.offsetWidth / 2 - 900 * unit;
      box.style.perspective = `${EYE.far * unit}px`;
      box.style.perspectiveOrigin = `${left + eye.x * unit}px ${top + eye.y * unit}px`;
      const on = new Set<string>();
      sheets.forEach((s, i) => {
        const img = pictures.get(s.layer.id);
        if (!img) return;
        on.add(s.layer.id);
        const z = s.layer.depth;
        const k = (EYE.far + z) / EYE.far;
        const [a, b, c, d, e, f] = s.m;
        const x = (EYE.x + (e - EYE.x) * k) * unit;
        const y = (EYE.y + (f - EYE.y) * k) * unit;
        img.style.transform = `matrix3d(${a * k},${b * k},0,0,${c * k},${d * k},0,0,0,0,1,0,${x},${y},${-(z - i * 0.01) * unit},1)`;
        img.style.zIndex = String(i);
        img.style.visibility = "visible";
      });
      for (const [id, img] of pictures) if (!on.has(id)) img.style.visibility = "hidden";
    },
    destroy: () => {},
  };
}
