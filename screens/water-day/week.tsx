import { Minus, Plus } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { type Day, litres } from "./data";
import { Head, IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";

const STEP = 100;
const LEAST = 500;
const MOST = 4000;
/** The rim of a glass is this much above the goal line. */
const ROOM = 1.25;

type Props = {
  days: Day[];
  goal: number;
  onGoal: (ml: number) => void;
  onBack: () => void;
};

/** Seven tall glasses. Tap one to read it; the line across them is the goal you choose. */
export function Week({ days, goal, onGoal, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [at, setAt] = useState(days.length - 1);
  const [tall, setTall] = useState(0);
  const picked = days[at] ?? days[0];
  // On the narrowest phones the glasses use the margin, so each stays wide enough to tap.
  const side = width < 360 ? 4 : 14;

  return (
    <View
      style={[
        styles.page,
        { paddingTop: insets.top + 8, paddingBottom: Math.max(insets.bottom, 14) + 4 },
      ]}
    >
      <Head title="Your week" onBack={onBack} />
      <View aria-live="polite" style={styles.read}>
        <Text maxFontSizeMultiplier={1.2} style={styles.number}>
          {litres(picked.ml)} <Text style={styles.unit}>litres</Text>
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.day}>
          {at === days.length - 1 ? "Today so far" : picked.name}
        </Text>
      </View>

      <View style={[styles.glasses, { paddingHorizontal: side }]}>
        {days.map((day, index) => (
          <Pressable
            key={day.name}
            role="button"
            aria-label={`${day.name}, ${litres(day.ml)} litres`}
            aria-pressed={index === at}
            onPress={() => setAt(index)}
            style={styles.column}
          >
            <View
              onLayout={
                index === 0 ? (event) => setTall(event.nativeEvent.layout.height) : undefined
              }
              style={styles.glass}
            >
              {tall > 0 && (
                <Level
                  part={Math.min(day.ml / (goal * ROOM), 1)}
                  tall={tall}
                  order={index}
                  dark={index === at}
                />
              )}
              {tall > 0 && <GlassEdge wide={(width - side * 2) / 7 - 6} tall={tall} />}
            </View>
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.letter, index === at && styles.letterOn]}
            >
              {day.name.slice(0, 2)}
            </Text>
          </Pressable>
        ))}
        <View
          aria-hidden
          style={[styles.line, { top: tall * (1 - 1 / ROOM), left: side, right: side }]}
        />
      </View>

      <View style={styles.goal}>
        <View style={styles.goalWords}>
          <Text maxFontSizeMultiplier={1.3} style={styles.goalNumber}>
            {litres(goal)} litres
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.goalText}>
            The goal you chose
          </Text>
        </View>
        <IconButton
          icon={Minus}
          label="Lower goal"
          off={goal <= LEAST}
          onPress={() => onGoal(goal - STEP)}
        />
        <IconButton
          icon={Plus}
          label="Higher goal"
          off={goal >= MOST}
          onPress={() => onGoal(goal + STEP)}
        />
      </View>
    </View>
  );
}

/** Cuts the column into a glass that narrows to its foot, by covering what lies outside it. */
function GlassEdge({ wide, tall }: { wide: number; tall: number }) {
  const inset = wide * 0.13;
  const foot = 9;
  const glass = `M0 0L${inset} ${tall - foot}Q${inset + 1} ${tall} ${inset + foot} ${tall}H${wide - inset - foot}Q${wide - inset - 1} ${tall} ${wide - inset} ${tall - foot}L${wide} 0Z`;
  return (
    <Svg
      aria-hidden
      width={wide + 4}
      height={tall + 4}
      viewBox={`-2 -2 ${wide + 4} ${tall + 4}`}
      style={styles.edge}
    >
      <Path
        d={`M-2 -2H${wide + 2}V${tall + 2}H-2Z${glass}`}
        fillRule="evenodd"
        fill={colors.chalk}
      />
    </Svg>
  );
}

type LevelProps = { part: number; tall: number; order: number; dark: boolean };

/** The glasses fill one after another when the page opens. */
function Level({ part, tall, order, dark }: LevelProps) {
  const still = useReducedMotion();
  const at = useSharedValue(still ? part : 0);
  const opened = useSharedValue(false);
  useEffect(() => {
    const fill = withSpring(part, { stiffness: 90, damping: 17 });
    at.set(still ? part : opened.get() ? fill : withDelay(60 + order * 45, fill));
    opened.set(true);
  }, [part, order, still, at, opened]);
  const move = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - at.get()) * tall }] }));
  return (
    <Animated.View
      style={[
        styles.level,
        { height: tall * 1.1, backgroundColor: dark ? colors.sea : colors.water },
        move,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  read: { paddingHorizontal: 22, paddingTop: 18, paddingBottom: 20 },
  number: { ...tight, fontFamily: fonts.number, fontSize: 64, lineHeight: 72, color: colors.sea },
  unit: { fontSize: 26 },
  day: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 24, color: colors.muted },
  glasses: { flex: 1, flexDirection: "row" },
  column: { flex: 1, paddingHorizontal: 3, gap: 8 },
  glass: {
    flex: 1,
    overflow: "hidden",
    backgroundColor: colors.empty,
  },
  edge: { position: "absolute", top: -2, left: -2 },
  level: { position: "absolute", top: 0, left: 1.5, right: 1.5 },
  letter: {
    ...tight,
    paddingBottom: 4,
    textAlign: "center",
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    color: colors.sea,
  },
  letterOn: { fontFamily: fonts.bold },
  line: { position: "absolute", height: 2, backgroundColor: colors.seaDeep, pointerEvents: "none" },
  goal: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingLeft: 22,
    paddingRight: 16,
    paddingTop: 16,
  },
  goalWords: { flex: 1 },
  goalNumber: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 21,
    lineHeight: 27,
    color: colors.sea,
  },
  goalText: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.muted },
});
