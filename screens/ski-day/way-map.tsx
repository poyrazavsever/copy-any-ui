import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { type SharedValue, useAnimatedProps } from "react-native-reanimated";
import { Path } from "react-native-svg";
import { LIFTS, RUNS, SPOTS, type Spot } from "./data";
import { Mountain, onPhone } from "./mountain";
import { colors, fonts, tight } from "./theme";
import { liftLine, runLine, type Step } from "./way";

const LitPath = Animated.createAnimatedComponent(Path);
const QUIET = [
  ...RUNS.filter((run) => !run.closed).map((run) => ({ key: run.name, line: runLine(run) })),
  ...LIFTS.map((lift) => ({ key: lift.name, line: liftLine(lift) })),
];
const NAMES: Spot[] = ["summit", "saddle", "hut", "middle", "village", "farm"];

type Props = {
  width: number;
  steps: Step[];
  at: SharedValue<number>;
  from: Spot;
  to: Spot;
  onPick: (spot: Spot) => void;
};

/** The same mountain with only one way on it, lit step by step. */
export function WayMap({ width, steps, at, from, to, onPick }: Props) {
  return (
    <Mountain
      width={width}
      sky={colors.deep}
      far={colors.deepSoft}
      over={
        <View style={StyleSheet.absoluteFill}>
          {NAMES.map((spot) => {
            const { name, x, y } = SPOTS[spot];
            const used = spot === from || spot === to;
            return (
              <Pressable
                key={spot}
                role="button"
                aria-label={`Pick ${name}`}
                onPress={() => onPick(spot)}
                style={[styles.spot, onPhone(x, y, width)]}
              >
                <View style={[styles.name, used && { backgroundColor: colors.pinkDeep }]}>
                  <Text maxFontSizeMultiplier={1} style={[styles.word, used && styles.usedWord]}>
                    {name}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      }
    >
      {QUIET.map(({ key, line }) => (
        <Path key={key} d={line.d} stroke={colors.line} strokeWidth={4} fill="none" />
      ))}
      {steps.map((step, index) => (
        <Lit key={`${step.from}-${step.to}`} step={step} index={index} at={at} />
      ))}
    </Mountain>
  );
}

function Lit({ step, index, at }: { step: Step; index: number; at: SharedValue<number> }) {
  const { d, length } = step.line;
  const draw = useAnimatedProps(() => {
    const part = Math.min(1, Math.max(0, at.get() - index));
    return { strokeDashoffset: length * (1 - part), strokeOpacity: part > 0 ? 1 : 0 };
  });
  // You ski the thick lines and sit on the thin ones.
  return (
    <LitPath
      d={d}
      animatedProps={draw}
      stroke={colors.pink}
      strokeWidth={step.kind === "run" ? 10 : 4}
      strokeDasharray={`${length} ${length + 20}`}
      strokeLinejoin="round"
      fill="none"
    />
  );
}

const styles = StyleSheet.create({
  // The finger gets more room than the name takes.
  spot: {
    position: "absolute",
    width: 104,
    height: 44,
    marginLeft: -52,
    marginTop: -22,
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    paddingHorizontal: 11,
    paddingVertical: 4,
    backgroundColor: colors.snow,
    borderWidth: 2,
    borderColor: colors.deep,
    borderRadius: 16,
  },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.deep },
  usedWord: { color: colors.snow },
});
