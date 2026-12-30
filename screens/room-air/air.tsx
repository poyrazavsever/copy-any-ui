import {
  ChevronRight,
  Flame,
  type LucideIcon,
  Power,
  RefreshCw,
  Snowflake,
} from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, doing, type Mode, type Part, ROOM, show } from "./data";
import { colors, fonts, tight, WARMTH } from "./theme";
import { Thermostat } from "./thermostat";

const MODES: { id: Mode; name: string; Icon: LucideIcon }[] = [
  { id: "heat", name: "Heat", Icon: Flame },
  { id: "cool", name: "Cool", Icon: Snowflake },
  { id: "auto", name: "Auto", Icon: RefreshCw },
];

type Props = {
  on: boolean;
  mode: Mode;
  target: number;
  /** When the schedule takes over again, and what it does then. */
  until: number;
  next: Part;
  onPower: () => void;
  onMode: (mode: Mode) => void;
  onTarget: (degrees: number) => void;
  onSchedule: () => void;
};

export function AirPage(props: Props) {
  const { on, mode, target, until, next, onPower, onMode, onTarget, onSchedule } = props;
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const still = useReducedMotion();
  const [tall, setTall] = useState(0);
  const warmth = useSharedValue(target);
  const awake = useSharedValue(on ? 1 : 0);

  const ground = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      awake.get(),
      [0, 1],
      [colors.off, interpolateColor(warmth.get(), WARMTH.degrees, WARMTH.colors)],
    ),
  }));
  const wake = (to: boolean) =>
    awake.set(still ? Number(to) : withTiming(Number(to), { duration: 320 }));

  return (
    <Animated.View style={[styles.page, ground]}>
      <ScrollView alwaysBounceVertical={false} contentContainerStyle={{ flexGrow: 1 }}>
        <View style={[styles.top, { paddingTop: insets.top + 14 }]}>
          <View style={styles.words}>
            <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
              {ROOM.name}
            </Text>
            <Text aria-live="polite" maxFontSizeMultiplier={1.4} style={styles.state}>
              {show(ROOM.inside)}° inside{on ? `, ${doing(mode, target, ROOM.inside)}` : ""}
            </Text>
          </View>
          <Pressable
            role="switch"
            aria-checked={on}
            aria-label="Heating and cooling"
            onPress={() => {
              wake(!on);
              onPower();
            }}
            style={({ pressed }) => [
              styles.power,
              on && { backgroundColor: colors.ink },
              pressed && { opacity: 0.7 },
            ]}
          >
            <Power size={24} strokeWidth={2.4} color={on ? colors.onInk : colors.ink} />
          </Pressable>
        </View>
        <View style={styles.middle} onLayout={(event) => setTall(event.nativeEvent.layout.height)}>
          {tall > 0 && (
            <View style={StyleSheet.absoluteFill}>
              <Thermostat
                width={width}
                height={tall}
                on={on}
                target={target}
                warmth={warmth}
                onTarget={(degrees) => {
                  if (!on) wake(true);
                  onTarget(degrees);
                }}
              />
            </View>
          )}
        </View>
        <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) + 4 }]}>
          <View role="radiogroup" aria-label="Mode" style={styles.modes}>
            {MODES.map(({ id, name, Icon }) => {
              const chosen = on && id === mode;
              const ink = chosen ? colors.onInk : colors.ink;
              return (
                <Pressable
                  key={id}
                  role="radio"
                  aria-checked={chosen}
                  aria-label={name}
                  onPress={() => {
                    wake(true);
                    onMode(id);
                  }}
                  style={({ pressed }) => [
                    styles.mode,
                    chosen && { backgroundColor: colors.ink },
                    pressed && { opacity: 0.7 },
                  ]}
                >
                  <Icon size={20} strokeWidth={2.4} color={ink} />
                  <Text maxFontSizeMultiplier={1.15} style={[styles.modeWord, { color: ink }]}>
                    {name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Pressable
            role="button"
            onPress={onSchedule}
            style={({ pressed }) => [styles.later, pressed && { opacity: 0.6 }]}
          >
            <Text maxFontSizeMultiplier={1.3} style={styles.laterWord}>
              {next.name} from {clock(until)} at {show(next.degrees)}°
            </Text>
            <ChevronRight size={22} strokeWidth={2.4} color={colors.ink} />
          </Pressable>
        </View>
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  top: { flexDirection: "row", alignItems: "flex-start", gap: 12, paddingHorizontal: 24 },
  words: { flex: 1, gap: 4 },
  title: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.8,
    color: colors.ink,
  },
  state: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.ink },
  power: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.quiet,
    borderRadius: 26,
  },
  middle: { flexGrow: 1, minHeight: 240, marginVertical: 12, overflow: "hidden" },
  foot: { paddingHorizontal: 20 },
  modes: { flexDirection: "row", gap: 8 },
  mode: {
    flex: 1,
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    backgroundColor: colors.quiet,
    borderRadius: 28,
  },
  modeWord: { ...tight, fontFamily: fonts.bold, fontSize: 17 },
  later: {
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 6,
  },
  laterWord: { ...tight, flex: 1, fontFamily: fonts.body, fontSize: 17, color: colors.ink },
});
