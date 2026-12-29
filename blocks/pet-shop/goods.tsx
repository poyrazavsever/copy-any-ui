import type { ReactNode } from "react";
import s from "./pet-shop.module.css";

/* Everything that can stand on the shelf: white shapes, ink details, base on y 120. */
const w = s.white;
const i = s.ink;
const t = s.tang;

const ART = {
  bed: (
    <>
      <path
        className={w}
        d="M4 92 C4 74 14 66 30 66 H90 C106 66 116 74 116 92 V106 Q116 120 102 120 H18 Q4 120 4 106Z"
      />
      <ellipse className={i} cx="60" cy="80" rx="42" ry="10" />
    </>
  ),
  bowl: (
    <>
      <path className={t} d="M26 74 C38 50 82 50 94 74Z" />
      <path className={i} d="M26 74 C38 50 82 50 94 74Z" />
      <path className={w} d="M10 72 H110 L98 114 Q96 120 90 120 H30 Q24 120 22 114Z" />
    </>
  ),
  bag: (
    <>
      <path className={w} d="M26 20 H94 L100 114 Q100 120 94 120 H26 Q20 120 20 114Z" />
      <path className={i} d="M26 6 H94 V24 H26Z" />
      <circle className={t} cx="60" cy="72" r="22" />
    </>
  ),
  collar: (
    <>
      <circle className={s.ringWhite} cx="60" cy="76" r="37" />
      <path className={i} d="M46 28 H74 V50 H46Z" />
      <circle className={i} cx="60" cy="66" r="11" />
    </>
  ),
  lead: (
    <>
      <path className={s.lineWhite} d="M96 80 V24" />
      <circle className={s.lineWhite} cx="60" cy="80" r="35" />
      <circle className={s.lineWhite} cx="60" cy="80" r="17" />
      <path className={i} d="M88 6 H104 V32 H88Z" />
    </>
  ),
  rolls: (
    <>
      <path className={w} d="M14 72 H50 V24 H106 V120 H14Z" />
      <circle className={i} cx="42" cy="96" r="15" />
      <circle className={i} cx="78" cy="48" r="15" />
      <circle className={w} cx="42" cy="96" r="5" />
      <circle className={w} cx="78" cy="48" r="5" />
    </>
  ),
  post: (
    <>
      <path className={w} d="M44 20 H76 V112 H44Z" />
      <path
        className={s.lineInk}
        d="M44 40 L76 34 M44 56 L76 50 M44 72 L76 66 M44 88 L76 82 M44 104 L76 98"
      />
      <path className={i} d="M22 6 H98 V20 H22Z M14 108 H106 V120 H14Z" />
    </>
  ),
  carrier: (
    <>
      <path className={s.lineInkBold} d="M40 44 V26 H80 V44" />
      <path className={w} d="M8 56 Q8 42 22 42 H98 Q112 42 112 56 V120 H8Z" />
      <path className={i} d="M22 58 H70 V110 H22Z" />
      <path className={s.barsWhite} d="M34 58 V110 M46 58 V110 M58 58 V110" />
      <path className={s.lineInk} d="M84 64 H100 M84 76 H100 M84 88 H100" />
    </>
  ),
  litter: (
    <>
      <path
        className={w}
        d="M34 20 H86 L80 36 C96 40 104 50 104 64 V114 Q104 120 98 120 H22 Q16 120 16 114 V64 C16 50 24 40 40 36Z"
      />
      <path className={i} d="M16 70 H104 V98 H16Z" />
    </>
  ),
  tray: (
    <>
      <path className={s.lineInkBold} d="M74 76 L98 32" />
      <path className={w} d="M8 80 H112 L104 114 Q102 120 96 120 H24 Q18 120 16 114Z" />
      <path className={i} d="M2 72 H118 V84 H2Z" />
    </>
  ),
  pen: (
    <>
      <path className={s.barsWhite} d="M76 60 H116 V118 M88 60 V120 M102 60 V120 M76 90 H116" />
      <path className={w} d="M10 62 H78 V120 H10Z" />
      <path className={i} d="M44 22 L88 62 H0Z M30 120 V94 A14 14 0 0 1 58 94 V120Z" />
    </>
  ),
  hay: (
    <>
      <path
        className={s.barsWhite}
        d="M20 52 L12 34 M40 52 L44 28 M62 52 L56 32 M82 52 L92 30 M100 52 L110 38"
      />
      <path className={w} d="M6 50 H114 V120 H6Z" />
      <path className={i} d="M30 50 H40 V120 H30Z M80 50 H90 V120 H80Z" />
    </>
  ),
  hide: (
    <>
      <path className={w} d="M6 120 V88 A54 54 0 0 1 114 88 V120Z" />
      <path className={i} d="M34 120 V92 A26 26 0 0 1 86 92 V120Z" />
    </>
  ),
  cage: (
    <>
      <path className={s.lineInkBold} d="M50 22 C50 8 70 8 70 22" />
      <path
        className={s.barsWhite}
        d="M4 26 H116 V108 H4Z M20 26 V108 M36 26 V108 M52 26 V108 M68 26 V108 M84 26 V108 M100 26 V108"
      />
      <path className={i} d="M2 100 H118 V120 H2Z M4 66 H116 V72 H4Z" />
    </>
  ),
  perches: (
    <>
      <path className={s.lineWhite} d="M8 110 H112 M20 80 H100 M34 52 H86" />
      <path className={i} d="M55 30 H65 V120 H55Z" />
    </>
  ),
  cuttle: (
    <>
      <path className={w} d="M60 22 C92 34 96 104 60 120 C24 104 28 34 60 22Z" />
      <path className={s.lineInk} d="M60 40 C76 52 78 92 60 104 C42 92 44 52 60 40Z" />
    </>
  ),
  tank: (
    <>
      <path className={w} d="M8 46 H112 V116 H8Z" />
      <path
        className={t}
        d="M30 116 C20 96 38 88 30 66 C46 80 46 100 40 116Z M88 116 C80 104 92 96 86 82 C100 92 102 106 96 116Z"
      />
      <path className={s.lineInkBold} d="M6 30 V117 H114 V30" />
      <path className={i} d="M2 20 H118 V32 H2Z" />
    </>
  ),
  filter: (
    <>
      <path className={s.lineInkBold} d="M52 40 V14 H16 V84" />
      <path className={w} d="M34 50 H98 V114 Q98 120 92 120 H40 Q34 120 34 114Z" />
      <path className={i} d="M28 36 H104 V54 H28Z" />
      <path className={s.lineInk} d="M50 72 H82 M50 84 H82 M50 96 H82" />
    </>
  ),
  heater: (
    <>
      <path className={w} d="M46 24 H74 V104 Q74 112 60 112 Q46 112 46 104Z" />
      <path className={s.lineInk} d="M52 56 L68 62 L52 68 L68 74 L52 80 L68 86" />
      <path className={i} d="M42 10 H78 V32 H42Z M30 110 H90 V120 H30Z" />
    </>
  ),
  thermometer: (
    <>
      <path className={w} d="M48 18 A12 12 0 0 1 72 18 V74 A24 24 0 1 1 48 74Z" />
      <circle className={i} cx="60" cy="95" r="14" />
      <path className={s.lineInkBold} d="M60 92 V44" />
    </>
  ),
  tub: (
    <>
      <path className={w} d="M26 44 H94 V114 Q94 120 88 120 H32 Q26 120 26 114Z" />
      <path className={i} d="M20 28 H100 V48 H20Z" />
      <path className={t} d="M38 82 C48 66 66 66 74 80 L86 70 V94 L74 84 C66 98 48 98 38 82Z" />
    </>
  ),
  test: (
    <>
      <path
        className={w}
        d="M14 34 H32 V100 H14Z M39 34 H57 V100 H39Z M64 34 H82 V100 H64Z M89 34 H107 V100 H89Z"
      />
      <path
        className={t}
        d="M18 64 H28 V86 H18Z M43 52 H53 V86 H43Z M68 70 H78 V86 H68Z M93 58 H103 V86 H93Z"
      />
      <path className={i} d="M4 86 H116 V120 H4Z" />
    </>
  ),
  bottle: (
    <>
      <path
        className={w}
        d="M46 34 H74 V46 C88 50 92 58 92 70 V114 Q92 120 86 120 H34 Q28 120 28 114 V70 C28 58 32 50 46 46Z"
      />
      <path className={i} d="M42 12 H78 V36 H42Z" />
      <path className={i} d="M28 74 H92 V100 H28Z" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type ArtId = keyof typeof ART;
export const ART_IDS = Object.keys(ART) as ArtId[];

export function Good({ id }: { id: ArtId }) {
  return (
    <svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      {ART[id]}
    </svg>
  );
}
