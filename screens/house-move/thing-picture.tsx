import Svg, { Path, Rect } from "react-native-svg";
import type { Thing } from "./packing";
import { colors } from "./theme";
import { BASE } from "./truck";

/** Outline and inner lines of each thing, in centimetres from its top left corner. */
type Shape = (w: number, h: number) => { body?: string; lines: string };

const SHAPES: Record<Thing["kind"], Shape> = {
  washer: (w, h) => ({
    lines: `M${w / 2 - 12} ${h / 2 + 4}a12 12 0 1 0 24 0a12 12 0 1 0 -24 0M6 7H${w * 0.4}`,
  }),
  wardrobe: (w, h) => ({
    lines: `M${w / 2} 1V${h - 1}M${w / 2 - 4} ${h / 2 - 7}v14M${w / 2 + 4} ${h / 2 - 7}v14`,
  }),
  fridge: (w, h) => ({
    lines: `M1 ${h * 0.34}H${w - 1}M8 ${h * 0.34 - 14}v8M8 ${h * 0.34 + 8}v16`,
  }),
  // A back between two lower arms, on short feet.
  sofa: (w, h) => ({
    body: `M12 24V8Q12 1 19 1H${w - 19}Q${w - 12} 1 ${w - 12} 8V24Q${w - 1} 24 ${w - 1} 33V${h - 7}H${w - 10}V${h}H${w - 16}V${h - 7}H16V${h}H10V${h - 7}H1V33Q1 24 12 24Z`,
    lines: `M12 24Q19 25 19 33V${h - 7}M${w - 12} 24Q${w - 19} 25 ${w - 19} 33V${h - 7}M19 46H${w - 19}M${w / 2} 2V${h - 7}`,
  }),
  // A soft mattress on a slatted frame.
  bed: (w, h) => ({
    body: `M8 1H${w - 8}Q${w - 1} 1 ${w - 1} 8V19Q${w - 1} 26 ${w - 8} 26H8Q1 26 1 19V8Q1 1 8 1ZM1 29H${w - 1}V${h}H${w - 7}V39H7V${h}H1Z`,
    lines: `M8 13.5H${w - 8}`,
  }),
  // A table with a chair under each end.
  table: (w, h) => ({
    body: `M1 1H${w - 1}V7H${w - 5}V${h}H${w - 10}V7H10V${h}H5V7H1ZM20 12H25V24H46V${h}H42V29H25V${h}H20ZM${w - 20} 12H${w - 25}V24H${w - 46}V${h}H${w - 42}V29H${w - 25}V${h}H${w - 20}Z`,
    lines: "",
  }),
  box: (w) => ({ lines: `M${w / 2} 0V6` }),
};

/** One thing of the load from the side: furniture in blue, boxes in white with tape. */
export function ThingPicture({ thing }: { thing: Thing }) {
  const w = thing.long * 100;
  const h = thing.high * 100;
  const isBox = thing.kind === "box";
  const fill = isBox ? colors.white : colors.blue;
  const { body, lines } = SHAPES[thing.kind](w, h);
  return (
    <Svg width={thing.long * BASE} height={thing.high * BASE} viewBox={`0 0 ${w} ${h}`}>
      {body ? (
        <Path d={body} fill={fill} />
      ) : (
        <Rect x={0.6} y={0.6} width={w - 1.2} height={h - 1.2} rx={isBox ? 1 : 3} fill={fill} />
      )}
      <Path
        d={lines}
        fill="none"
        stroke={isBox ? colors.blue : colors.ink}
        strokeWidth={isBox ? 5 : 1.6}
      />
    </Svg>
  );
}
