import Svg, { Circle, Path, Rect } from "react-native-svg";

/** A city bus: 12 m long and 3.1 m high, drawn at ten units to the metre. It drives to the right. */
export const BUS = { long: 120, high: 31 };

type Props = { width: number; body: string; glass: string; stripe: string; tyre: string };

export function Bus({ width, body, glass, stripe, tyre }: Props) {
  return (
    <Svg
      width={width}
      height={(width * BUS.high) / BUS.long}
      viewBox={`0 0 ${BUS.long} ${BUS.high}`}
    >
      <Path d="M3 1H113Q118 1 118.6 7L120 20V26Q120 28 118 28H2Q0 28 0 26V4Q0 1 3 1Z" fill={body} />
      <Rect y={21.5} width={119.9} height={2.6} fill={stripe} />
      {/* Windows, then the two doors, then the glass in front of the driver. */}
      <Path
        d="M4 5H17V16H4ZM19 5H35V16H19ZM37 5H53V16H37ZM71 5H84V16H71ZM86 5H96V16H86Z"
        fill={glass}
      />
      <Path d="M56 5H61.6V26.5H56ZM62.6 5H68.2V26.5H62.6Z" fill={glass} />
      <Path d="M99 5H104V26.5H99ZM105 5H110V26.5H105Z" fill={glass} />
      <Path d="M112.5 5H116.6Q117 5 117.1 6L118.3 17H112.5Z" fill={glass} />
      {[29, 90].map((x) => (
        <Wheel key={x} x={x} tyre={tyre} hub={body} />
      ))}
    </Svg>
  );
}

function Wheel({ x, tyre, hub }: { x: number; tyre: string; hub: string }) {
  return (
    <>
      <Circle cx={x} cy={26} r={5} fill={tyre} />
      <Circle cx={x} cy={26} r={2.1} fill={hub} />
    </>
  );
}
