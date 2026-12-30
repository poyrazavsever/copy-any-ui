import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  interpolateColor,
  LinearTransition,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DAY, type Device, kilo, tenths, totalOf } from "./data";
import { colors, fonts, tight } from "./theme";

/** Eases a number to its new value, or sets it at once with reduced motion. */
function useEased(value: number) {
  const still = useReducedMotion();
  return useDerivedValue(() => (still ? value : withTiming(value, { duration: 320 })));
}

type Props = { devices: Device[]; onSwitch: (id: string) => void };

/** What draws power right now, the hungriest first. Switching one off lowers the total. */
export function DevicesPage({ devices, onSwitch }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const still = useReducedMotion();
  const small = height < 640;
  const total = totalOf(devices);
  const sun = DAY.solar[DAY.now] ?? 0;
  const left = tenths(sun) - tenths(total);
  const most = Math.max(...devices.map((device) => device.watts));
  const draw = (device: Device) => (device.on ? device.watts : 0);
  // Those that are off go last and keep their own order there.
  const sorted = [...devices].sort((a, b) => draw(b) - draw(a) || b.watts - a.watts);
  const part = useEased(Math.min(1, total / sun));
  const fill = useAnimatedStyle(() => ({ width: `${part.get() * 100}%` }));

  return (
    <ScrollView
      alwaysBounceVertical={false}
      contentContainerStyle={[styles.page, { paddingTop: insets.top + (small ? 12 : 22) }]}
    >
      <Text
        role="heading"
        aria-live="polite"
        maxFontSizeMultiplier={1.1}
        style={[styles.total, small && { fontSize: 54, lineHeight: 60 }]}
      >
        {kilo(total)} kW
      </Text>
      <Text maxFontSizeMultiplier={1.3} style={styles.about}>
        in use now{"\n"}The sun gives {kilo(sun)} kW, {(left / 10).toFixed(1)} is left over
      </Text>
      <View aria-hidden style={styles.sun}>
        <Animated.View style={[styles.need, fill]} />
      </View>
      <View style={styles.list}>
        {sorted.map((device) => (
          <Animated.View
            key={device.id}
            layout={still ? undefined : LinearTransition.duration(320)}
          >
            <Row device={device} share={draw(device) / most} onSwitch={() => onSwitch(device.id)} />
          </Animated.View>
        ))}
      </View>
    </ScrollView>
  );
}

type RowProps = { device: Device; share: number; onSwitch: () => void };

function Row({ device, share, onSwitch }: RowProps) {
  const { name, watts, on, always } = device;
  const long = useEased(share);
  const lit = useEased(on ? 1 : 0);
  const bar = useAnimatedStyle(() => ({ width: `${long.get() * 100}%` }));
  const track = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(lit.get(), [0, 1], [colors.line, colors.sun]),
  }));
  const knob = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(lit.get(), [0, 1], [colors.muted, colors.onSun]),
    transform: [{ translateX: lit.get() * 20 }],
  }));

  return (
    <View style={styles.row}>
      <View style={styles.middle}>
        <View style={styles.words}>
          <Text
            maxFontSizeMultiplier={1.2}
            numberOfLines={1}
            style={[styles.name, !on && { color: colors.muted }]}
          >
            {name}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.watts}>
            {on ? `${watts} W` : "Off"}
          </Text>
        </View>
        <View aria-hidden style={styles.bar}>
          <Animated.View style={[styles.long, bar]} />
        </View>
      </View>
      {always ? (
        <Text maxFontSizeMultiplier={1.1} style={styles.always}>
          Stays on
        </Text>
      ) : (
        <Pressable
          role="switch"
          aria-checked={on}
          aria-label={name}
          onPress={onSwitch}
          style={styles.switch}
        >
          <Animated.View style={[styles.track, track]}>
            <Animated.View style={[styles.knob, knob]} />
          </Animated.View>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 12 },
  total: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 72,
    lineHeight: 78,
    letterSpacing: -3,
    fontVariant: ["tabular-nums"],
    color: colors.words,
  },
  about: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 25, color: colors.muted },
  sun: {
    height: 20,
    marginTop: 20,
    overflow: "hidden",
    backgroundColor: colors.sun,
    borderRadius: 4,
  },
  need: { height: 20, backgroundColor: colors.use, borderRightWidth: 3, borderColor: colors.night },
  list: { flexGrow: 1, justifyContent: "space-evenly", paddingTop: 14 },
  row: { minHeight: 66, flexDirection: "row", alignItems: "center", gap: 16 },
  middle: { flex: 1, gap: 9 },
  words: { flexDirection: "row", alignItems: "baseline", gap: 10 },
  name: { ...tight, flex: 1, fontFamily: fonts.medium, fontSize: 18, color: colors.words },
  watts: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 16,
    fontVariant: ["tabular-nums"],
    color: colors.muted,
  },
  bar: { height: 5, overflow: "hidden", backgroundColor: colors.raised, borderRadius: 2 },
  long: { height: 5, backgroundColor: colors.use, borderRadius: 2 },
  always: { ...tight, width: 60, fontFamily: fonts.body, fontSize: 14, color: colors.muted },
  switch: { width: 60, height: 48, alignItems: "flex-end", justifyContent: "center" },
  track: { width: 52, height: 32, padding: 5, borderRadius: 8 },
  knob: { width: 22, height: 22, borderRadius: 4 },
});
