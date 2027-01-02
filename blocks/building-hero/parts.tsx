import type { ReactNode } from "react";
import { COURSE, EAVES } from "./bond";
import styles from "./building-hero.module.css";

const up = (course: number) => -course * COURSE;

/** A framed pane with one band of light, falling from the top left. */
function Pane({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <>
      <rect className={styles.frame} x={x} y={y} width={w} height={h} />
      <rect className={styles.glass} x={x + 9} y={y + 9} width={w - 18} height={h - 18} />
      <path
        className={styles.light}
        d={`M${x + 9} ${y + 9 + (h - 18) * 0.62}V${y + 9 + (h - 18) * 0.2}L${x + w * 0.55} ${y + 9}H${x + w - 9}Z`}
      />
    </>
  );
}

const sill = (x: number, w: number, course: number) => (
  <rect className={styles.stone} x={x - 10} y={up(course) - 12} width={w + 20} height={12} />
);

/** Everything in the picture that is not a brick, by the names used in bond.ts. */
export const parts: Record<string, ReactNode> = {
  house: (
    <>
      <rect className={styles.render} x={45} y={-830} width={2400} height={830} />
      <rect className={styles.slate} x={15} y={-846} width={2460} height={24} />
      <Pane x={180} y={-770} w={180} h={150} />
      <Pane x={540} y={-770} w={135} h={150} />
    </>
  ),
  doors: (
    <>
      <Pane x={90} y={up(28)} w={120} h={420} />
      <Pane x={210} y={up(28)} w={120} h={420} />
      <Pane x={330} y={up(28)} w={120} h={420} />
      <rect className={styles.metal} x={318} y={-214} width={5} height={44} rx={2.5} />
    </>
  ),
  window: (
    <>
      <Pane x={540} y={up(28)} w={135} h={210} />
      {sill(540, 135, 14)}
    </>
  ),
  parapet: <rect className={styles.stone} x={-10} y={up(40) - 14} width={785} height={14} />,
  bungalow: (
    <>
      <rect className={styles.render} x={0} y={up(EAVES)} width={900} height={-up(EAVES)} />
      <rect className={styles.plinth} x={0} y={-45} width={900} height={45} />
      <rect className={styles.frame} x={135} y={up(28)} width={180} height={420} />
      <rect className={styles.door} x={147} y={up(28) + 12} width={156} height={408} />
      <rect className={styles.glass} x={177} y={up(28) + 42} width={96} height={120} />
      <rect className={styles.metal} x={280} y={-210} width={8} height={30} rx={4} />
      <Pane x={450} y={up(28)} w={157.5} h={225} />
      <Pane x={607.5} y={up(28)} w={157.5} h={225} />
      {sill(450, 315, 13)}
    </>
  ),
  loftWindow: (
    <>
      <Pane x={360} y={up(EAVES + 18)} w={90} h={210} />
      <Pane x={450} y={up(EAVES + 18)} w={90} h={210} />
      {sill(360, 180, EAVES + 4)}
    </>
  ),
  roof: (
    <>
      <path className={styles.slate} d="M-44 -473L450 -967L944 -473H908L450 -931L-8 -473Z" />
    </>
  ),
  tree: (
    <>
      <ellipse className={styles.tree} cx={190} cy={-562} rx={176} ry={166} />
      <path
        className={styles.branches}
        d="M178 0L184 -610H196L202 0ZM186 -470L112 -556L120 -562L188 -492ZM192 -532L254 -600L262 -594L194 -510Z"
      />
    </>
  ),
  coping: (
    <>
      <rect className={styles.stone} x={-10} y={up(24) - 13} width={392.5} height={13} />
      <rect className={styles.stone} x={697.5} y={up(24) - 13} width={595} height={13} />
      <rect className={styles.shade} x={697.5} y={up(24)} width={12} height={-up(24)} />
    </>
  ),
  caps: (
    <>
      <rect className={styles.stone} x={372.5} y={up(30) - 18} width={87.5} height={18} />
      <rect className={styles.stone} x={620} y={up(30) - 18} width={87.5} height={18} />
    </>
  ),
  gate: (
    <>
      <rect className={styles.door} x={454} y={-402} width={172} height={394} />
      <path
        className={styles.boards}
        d="M482.7 -402V-8M511.3 -402V-8M540 -402V-8M568.7 -402V-8M597.3 -402V-8"
      />
      <rect className={styles.metal} x={462} y={-214} width={30} height={7} rx={3.5} />
    </>
  ),
};
