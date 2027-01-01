import { Bell, ChartColumn, ChevronsUpDown } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { type Drink, litres, TODAY } from "./data";
import { Drinks } from "./drinks";
import { IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";
import { Water } from "./water";

const STEP = 50;
const MOST = 5000;
const FILL = { stiffness: 70, damping: 15, mass: 1 };

type Props = {
  ml: number;
  goal: number;
  onChange: (ml: number) => void;
  onOpen: (page: "times" | "week") => void;
};

/** The page is the glass. Tap what you drank, or pull the water to where it should be. */
export function Today({ ml, goal, onChange, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height: windowHeight } = useWindowDimensions();
  const [height, setHeight] = useState(windowHeight);
  const still = useReducedMotion();
  const [last, setLast] = useState<{ drink: Drink; from: number } | null>(null);

  const goalTop = insets.top + 84;
  const perMl = (height - goalTop) / goal;
  const rest = Math.max(height - ml * perMl, -30);
  const surface = useSharedValue(rest);
  const from = useSharedValue(0);
  const held = useSharedValue(false);
  const roll = useSharedValue(0.3);
  const swell = useSharedValue(0.5);

  useEffect(() => {
    if (held.get()) return;
    surface.set(still ? rest : withSpring(rest, FILL));
  }, [rest, still, surface, held]);

  // A drink makes one big wave that runs out. The water never moves on its own.
  const splash = () => {
    if (still) return;
    roll.set(withTiming(roll.get() + 1.6, { duration: 2600, easing: Easing.out(Easing.cubic) }));
    swell.set(withSequence(withTiming(1, { duration: 200 }), withTiming(0.5, { duration: 2200 })));
  };

  const add = (drink: Drink) => {
    setLast({ drink, from: ml });
    onChange(Math.min(ml + drink.ml, MOST));
    splash();
  };
  const set = (next: number) => {
    setLast(null);
    onChange(Math.min(Math.max(next, 0), MOST));
  };

  const pull = usePanGesture({
    activeOffsetY: [-6, 6],
    onActivate: () => {
      held.set(true);
      from.set(surface.get());
    },
    onUpdate: (event) => {
      const top = Math.min(Math.max(from.get() + event.translationY, 0), height);
      surface.set(top);
      if (!still) roll.set(roll.get() + Math.abs(event.changeY) / 500);
      scheduleOnRN(set, Math.round((height - top) / perMl / STEP) * STEP);
    },
    onFinalize: () => {
      if (!held.get()) return;
      held.set(false);
      const near = Math.round((height - surface.get()) / perMl / STEP) * STEP;
      surface.set(still ? height - near * perMl : withSpring(height - near * perMl, FILL));
    },
  });

  const handle = useAnimatedStyle(() => ({
    // Stays in reach when the glass is empty, and below the buttons at the top when it is full.
    transform: [{ translateY: Math.min(Math.max(surface.get(), goalTop), height - 190) - 24 }],
  }));

  const size = Math.min(width * 0.37, height * 0.21, 156);
  const left = goal - ml;

  return (
    <View style={styles.page} onLayout={(event) => setHeight(event.nativeEvent.layout.height)}>
      <Water width={width} height={height} surface={surface} roll={roll} swell={swell} />
      <GestureDetector gesture={pull}>
        <View
          role="slider"
          aria-label="Water today"
          aria-valuemin={0}
          aria-valuemax={MOST}
          aria-valuenow={ml}
          accessibilityValue={{ min: 0, max: MOST, now: ml, text: `${litres(ml)} litres` }}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(event) =>
            set(ml + (event.nativeEvent.actionName === "increment" ? STEP : -STEP))
          }
          style={StyleSheet.absoluteFill}
        >
          <View style={[styles.goal, { top: goalTop }]} />
          <Animated.View style={[styles.handle, handle]}>
            <ChevronsUpDown size={22} color={colors.sea} />
          </Animated.View>
        </View>
      </GestureDetector>

      <View style={[styles.head, { top: insets.top + 8 }]}>
        <Text role="heading" maxFontSizeMultiplier={1.3} style={styles.day}>
          {TODAY}
        </Text>
        <IconButton icon={Bell} label="Reminder times" onPress={() => onOpen("times")} />
        <IconButton icon={ChartColumn} label="Your week" onPress={() => onOpen("week")} />
      </View>

      <View style={[styles.middle, { top: goalTop + 8 }]}>
        <Text maxFontSizeMultiplier={1.2} style={styles.goalText}>
          Your goal, {litres(goal)} litres
        </Text>
        <Text
          aria-live="polite"
          maxFontSizeMultiplier={1}
          style={[
            styles.number,
            { marginTop: height * 0.045, fontSize: size, lineHeight: size * 1.1 },
          ]}
        >
          {litres(ml)}
        </Text>
        <Text maxFontSizeMultiplier={1.2} style={styles.unit}>
          {left > 0 ? `litres, ${litres(left)} to go` : "litres, goal reached"}
        </Text>
      </View>

      <View style={[styles.bottom, { bottom: Math.max(insets.bottom, 14) + 4 }]}>
        {last && (
          <Pressable
            role="button"
            onPress={() => set(last.from)}
            style={({ pressed }) => [styles.undo, pressed && { opacity: 0.6 }]}
          >
            <Text maxFontSizeMultiplier={1.2} style={styles.undoText}>
              Undo {last.drink.name.toLowerCase()}
            </Text>
          </Pressable>
        )}
        <Drinks small={height < 620} onAdd={add} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: "hidden" },
  goal: {
    position: "absolute",
    left: 22,
    right: 22,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.sea,
  },
  handle: {
    position: "absolute",
    right: 20,
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
    boxShadow: "0 3px 10px rgba(7,55,57,0.16)",
  },
  head: {
    position: "absolute",
    left: 22,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  day: { ...tight, flex: 1, fontFamily: fonts.bold, fontSize: 24, color: colors.sea },
  middle: { position: "absolute", left: 22, right: 74, pointerEvents: "none" },
  goalText: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.sea },
  number: {
    ...tight,
    marginLeft: -5,
    letterSpacing: 2,
    fontFamily: fonts.number,
    color: colors.seaDeep,
  },
  unit: { ...tight, fontFamily: fonts.body, fontSize: 21, lineHeight: 28, color: colors.seaDeep },
  bottom: { position: "absolute", left: 16, right: 16, gap: 10, pointerEvents: "box-none" },
  undo: {
    alignSelf: "flex-start",
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 20,
    borderRadius: 22,
    backgroundColor: colors.white,
  },
  undoText: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.sea },
});
