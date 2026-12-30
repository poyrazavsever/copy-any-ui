import { Outfit_400Regular } from "@expo-google-fonts/outfit/400Regular";
import { Outfit_500Medium } from "@expo-google-fonts/outfit/500Medium";
import { useFonts } from "expo-font";
import * as Haptics from "expo-haptics";
import { useState } from "react";
import { Platform, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
  useAnimatedReaction,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { AlarmButton, Days, TimeRow } from "./controls";
import { Ring } from "./ring";
import { colors } from "./theme";
import { clock, type Grip, move, type Night, snap } from "./time";

/** Bed at 23:15 and up at 7:00 the next day (that is why a day is added), on weekdays. */
const START: { night: Night; days: string[] } = {
  night: { bed: 23 * 60 + 15, up: 24 * 60 + 7 * 60 },
  days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
};
const WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
/** A few still stars around the ring: across, down (parts of the ring's box) and size. */
const STARS = [
  [0.03, 0.06, 2.5],
  [0.93, 0.02, 1.8],
  [0.99, 0.12, 3],
  [0.02, 0.95, 1.8],
  [0.95, 0.96, 2.5],
] as const;
const SPRING = { stiffness: 260, damping: 26 };

export default function SleepAlarm() {
  const [ready] = useFonts({ Outfit_400Regular, Outfit_500Medium });
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const night = useSharedValue(START.night);
  const [shown, setShown] = useState(START.night);
  const [days, setDays] = useState(START.days);
  const [set, setSet] = useState(false);

  const show = (next: Night) => {
    setShown(next);
    setSet(false);
    if (Platform.OS !== "web") Haptics.selectionAsync();
  };

  // The ring follows the finger exactly; the words change with every five minutes.
  useAnimatedReaction(
    () => `${snap(night.get().bed)} ${snap(night.get().up)}`,
    (now, before) => {
      if (before === null || now === before) return;
      const { bed, up } = night.get();
      scheduleOnRN(show, { bed: snap(bed), up: snap(up) });
    },
  );

  if (!ready) return <View style={styles.screen} />;

  const settle = () => {
    "worklet";
    const { bed, up } = night.get();
    const rest = { bed: snap(bed), up: snap(up) };
    night.set(still ? rest : withSpring(rest, SPRING));
  };
  const step = (grip: Grip, by: number) => night.set(move(shown, grip, by));

  const small = height < 640;
  const size = Math.min(width - 32, height * 0.44, 420);
  const band = Math.max(44, size * 0.16);

  return (
    <GestureHandlerRootView style={styles.screen}>
      <ScrollView
        alwaysBounceVertical={false}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + (small ? 6 : 14), gap: small ? 4 : 18 },
        ]}
      >
        <View style={styles.sky}>
          <Svg aria-hidden width={width - 24} height={size} style={styles.stars}>
            {STARS.map(([x, y, r]) => (
              <Circle key={x} cx={x * (width - 24)} cy={y * size} r={r} fill={colors.star} />
            ))}
          </Svg>
          <Ring
            size={size}
            band={band}
            night={night}
            shown={shown}
            onRelease={settle}
            onStep={step}
          />
        </View>
        <View>
          <TimeRow
            label="Bed"
            time={clock(shown.bed)}
            height={small ? 46 : 58}
            onStep={(by) => step("bed", by)}
          />
          <TimeRow
            label="Up"
            time={clock(shown.up)}
            height={small ? 46 : 58}
            onStep={(by) => step("up", by)}
          />
        </View>
        <Days
          days={WEEK}
          on={days}
          onToggle={(day) => {
            setDays((now) =>
              now.includes(day) ? now.filter((other) => other !== day) : [...now, day],
            );
            setSet(false);
          }}
        />
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) + 4 }]}>
        <AlarmButton time={clock(shown.up)} set={set} onPress={() => setSet(!set)} />
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, justifyContent: "space-between", paddingHorizontal: 26 },
  sky: { alignItems: "center", marginHorizontal: -26 },
  stars: { position: "absolute", top: 0, left: 12 },
  foot: { paddingHorizontal: 20, paddingTop: 12 },
});
