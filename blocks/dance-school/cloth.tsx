import s from "./dance-school.module.css";
import type { Fold } from "./ribbon";

/** The ribbon as svg. Spare slots stay empty so a moving ribbon never adds or removes elements. */
export function Cloth({ folds, slots }: { folds: Fold[]; slots: number }) {
  return Array.from({ length: slots }, (_, i) => `fold ${i}`).map((id, i) => (
    <g key={id} className={s.fold} data-fold={folds[i]?.face ? "front" : "back"}>
      <path d={folds[i]?.d ?? ""} />
      <path d={folds[i]?.edge ?? ""} />
    </g>
  ));
}

/** Lays the ribbon again inside an svg that already holds a Cloth. */
export function lay(svg: SVGSVGElement, folds: Fold[]) {
  svg.querySelectorAll<SVGGElement>("[data-fold]").forEach((g, i) => {
    g.children[0].setAttribute("d", folds[i]?.d ?? "");
    g.children[1].setAttribute("d", folds[i]?.edge ?? "");
    g.dataset.fold = folds[i]?.face ? "front" : "back";
  });
}
