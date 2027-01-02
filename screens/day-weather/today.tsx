import * as Haptics from "expo-haptics";
import { Droplet, Wind } from "lucide-react-native";
import { Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  interpolateColor,
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { clock, HOURS, inkOn, LAST, type Place, skyAt, wordsAt } from "./data";
import { Rain, useTabSpace } from "./parts";
import { Strip } from "./strip";
import { fonts, tight } from "./theme";

const SETTLE = { stiffness: 170, damping: 26 };
/** How far a flick carries on, in seconds of its speed. */
const CARRY = 0.16;

type Props = { place: Place; shown: number; onHour: (hour: number) => void };

/** Drag up or down anywhere: the hours pass, and the sky, degrees, wind and words follow. */
export function Today({ place, shown, onHour }: Props) {
  const insets = useSafeAreaInsets();
  const bottom = useTabSpace();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const hour = useSharedValue(shown);
  const from = useSharedValue(shown);

  const band = height < 640 ? 52 : 66;
  const strip = width < 350 ? 84 : 98;
  const line = Math.round(height * 0.5);
  const skies = HOURS.map((at) => skyAt(place, at));
  const ink = inkOn(skies[shown]);
  const rain = place.rain[shown];
  // Two digits fill the width; a minus sign gets the same room.
  const signs = Math.max(2, ...place.degrees.map((one) => `${one}`.length));
  const size = Math.min(((width - strip - 24) * 1.84) / signs, height * 0.37, 330);

  const tick = (next: number) => {
    onHour(next);
    if (Platform.OS !== "web") Haptics.selectionAsync();
  };
  useAnimatedReaction(
    () => Math.round(hour.get()),
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(tick, now);
    },
  );

  const go = (to: number) => {
    const next = Math.min(LAST, Math.max(0, to));
    hour.set(still ? next : withSpring(next, SETTLE));
  };
  const pan = usePanGesture({
    activeOffsetY: [-6, 6],
    onActivate: () => {
      "worklet";
      from.set(hour.get());
    },
    onUpdate: (event) => {
      "worklet";
      hour.set(Math.min(LAST, Math.max(0, from.get() - event.translationY / band)));
    },
    onDeactivate: (event) => {
      "worklet";
      const to = Math.round(hour.get() - (event.velocityY * CARRY) / band);
      const next = Math.min(LAST, Math.max(0, to));
      hour.set(still ? next : withSpring(next, SETTLE));
    },
  });
  const tap = useTapGesture({
    onActivate: (event) => {
      "worklet";
      if (event.x < width - strip) return;
      const to = Math.floor(hour.get() + 0.5 + (event.y - line) / band);
      const next = Math.min(LAST, Math.max(0, to));
      hour.set(still ? next : withSpring(next, SETTLE));
    },
  });
  const gesture = useExclusiveGestures(pan, tap);

  const sky = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(hour.get(), HOURS, skies),
  }));
  // The figure leans a little towards the next hour before it changes.
  const lean = useAnimatedStyle(() => ({
    transform: [{ translateY: (Math.round(hour.get()) - hour.get()) * (still ? 0 : 36) }],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.page, sky]}>
        {!!rain && (
          <Rain width={width} height={height} wind={place.wind[shown]} color={`${ink}59`} falling />
        )}
        <View
          role="slider"
          accessible
          tabIndex={0}
          aria-label="Hour of the day"
          aria-valuemin={0}
          aria-valuemax={LAST}
          aria-valuenow={shown}
          aria-valuetext={`${clock(shown)}, ${place.degrees[shown]} degrees`}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(event) =>
            go(shown + (event.nativeEvent.actionName === "increment" ? 1 : -1))
          }
          style={[styles.strip, { width: strip }]}
        >
          <Strip place={place} hour={hour} shown={shown} width={strip} band={band} line={line} />
        </View>

        <View
          pointerEvents="box-none"
          style={[styles.left, { right: strip, paddingTop: insets.top + 8, paddingBottom: bottom }]}
        >
          <View style={styles.top}>
            <Text maxFontSizeMultiplier={1.15} style={[styles.place, { color: ink }]}>
              {place.name}
            </Text>
            {shown !== place.now && (
              <Pressable
                role="button"
                onPress={() => go(place.now)}
                style={({ pressed }) => [styles.back, pressed && { opacity: 0.6 }]}
              >
                <Text
                  maxFontSizeMultiplier={1.1}
                  style={[styles.place, styles.backWord, { color: ink }]}
                >
                  Back to now
                </Text>
              </Pressable>
            )}
          </View>
          <Text
            role="heading"
            aria-live="polite"
            maxFontSizeMultiplier={1.15}
            style={[styles.says, height < 640 && styles.saysSmall, { color: ink }]}
          >
            {wordsAt(place, shown)}
          </Text>

          <View pointerEvents="none" style={styles.low}>
            <Animated.View style={lean}>
              <Text
                maxFontSizeMultiplier={1}
                style={[styles.degrees, { color: ink, fontSize: size, lineHeight: size * 0.96 }]}
              >
                {place.degrees[shown]}°
              </Text>
            </Animated.View>
            <View style={styles.facts}>
              <Wind size={20} strokeWidth={1.75} color={ink} />
              <Text maxFontSizeMultiplier={1.15} style={[styles.fact, { color: ink }]}>
                {place.wind[shown]} km/h
              </Text>
              <Droplet size={19} strokeWidth={1.75} color={ink} style={{ marginLeft: 14 }} />
              <Text maxFontSizeMultiplier={1.15} style={[styles.fact, { color: ink }]}>
                {rain ? `${rain} mm` : "Dry"}
              </Text>
            </View>
          </View>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: "hidden" },
  strip: { position: "absolute", top: 0, right: 0, bottom: 0, overflow: "hidden" },
  left: { position: "absolute", top: 0, left: 0, bottom: 0, paddingLeft: 24 },
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 48,
    paddingRight: 16,
  },
  place: { ...tight, fontFamily: fonts.bold, fontSize: 17, lineHeight: 22 },
  back: { minHeight: 48, justifyContent: "center" },
  backWord: { fontFamily: fonts.body, textDecorationLine: "underline" },
  says: {
    ...tight,
    marginTop: 6,
    paddingRight: 16,
    fontFamily: fonts.bold,
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.7,
  },
  saysSmall: { fontSize: 24, lineHeight: 29 },
  low: { flex: 1, justifyContent: "flex-end", paddingBottom: 14 },
  degrees: { ...tight, marginLeft: -4, fontFamily: fonts.huge, letterSpacing: -2 },
  facts: { flexDirection: "row", alignItems: "center", gap: 7 },
  fact: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 22 },
});
