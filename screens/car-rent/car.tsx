import type { ReactNode } from "react";
import { View } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import type { Kind, Side } from "./data";
import { face, GROUND, SHAPES } from "./shapes";
import { colors } from "./theme";

type Look = { paint: string; glass: string; lit?: boolean };
type SideProps = Look & {
  kind: Kind;
  /** Pixels for one centimetre. */
  scale: number;
  /** How far the car has rolled to the left, in pixels. */
  rolled?: SharedValue<number>;
};

/** A car from the side. It looks to the left. */
export function CarSide({ kind, scale, paint, glass, lit, rolled }: SideProps) {
  const shape = SHAPES[kind];
  const top = GROUND - shape.high;
  return (
    <View style={{ width: shape.long * scale, height: shape.high * scale }}>
      {/* Drawn with the nose to the right, then turned round. */}
      <View style={{ transform: [{ scaleX: -1 }] }}>
        <Svg
          width={shape.long * scale}
          height={shape.high * scale}
          viewBox={`0 ${top} ${shape.long} ${shape.high}`}
        >
          <Path d={shape.body} fill={paint} />
          <Path d={shape.glass} fill={glass} />
          <Path d={shape.seams} stroke={glass} strokeOpacity={0.35} strokeWidth={2.5} fill="none" />
          <Rect x={4} y={shape.lamp - 8} width={12} height={26} rx={4} fill={colors.red} />
          <Path
            d={`M${shape.long - 40} ${shape.lamp}H${shape.long - 14}Q${shape.long - 7} ${shape.lamp + 6} ${shape.long - 6} ${shape.lamp + 16}H${shape.long - 32}Z`}
            fill={lit ? colors.fresh : colors.white}
            stroke={glass}
            strokeWidth={2}
          />
          {shape.wheels.map((x) => (
            <Circle key={x} cx={x} cy={172} r={shape.wheel + 6} fill={colors.glassDark} />
          ))}
        </Svg>
      </View>
      {shape.wheels.map((x) => (
        <Wheel
          key={x}
          x={(shape.long - x) * scale}
          radius={shape.wheel * scale}
          rolled={rolled}
          bottom={0}
        />
      ))}
    </View>
  );
}

type WheelProps = { x: number; radius: number; bottom: number; rolled?: SharedValue<number> };
function Wheel({ x, radius, bottom, rolled }: WheelProps) {
  // A wheel turns once for every length of its own edge.
  const turn = useAnimatedStyle(() => ({
    transform: [{ rotate: `${-(rolled?.get() ?? 0) / radius}rad` }],
  }));
  return (
    <Animated.View style={[{ position: "absolute", left: x - radius, bottom }, turn]}>
      <Svg width={radius * 2} height={radius * 2} viewBox="0 0 64 64">
        <Circle cx={32} cy={32} r={32} fill="#1A2224" />
        <Circle cx={32} cy={32} r={20} fill="#C9D4D6" />
        <Path
          d="M32 12V52M14.700 22L49.300 42M49.300 22L14.700 42"
          stroke="#1A2224"
          strokeWidth={4}
        />
        <Circle cx={32} cy={32} r={5} fill="#C9D4D6" />
      </Svg>
    </Animated.View>
  );
}

/** A car from the front or the back. */
export function CarFace({ kind, scale, paint, glass, lit, back }: SideProps & { back: boolean }) {
  const { wide, body, glass: pane, top, belt } = face(kind);
  const high = GROUND - top;
  const lamp = lit && !back ? colors.fresh : back ? colors.red : colors.white;
  return (
    <Svg width={wide * scale} height={high * scale} viewBox={`0 ${top} ${wide} ${high}`}>
      <Rect x={16} y={150} width={28} height={50} rx={6} fill={colors.glassDark} />
      <Rect x={136} y={150} width={28} height={50} rx={6} fill={colors.glassDark} />
      <Rect x={0} y={belt - 12} width={24} height={15} rx={6} fill={paint} />
      <Rect x={156} y={belt - 12} width={24} height={15} rx={6} fill={paint} />
      <Path d={body} fill={paint} />
      <Path d={pane} fill={glass} />
      {[20, back ? 146 : 128].map((x) => (
        <Rect
          key={x}
          x={x}
          y={belt + (back ? 10 : 16)}
          width={back ? 14 : 32}
          height={back ? 32 : 15}
          rx={5}
          fill={lamp}
          stroke={glass}
          strokeWidth={2}
        />
      ))}
      <Rect x={64} y={belt + 42} width={52} height={14} rx={3} fill={colors.white} />
      <Path
        d={back ? `M36 ${belt + 6}H144` : `M62 ${belt + 24}H118`}
        stroke={glass}
        strokeOpacity={0.35}
        strokeWidth={3}
      />
    </Svg>
  );
}

/** The car from any of its four sides, as big as the room allows. */
export function CarFrom({ side, ...look }: Look & { side: Side; kind: Kind; scale: number }) {
  let car: ReactNode = <CarSide {...look} />;
  if (side === "right") car = <View style={{ transform: [{ scaleX: -1 }] }}>{car}</View>;
  if (side === "front" || side === "back") car = <CarFace {...look} back={side === "back"} />;
  return car;
}
