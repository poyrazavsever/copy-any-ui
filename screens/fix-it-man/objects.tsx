import Svg, { Circle, Path, Rect } from "react-native-svg";
import type { BrokenId } from "./data";
import { colors } from "./theme";

/** Width and height of each drawing at full size. */
export const SIZES: Record<BrokenId, [number, number]> = {
  door: [112, 240],
  heater: [106, 82],
  tap: [134, 168],
  lamp: [104, 72],
};

type Props = { id: BrokenId; on: boolean; scale: number };

/** The four things in the room. What is broken turns orange. */
export function Thing({ id, on, scale }: Props) {
  const [width, height] = SIZES[id];
  return (
    <Svg width={width * scale} height={height * scale} viewBox={`0 0 ${width} ${height}`}>
      {id === "door" && <Door on={on} />}
      {id === "heater" && <Heater on={on} />}
      {id === "tap" && <Tap on={on} />}
      {id === "lamp" && <Lamp on={on} />}
    </Svg>
  );
}

function Door({ on }: { on: boolean }) {
  return (
    <>
      <Rect width={112} height={240} fill={colors.trim} />
      <Rect x={10} y={10} width={92} height={230} fill={on ? colors.orange : colors.wood} />
      <Path
        d="M24 26H88V110H24Z M24 138H88V222H24Z"
        fill={on ? colors.orangeDark : colors.woodDark}
      />
      <Rect x={82} y={120} width={18} height={7} fill={colors.brown} />
    </>
  );
}

function Heater({ on }: { on: boolean }) {
  return (
    <>
      <Path d="M14 66H22V82H14Z M78 66H86V82H78Z M96 50H106V58H96Z" fill={colors.brown} />
      <Rect x={2} y={12} width={94} height={8} fill={on ? colors.orangeDark : colors.trim} />
      <Rect x={2} y={54} width={94} height={8} fill={on ? colors.orangeDark : colors.trim} />
      {[0, 17, 34, 51, 68, 85].map((x) => (
        <Rect
          key={x}
          x={x}
          width={13}
          height={74}
          rx={4}
          fill={on ? colors.orange : colors.white}
        />
      ))}
    </>
  );
}

function Tap({ on }: { on: boolean }) {
  const color = on ? colors.orange : colors.brown;
  return (
    <>
      <Path
        d="M88 78V34A22 22 0 0 0 44 34V42"
        stroke={color}
        strokeWidth={13}
        strokeLinejoin="round"
        fill="none"
      />
      <Path d="M88 50H112V60H88Z M76 68H100V80H76Z" fill={color} />
      {on && (
        <Path d="M44 50C50 58 51 61 51 64A7 7 0 0 1 37 64C37 61 38 58 44 50Z" fill={colors.brown} />
      )}
      <Rect y={78} width={134} height={13} fill={colors.white} />
      <Rect x={6} y={91} width={128} height={77} fill={colors.trim} />
      <Path d="M69 91H72V168H69Z M58 104H62V124H58Z M79 104H83V124H79Z" fill={colors.wood} />
    </>
  );
}

function Lamp({ on }: { on: boolean }) {
  return (
    <>
      <Circle cx={52} cy={54} r={16} fill={on ? colors.brown : colors.white} />
      <Path d="M44 0H60V12H44Z" fill={colors.brown} />
      <Path
        d="M52 8C82 8 102 28 104 54H0C2 28 22 8 52 8Z"
        fill={on ? colors.orange : colors.wood}
      />
    </>
  );
}
