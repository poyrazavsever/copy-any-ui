import type { ReactNode } from "react";
import { View } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";
import { SPOTS } from "./data";
import { colors } from "./theme";

/** The part of the drawing that is shown: from above the summit down to the village. */
export const VIEW = { wide: 390, top: 26, high: 446 };

const EDGE =
  "M-10 480V292L34 236L62 204L96 150L132 122L166 84L214 36L248 78L280 102L304 142L342 170L370 226L400 256V480Z";
const SHADE =
  "M214 36L248 78L280 102L304 142L342 170L370 226L400 256V424L316 466L286 420L250 352L270 284L234 222L246 158L222 104Z";
const SHADE_LOW = "M132 122L166 84L176 128L150 172L158 214L138 180Z";
const FAR = "M-10 480V210L40 150L84 190L120 128L180 220L268 150L316 84L352 130L400 96V480Z";

type Props = { width: number; sky: string; far: string; children?: ReactNode; over?: ReactNode };

/** Our mountain. Lines go in as children, in its own units; buttons go over it. */
export function Mountain({ width, sky, far, children, over }: Props) {
  const scale = width / VIEW.wide;
  const { hut, village } = SPOTS;
  return (
    <View style={{ width, height: VIEW.high * scale, backgroundColor: sky }}>
      <Svg
        width={width}
        height={VIEW.high * scale}
        viewBox={`0 ${VIEW.top} ${VIEW.wide} ${VIEW.high}`}
      >
        <Path d={FAR} fill={far} />
        <Path d={EDGE} fill={colors.snow} />
        <Path d={SHADE} fill={colors.shadow} />
        <Path d={SHADE_LOW} fill={colors.shadow} />
        {children}
        <House x={hut.x} y={hut.y} size={22} />
        <House x={village.x - 26} y={village.y + 14} size={18} />
        <House x={village.x + 2} y={village.y + 16} size={26} />
        <House x={village.x + 30} y={village.y + 13} size={18} />
      </Svg>
      {over}
    </View>
  );
}

/** A house with a wide roof; x and y are the middle of its floor. */
function House({ x, y, size }: { x: number; y: number; size: number }) {
  const half = size / 2;
  return (
    <>
      <Rect
        x={x - half * 0.76}
        y={y - size * 0.55}
        width={size * 0.76}
        height={size * 0.55}
        fill={colors.pink}
      />
      <Path
        d={`M${x - half - 2} ${y - size * 0.42}L${x} ${y - size}L${x + half + 2} ${y - size * 0.42}Z`}
        fill={colors.deep}
      />
    </>
  );
}

/** From the units of the drawing to a place on the phone. */
export const onPhone = (x: number, y: number, width: number) => ({
  left: (x * width) / VIEW.wide,
  top: ((y - VIEW.top) * width) / VIEW.wide,
});
