import * as Haptics from "expo-haptics";
import { ChevronDown, ChevronUp } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { colors, fonts, tight } from "./theme";
import { Outside } from "./view";

const RAIL = 66;
/** The bar between the two panes. */
const BAR = 12;
const SPRING = { stiffness: 170, damping: 26, overshootClamping: true };

/** The lower half of the window. Push the rail up as far as you like, or tap it. */
export function Sash({ open, onOpen }: { open: number; onOpen: (open: number) => void }) {
  const still = useReducedMotion();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const way = Math.max(1, size.height - RAIL - BAR);
  const lift = useSharedValue(open);
  const from = useSharedValue(0);
  const held = useSharedValue(false);
  /** A drag that ends on the rail is not a tap. */
  const dragged = useRef(false);

  const settle = (to: number) => {
    "worklet";
    lift.set(still ? to : withSpring(to, SPRING));
  };
  const markDrag = (is: boolean) => {
    dragged.current = is;
  };
  const moveTo = (to: number) => {
    settle(to);
    onOpen(to);
    if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
  };
  const pan = usePanGesture({
    activeOffsetY: [-6, 6],
    onBegin: () => {
      "worklet";
      scheduleOnRN(markDrag, false);
    },
    onActivate: () => {
      "worklet";
      held.set(true);
      from.set(lift.get());
      scheduleOnRN(markDrag, true);
    },
    onUpdate: (event) => {
      "worklet";
      lift.set(Math.min(1, Math.max(0, from.get() - event.translationY / way)));
    },
    onFinalize: () => {
      "worklet";
      if (!held.get()) return;
      held.set(false);
      // A window that is nearly shut, or nearly open, goes all the way.
      const at = lift.get();
      const to = at < 0.1 ? 0 : at > 0.9 ? 1 : Math.round(at * 10) / 10;
      settle(to);
      scheduleOnRN(onOpen, to);
    },
  });
  // The minutes follow the window while the finger still moves it.
  useAnimatedReaction(
    () => (held.get() ? Math.round(lift.get() * 10) / 10 : -1),
    (now, before) => {
      if (now >= 0 && before !== null && now !== before) scheduleOnRN(onOpen, now);
    },
  );
  useEffect(() => {
    if (!held.get()) lift.set(still ? open : withSpring(open, SPRING));
  }, [open, still, lift, held]);

  const sash = useAnimatedStyle(() => ({ transform: [{ translateY: -lift.get() * way }] }));
  const Icon = open > 0 ? ChevronDown : ChevronUp;

  return (
    <View style={styles.half} onLayout={(event) => setSize(event.nativeEvent.layout)}>
      <View style={styles.hole}>
        <Outside width={size.width} height={size.height - BAR} />
      </View>
      <Animated.View style={[styles.sash, sash]}>
        <View style={styles.glass} />
        <GestureDetector gesture={pan} touchAction="none">
          <Pressable
            role="button"
            aria-label={open > 0 ? "Shut the window" : "Open the window"}
            accessibilityActions={[
              { name: "activate" },
              { name: "increment", label: "Open further" },
              { name: "decrement", label: "Shut a little" },
            ]}
            onAccessibilityAction={({ nativeEvent: { actionName } }) => {
              if (actionName === "activate") moveTo(open > 0 ? 0 : 1);
              if (actionName === "increment") moveTo(Math.min(1, open + 0.25));
              if (actionName === "decrement") moveTo(Math.max(0, open - 0.25));
            }}
            onPress={() => {
              if (!dragged.current) moveTo(open > 0 ? 0 : 1);
            }}
            style={styles.rail}
          >
            <Text maxFontSizeMultiplier={1.15} style={styles.word}>
              {open > 0 ? "Slide down to shut" : "Slide up to open"}
            </Text>
            <Icon size={28} strokeWidth={2.4} color={colors.ink} />
          </Pressable>
        </GestureDetector>
      </Animated.View>
      <View style={styles.bar} />
    </View>
  );
}

const styles = StyleSheet.create({
  half: { flexGrow: 1, flexBasis: 0, minHeight: 170 },
  hole: {
    ...StyleSheet.absoluteFill,
    top: BAR,
    overflow: "hidden",
    backgroundColor: colors.sky,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  bar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: BAR,
    backgroundColor: colors.frame,
  },
  sash: { ...StyleSheet.absoluteFill, top: BAR },
  glass: { flex: 1, backgroundColor: colors.fog },
  rail: {
    height: RAIL,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    backgroundColor: colors.frame,
    boxShadow: "0px 6px 0px rgba(30, 51, 67, 0.16)",
  },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 20, color: colors.ink },
});
