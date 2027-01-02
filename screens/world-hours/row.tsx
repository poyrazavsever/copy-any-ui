import { ArrowDown, ArrowUp, GripHorizontal, type LucideIcon, X } from "lucide-react-native";
import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { NOW, nameOf, ON_CLOCK, type Place } from "./data";
import { skyAt } from "./sky";
import { colors, fonts, tight } from "./theme";
import { aheadOf, clock, dayOf, longGap, weekday } from "./time";

const ROW = 72;
const LINE = 2;
const BREAK = 40;
const GLIDE = { stiffness: 320, damping: 32 };

/** Where a row starts. After the clock's four there is a gap. */
export function topOf(index: number) {
  "worklet";
  return index * (ROW + LINE) + (index >= ON_CLOCK ? BREAK : 0);
}

type Props = {
  place: Place;
  home: Place;
  index: number;
  count: number;
  /** Shows the buttons. */
  open: boolean;
  onOpen: () => void;
  onHold: (held: boolean) => void;
  onMove: (to: number) => void;
  onRemove?: () => void;
};

export function PlaceRow(props: Props) {
  const { place, home, index, count, open, onOpen, onHold, onMove, onRemove } = props;
  const still = useReducedMotion();
  const y = useSharedValue(topOf(index));
  const began = useSharedValue(0);
  const held = useSharedValue(false);

  useEffect(() => {
    if (!held.get()) y.set(still ? topOf(index) : withSpring(topOf(index), GLIDE));
  }, [index, still, y, held]);

  const pan = usePanGesture({
    minDistance: 0,
    onBegin: () => {
      "worklet";
      held.set(true);
      began.set(y.get());
      scheduleOnRN(onHold, true);
    },
    onUpdate: (event) => {
      "worklet";
      const next = Math.min(topOf(count - 1), Math.max(0, began.get() + event.translationY));
      y.set(next);
      // The others make room as soon as this row is closest to their place.
      let to = 0;
      for (let i = 1; i < count; i++) {
        if (Math.abs(topOf(i) - next) < Math.abs(topOf(to) - next)) to = i;
      }
      if (to !== index) scheduleOnRN(onMove, to);
    },
    onFinalize: () => {
      "worklet";
      held.set(false);
      y.set(still ? topOf(index) : withSpring(topOf(index), GLIDE));
      scheduleOnRN(onHold, false);
    },
  });
  const spot = useAnimatedStyle(() => ({
    zIndex: held.get() ? 2 : 1,
    boxShadow: held.get() ? "0 8px 24px rgba(16, 19, 27, 0.22)" : "0 0 0 rgba(16, 19, 27, 0)",
    transform: [{ translateY: y.get() }],
  }));

  const name = nameOf(place);
  const gap = place.home ? "home" : longGap(aheadOf(home.zone, place.zone, NOW));
  const day = dayOf(place.zone, NOW);
  const other = day === dayOf(home.zone, NOW) ? "" : `, ${weekday(day)}`;

  return (
    <Animated.View style={[styles.row, spot]}>
      <View style={[styles.sky, { backgroundColor: skyAt(place, NOW) }]} />
      <Pressable
        role="button"
        aria-expanded={open}
        aria-label={`${name}, ${place.city}, ${clock(place.zone, NOW)}${other}, ${gap}`}
        onPress={onOpen}
        style={({ pressed }) => [styles.main, pressed && { opacity: 0.6 }]}
      >
        <View style={styles.words}>
          <Text maxFontSizeMultiplier={1.2} numberOfLines={1} style={styles.name}>
            {name}
          </Text>
          <Text maxFontSizeMultiplier={1.2} numberOfLines={1} style={styles.city}>
            {open ? place.city : `${place.who ? `${place.city}, ` : ""}${gap}${other}`}
          </Text>
        </View>
        {!open && (
          <Text maxFontSizeMultiplier={1.1} style={styles.time}>
            {clock(place.zone, NOW)}
          </Text>
        )}
      </Pressable>
      {open && (
        <>
          {index > 0 && (
            <Tool Icon={ArrowUp} label={`Move ${name} up`} onPress={() => onMove(index - 1)} />
          )}
          {index < count - 1 && (
            <Tool Icon={ArrowDown} label={`Move ${name} down`} onPress={() => onMove(index + 1)} />
          )}
          {onRemove && <Tool Icon={X} label={`Remove ${name}`} onPress={onRemove} />}
        </>
      )}
      <GestureDetector gesture={pan} touchAction="none">
        <View aria-hidden style={styles.grip}>
          <GripHorizontal size={22} color={colors.muted} />
        </View>
      </GestureDetector>
    </Animated.View>
  );
}

type ToolProps = { Icon: LucideIcon; label: string; onPress: () => void };

function Tool({ Icon, label, onPress }: ToolProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.tool, pressed && { backgroundColor: colors.ground }]}
    >
      <Icon size={22} color={colors.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    height: ROW,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
  },
  sky: { width: 12, height: ROW },
  main: { flex: 1, height: ROW, flexDirection: "row", alignItems: "center", paddingLeft: 8 },
  words: { flex: 1, gap: 2 },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 23, color: colors.ink },
  city: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
  time: {
    ...tight,
    fontFamily: fonts.numeral,
    fontSize: 36,
    lineHeight: 42,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  tool: { width: 44, height: 52, alignItems: "center", justifyContent: "center" },
  grip: { width: 50, height: ROW, alignItems: "center", justifyContent: "center" },
});
