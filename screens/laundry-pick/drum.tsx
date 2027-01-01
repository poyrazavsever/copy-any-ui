import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, ClipPath, Defs, G, Path, Rect } from "react-native-svg";
import { Cloth } from "./clothes";
import { type Counts, PIECES } from "./data";
import { colors } from "./theme";

export type Stage = "wash" | "dry" | "iron" | "home";

/** Where up to seven pieces tumble in the drum: x, y, turned by, size. */
const PLACES = [
  [-46, 44, 20, 1.25],
  [54, 44, -35, 1.2],
  [2, 74, 84, 1.05],
  [58, -2, 130, 1.1],
  [6, 2, 24, 1.1],
  [-66, -18, 160, 1.1],
  [4, -66, 170, 1.1],
] as const;

type Props = { stage: Stage; counts: Counts; size: number };

/** The round window of the machine, and what happens behind it. */
export function Drum({ stage, counts, size }: Props) {
  const still = useReducedMotion();
  const turning = stage === "wash" || stage === "dry";
  const turn = useSharedValue(0);

  useEffect(() => {
    if (!turning || still) return;
    turn.set(0);
    turn.set(
      withRepeat(
        withTiming(360, { duration: stage === "wash" ? 7000 : 4500, easing: Easing.linear }),
        -1,
      ),
    );
    return () => cancelAnimation(turn);
  }, [turning, stage, still, turn]);
  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get()}deg` }] }));

  return (
    <View aria-hidden style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="-150 -150 300 300">
        <Circle r={148} fill={colors.white} />
        <Circle r={122} fill={colors.denim} />
      </Svg>
      {turning && (
        <Animated.View style={[StyleSheet.absoluteFill, spin]}>
          <Svg width={size} height={size} viewBox="-150 -150 300 300">
            {[0, 120, 240].map((angle) => (
              <Rect
                key={angle}
                x={-9}
                y={-122}
                width={18}
                height={34}
                rx={9}
                fill={colors.denimSoft}
                transform={`rotate(${angle})`}
              />
            ))}
            {mixed(counts).map((piece, index) => {
              const [x, y, angle, scale] = PLACES[index] ?? [0, 0, 0, 1];
              return (
                <G
                  key={`${piece.id}-${x}`}
                  transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale}) translate(-32 -32)`}
                >
                  <Cloth id={piece.id} color={piece.color} />
                </G>
              );
            })}
          </Svg>
        </Animated.View>
      )}
      <Svg width={size} height={size} viewBox="-150 -150 300 300" style={StyleSheet.absoluteFill}>
        <Defs>
          <ClipPath id="glass">
            <Circle r={122} />
          </ClipPath>
        </Defs>
        <G clipPath="url(#glass)">
          {stage === "wash" && (
            <Path
              d="M-130 52Q-98 40 -65 52T0 52T65 52T130 52V130H-130Z"
              fill={colors.white}
              opacity={0.34}
            />
          )}
          {stage === "iron" && <Folded />}
          {stage === "home" && <Van />}
        </G>
      </Svg>
    </View>
  );
}

/** The bag's mix in at most seven pieces, one of each kind first. */
function mixed(counts: Counts) {
  const left = { ...counts };
  const list: typeof PIECES = [];
  while (list.length < PLACES.length && PIECES.some((piece) => left[piece.id] > 0)) {
    for (const piece of PIECES) {
      if (left[piece.id] < 1 || list.length === PLACES.length) continue;
      left[piece.id] -= 1;
      list.push(piece);
    }
  }
  return list;
}

function Folded() {
  const stack = [
    { id: "trousers", color: colors.denimSoft },
    { id: "big sheet", color: colors.sky },
    { id: "small sheet", color: colors.cloud },
    { id: "shirts", color: colors.pink },
  ];
  return (
    <G>
      <Rect x={-130} y={66} width={260} height={70} fill={colors.ink} />
      {stack.map(({ id, color }, index) => (
        <Rect
          key={id}
          x={-62 + (index % 2) * 4}
          y={34 - index * 34}
          width={124 - (index % 2) * 8}
          height={30}
          rx={13}
          fill={color}
        />
      ))}
    </G>
  );
}

function Van() {
  return (
    <G>
      <Rect x={-130} y={50} width={260} height={90} fill={colors.ink} />
      <Path
        d="M-88 -44H24Q32 -44 32 -36V44H-80Q-92 44 -92 32V-36Q-92 -44 -88 -44Z"
        fill={colors.white}
      />
      <Path d="M36 -24H60Q68 -24 72 -17L88 8Q92 14 92 22V34Q92 44 82 44H36Z" fill={colors.pink} />
      <Path d="M46 -12H58Q62 -12 64 -8L75 10H46Z" fill={colors.denim} />
      <G transform="translate(-54 -32) scale(0.9)">
        <Cloth id="shirt" color={colors.pink} />
      </G>
      {[-54, 56].map((x) => (
        <G key={x}>
          <Circle cx={x} cy={46} r={19} fill={colors.ink} />
          <Circle cx={x} cy={46} r={8} fill={colors.sky} />
        </G>
      ))}
    </G>
  );
}
