import type { ReactNode } from "react";
import type { ToppingId } from "./menu";
import s from "./night-pizza.module.css";

/**
 * One slice is an eighth of a circle with its tip at 0,0 and the crust at the top, 450 units out.
 * Toppings are cut by the edge of the slice, the way a real wheel cuts them.
 */
export const WEDGE = "M0 0L-158 -381A412 412 0 0 1 158 -381Z";
const CRUST = "M-139 -402A425 425 0 0 1 139 -402";

const at = (x: number, y: number, turn = 0, size = 1) =>
  `translate(${x} ${y}) rotate(${turn}) scale(${size})`;

type Spot = [x: number, y: number, turn?: number, size?: number];

function Many({ piece, spots }: { piece: string; spots: Spot[] }) {
  return spots.map(([x, y, turn, size]) => (
    <use key={`${x} ${y}`} href={`#np-${piece}`} transform={at(x, y, turn, size)} />
  ));
}

const BASE: Record<ToppingId, string> = {
  margherita: "#dd3a20",
  pepperoni: "#ffc65c",
  potato: "#fff0c4",
  courgette: "#5f9a34",
  mushroom: "#f8e6c4",
  anchovy: "#d2321b",
  pineapple: "#fff1cf",
};

const ON_SLICE: Record<ToppingId, ReactNode> = {
  margherita: (
    <>
      <Many
        piece="mozz"
        spots={[
          [-6, -128, 10, 0.72],
          [70, -238, 80, 0.95],
          [-72, -272, -30, 1.05],
          [52, -352, 20, 0.85],
        ]}
      />
      <Many
        piece="basil"
        spots={[
          [-4, -205, 24, 1],
          [-22, -345, -62, 1.05],
          [122, -312, 48, 0.9],
        ]}
      />
    </>
  ),
  pepperoni: (
    <Many
      piece="pepperoni"
      spots={[
        [0, -118],
        [-66, -232, 80],
        [52, -218, 200],
        [8, -326, 140],
        [116, -322, 30],
        [-108, -344, 260],
      ]}
    />
  ),
  potato: (
    <>
      <Many
        piece="potato"
        spots={[
          [0, -112],
          [-56, -205],
          [44, -212],
          [-8, -296],
          [-112, -312],
          [98, -314],
        ]}
      />
      <Many
        piece="rosemary"
        spots={[
          [8, -168, 28],
          [-62, -270, -50],
          [56, -340, 74],
        ]}
      />
    </>
  ),
  courgette: (
    <Many
      piece="courgette"
      spots={[
        [0, -124, 0, 0.9],
        [-62, -228, 40],
        [54, -226, 80],
        [-2, -324, 10],
        [-116, -336, 60],
        [114, -330, 100],
      ]}
    />
  ),
  mushroom: (
    <>
      <Many
        piece="mushroom"
        spots={[
          [0, -140, 12, 0.85],
          [-58, -252, -28],
          [62, -262, 38],
          [0, -350, 176, 0.92],
          [-124, -352, 60, 0.85],
          [128, -350, -40, 0.85],
        ]}
      />
      <Many
        piece="thyme"
        spots={[
          [4, -210],
          [-34, -190, 60],
          [-62, -330, 30],
          [68, -340, 110],
          [14, -290, 80],
        ]}
      />
    </>
  ),
  anchovy: (
    <>
      <Many
        piece="mozz"
        spots={[
          [-2, -108, 0, 0.55],
          [-92, -330, 40, 0.8],
          [92, -262, 90, 0.7],
        ]}
      />
      <Many
        piece="anchovy"
        spots={[
          [-22, -222, 62],
          [42, -338, -24],
        ]}
      />
      <Many
        piece="olive"
        spots={[
          [34, -176],
          [-74, -256],
          [28, -274],
          [-30, -350],
          [122, -336],
        ]}
      />
    </>
  ),
  pineapple: (
    <>
      <Many
        piece="pineapple"
        spots={[
          [0, -128, 170, 0.9],
          [-60, -236, 24],
          [58, -248, -36],
          [-4, -340, 100],
          [-126, -338, 200, 0.9],
          [124, -344, 60, 0.9],
        ]}
      />
      <Many
        piece="chilli"
        spots={[
          [2, -196],
          [-6, -272],
          [66, -330],
          [-70, -318],
          [-34, -166],
        ]}
      />
    </>
  ),
};

const ON_SQUARE: Record<ToppingId, ReactNode> = {
  margherita: (
    <>
      <use href="#np-mozz" transform={at(32, 34, 20, 0.55)} />
      <use href="#np-mozz" transform={at(74, 76, 90, 0.42)} />
      <use href="#np-basil" transform={at(68, 34, 40, 0.6)} />
    </>
  ),
  pepperoni: (
    <>
      <use href="#np-pepperoni" transform={at(28, 30, 0, 0.5)} />
      <use href="#np-pepperoni" transform={at(74, 46, 90, 0.5)} />
      <use href="#np-pepperoni" transform={at(38, 82, 200, 0.5)} />
    </>
  ),
  potato: (
    <>
      <use href="#np-potato" transform={at(34, 36, 0, 0.6)} />
      <use href="#np-potato" transform={at(70, 66, 0, 0.6)} />
      <use href="#np-rosemary" transform={at(48, 54, 40, 0.7)} />
    </>
  ),
  courgette: (
    <>
      <use href="#np-courgette" transform={at(30, 32, 0, 0.5)} />
      <use href="#np-courgette" transform={at(74, 50, 40, 0.5)} />
      <use href="#np-courgette" transform={at(36, 82, 80, 0.5)} />
    </>
  ),
  mushroom: (
    <>
      <use href="#np-mushroom" transform={at(32, 40, -20, 0.6)} />
      <use href="#np-mushroom" transform={at(72, 66, 40, 0.6)} />
      <use href="#np-thyme" transform={at(70, 24)} />
    </>
  ),
  anchovy: (
    <>
      <use href="#np-anchovy" transform={at(50, 54, -38, 0.62)} />
      <use href="#np-olive" transform={at(26, 26, 0, 0.7)} />
      <use href="#np-olive" transform={at(76, 80, 0, 0.7)} />
    </>
  ),
  pineapple: (
    <>
      <use href="#np-pineapple" transform={at(34, 38, 20, 0.6)} />
      <use href="#np-pineapple" transform={at(70, 70, 200, 0.6)} />
      <use href="#np-chilli" transform={at(74, 28, 0, 0.8)} />
    </>
  ),
};

const IDS = Object.keys(BASE) as ToppingId[];

/** Every drawing on the page points at these definitions. */
export function ArtDefs() {
  return (
    <svg className={s.defs} width="0" height="0" aria-hidden="true">
      <defs>
        <clipPath id="np-cut">
          <path d={WEDGE} />
        </clipPath>
        <clipPath id="np-square-cut">
          <rect x="2" y="2" width="96" height="96" rx="5" />
        </clipPath>

        <g id="np-mozz">
          <path
            d="M-50 6C-58 -22 -34 -46 -6 -42C14 -52 48 -40 52 -12C60 12 42 38 16 38C-4 52 -42 38 -50 6Z"
            fill="#ffdcae"
          />
          <path
            d="M-40 4C-46 -18 -28 -36 -5 -32C12 -40 38 -30 41 -9C47 9 33 28 13 28C-3 39 -33 28 -40 4Z"
            fill="#fffaf0"
          />
        </g>
        <g id="np-basil">
          <path d="M0 46C-34 22 -34 -22 0 -50C34 -22 34 22 0 46Z" fill="#177a43" />
          <path d="M0 58V-28" stroke="#8fd07a" strokeWidth="6" strokeLinecap="round" fill="none" />
        </g>
        <g id="np-pepperoni">
          <circle r="47" fill="#96190f" />
          <circle r="38" fill="#d0301f" />
          <circle cx="-14" cy="-12" r="6" fill="#f2785a" />
          <circle cx="14" cy="-4" r="5" fill="#f2785a" />
          <circle cx="-4" cy="17" r="6" fill="#f2785a" />
        </g>
        <g id="np-potato">
          <circle r="55" fill="#eaa52b" />
          <circle r="47" fill="#ffd966" />
        </g>
        <g id="np-rosemary" stroke="#1d6b3e" strokeWidth="7" strokeLinecap="round" fill="none">
          <path d="M0 38V-38M0 20L-16 6M0 20L16 6M0 0L-16 -14M0 0L16 -14M0 -20L-13 -34M0 -20L13 -34" />
        </g>
        <g id="np-courgette">
          <circle r="49" fill="#1b6236" />
          <circle r="39" fill="#e3f0a4" />
          <path
            d="M0 -23V-13M20 -11L11 -6M20 11L11 6M0 23V13M-20 11L-11 6M-20 -11L-11 -6"
            stroke="#a5c35a"
            strokeWidth="7"
            strokeLinecap="round"
          />
        </g>
        <g id="np-mushroom">
          <path
            d="M-48 2C-52 -52 52 -52 48 2C48 20 22 18 17 8V36Q0 52 -17 36V8C-22 18 -48 20 -48 2Z"
            fill="#fff7e6"
            stroke="#85502f"
            strokeWidth="10"
            strokeLinejoin="round"
          />
          <path
            d="M-28 -2Q0 -22 28 -2"
            stroke="#c99a6c"
            strokeWidth="7"
            strokeLinecap="round"
            fill="none"
          />
        </g>
        <g id="np-thyme" fill="#3f8a3a">
          <ellipse cx="-7" rx="8" ry="5" transform="rotate(24)" />
          <ellipse cx="8" cy="-3" rx="8" ry="5" transform="rotate(-24)" />
        </g>
        <g id="np-anchovy">
          <path d="M-78 4C-40 -26 34 -24 80 -4C38 24 -36 28 -78 4Z" fill="#c9d3e6" />
          <path
            d="M-58 3C-24 -6 24 -6 60 -3"
            stroke="#7583a8"
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
          />
        </g>
        <circle id="np-olive" r="15" fill="none" stroke="#3d2060" strokeWidth="13" />
        <g id="np-pineapple">
          <path
            d="M-46 26L-20 -30Q0 -40 20 -30L46 26Q0 48 -46 26Z"
            fill="#ffc31f"
            stroke="#ee9a10"
            strokeWidth="9"
            strokeLinejoin="round"
          />
          <path
            d="M-9 -16L-16 14M9 -16L16 14"
            stroke="#ee9a10"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </g>
        <circle id="np-chilli" r="12" fill="#fff1cf" stroke="#d2321b" strokeWidth="9" />

        <g id="np-halo" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={WEDGE} strokeWidth="26" />
          <path d={CRUST} strokeWidth="76" />
        </g>

        {IDS.map((id) => (
          <g id={`np-slice-${id}`} key={id}>
            <path d={WEDGE} fill={BASE[id]} />
            <g clipPath="url(#np-cut)">{ON_SLICE[id]}</g>
            <path d={CRUST} fill="none" stroke="#c87628" strokeWidth="50" strokeLinecap="round" />
            <path
              d="M-136 -409A431 431 0 0 1 136 -409"
              fill="none"
              stroke="#eba94f"
              strokeWidth="30"
              strokeLinecap="round"
            />
            <g fill="#a85a1e">
              <ellipse cx="-84" cy="-420" rx="17" ry="9" transform="rotate(-11 -84 -420)" />
              <ellipse cx="38" cy="-429" rx="22" ry="9" transform="rotate(5 38 -429)" />
              <ellipse cx="116" cy="-409" rx="9" ry="7" />
            </g>
          </g>
        ))}
        {IDS.map((id) => (
          <g id={`np-square-${id}`} key={id} clipPath="url(#np-square-cut)">
            <rect width="100" height="100" fill={BASE[id]} />
            {ON_SQUARE[id]}
          </g>
        ))}
      </defs>
    </svg>
  );
}

/** One slice standing on its tip, for the topping list. */
export function SliceIcon({ id }: { id: ToppingId }) {
  return (
    <svg className={s.sliceIcon} viewBox="-176 -454 352 456" aria-hidden="true">
      <use href={`#np-slice-${id}`} />
    </svg>
  );
}
