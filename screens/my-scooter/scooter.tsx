import { StyleSheet, Text, View } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import Svg, { Circle, Line, Path, Rect } from "react-native-svg";
import { colors, fonts, tight } from "./theme";

/** The drawing is 400 wide and 388 high; everything below is in these units. */
export const FRAME = { wide: 400, high: 388 };
/** The hinge at the foot of the stem, and how far the stem turns to lie over the deck. */
const HINGE = { x: 92, y: 250 };
const TURN = 87;

const FRONT = { x: 62, y: 332 };
const REAR = { x: 338, y: 332 };
const TYRE = 41;
/** The battery window in the side of the deck. */
const CELL = { x: 126, y: 303, wide: 154, high: 30 };

type Props = {
  width: number;
  charge: number;
  /** 0 stands up, 1 is folded flat. */
  fold: SharedValue<number>;
  /** The tyres need to stand out from the page behind them. */
  tyre: string;
};

/** The scooter from the side, facing left. Only the stem moves, so it has its own layer. */
export function Scooter({ width, charge, fold, tyre }: Props) {
  const scale = width / FRAME.wide;
  const box = { width, height: FRAME.high * scale };
  const view = `0 0 ${FRAME.wide} ${FRAME.high}`;
  const stem = useAnimatedStyle(() => ({ transform: [{ rotate: `${fold.get() * TURN}deg` }] }));
  const round = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;
  const filled = (CELL.wide * charge) / 100;

  return (
    <View
      accessible
      role="img"
      aria-label={`Your scooter, ${charge} percent charged`}
      style={box}
      pointerEvents="none"
    >
      <Animated.View style={[StyleSheet.absoluteFill, styles.stem, stem]}>
        <Svg width={box.width} height={box.height} viewBox={view}>
          {/* Brake lever, grip, stem, display, lamp */}
          <Path {...round} d="M124 44L152 62" stroke={colors.onCobalt} strokeWidth={5} />
          <Path {...round} d="M118 32L158 38" stroke={tyre} strokeWidth={15} />
          <Path {...round} d="M92 250L115 36" stroke={colors.white} strokeWidth={17} />
          <Path {...round} d="M102 26L122 33" stroke={colors.white} strokeWidth={19} />
          <Rect x={89} y={58} width={17} height={22} rx={7} fill={colors.yellow} />
        </Svg>
      </Animated.View>

      <Svg width={box.width} height={box.height} viewBox={view} style={StyleSheet.absoluteFill}>
        <Wheel {...FRONT} tyre={tyre} />
        <Wheel {...REAR} tyre={tyre} />
        {/* Mudguards */}
        <Path {...round} d="M14 316A51 51 0 0 1 103 302" stroke={colors.onCobalt} strokeWidth={8} />
        <Path
          {...round}
          d="M292 310A51 51 0 0 1 388 322"
          stroke={colors.onCobalt}
          strokeWidth={8}
        />
        {/* Fork, neck and the arm to the back wheel */}
        <Path {...round} d="M92 250L62 332" stroke={colors.white} strokeWidth={13} />
        <Path
          {...round}
          d="M92 250C94 292 102 318 140 318"
          stroke={colors.white}
          strokeWidth={19}
        />
        <Line x1={280} y1={318} x2={338} y2={332} stroke={colors.white} strokeWidth={13} />
        <Circle cx={FRONT.x} cy={FRONT.y} r={10} fill={colors.white} />
        <Circle cx={REAR.x} cy={REAR.y} r={10} fill={colors.white} />
        <Rect x={114} y={294} width={178} height={48} rx={16} fill={colors.white} />
        <Rect x={CELL.x} y={CELL.y} width={CELL.wide} height={CELL.high} rx={9} fill={tyre} />
        <Rect x={CELL.x} y={CELL.y} width={filled} height={CELL.high} rx={9} fill={colors.yellow} />
        <Circle cx={HINGE.x} cy={HINGE.y} r={13} fill={colors.white} />
        <Circle cx={HINGE.x} cy={HINGE.y} r={5} fill={tyre} />
      </Svg>

      <View
        style={[
          styles.label,
          {
            // A short filling has no room for the number, so it moves next to it.
            left: (CELL.x + (charge < 35 ? filled : 0) + 10) * scale,
            top: CELL.y * scale,
            height: CELL.high * scale,
          },
        ]}
      >
        <Text
          allowFontScaling={false}
          style={[
            styles.charge,
            { fontSize: Math.max(13, 19 * scale) },
            charge < 35 && { color: colors.white },
          ]}
        >
          {charge}%
        </Text>
      </View>
    </View>
  );
}

function Wheel({ x, y, tyre }: { x: number; y: number; tyre: string }) {
  return (
    <>
      <Circle cx={x} cy={y} r={TYRE - 6} fill={colors.onCobalt} />
      <Circle cx={x} cy={y} r={TYRE} fill="none" stroke={tyre} strokeWidth={15} />
    </>
  );
}

const styles = StyleSheet.create({
  stem: { transformOrigin: `${(HINGE.x / FRAME.wide) * 100}% ${(HINGE.y / FRAME.high) * 100}%` },
  label: { position: "absolute", justifyContent: "center" },
  charge: { ...tight, fontFamily: fonts.heavy, color: colors.ink },
});
