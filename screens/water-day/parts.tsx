import { ArrowLeft, type LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, withTiming } from "react-native-reanimated";
import Svg, { ClipPath, Defs, G, Path, Rect } from "react-native-svg";
import type { VesselId } from "./data";
import { colors, fonts, tight } from "./theme";

type IconProps = { icon: LucideIcon; label: string; off?: boolean; onPress: () => void };

export function IconButton({ icon: Icon, label, off, onPress }: IconProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.icon, off && { opacity: 0.35 }, pressed && { opacity: 0.6 }]}
    >
      <Icon size={22} strokeWidth={2} color={colors.sea} />
    </Pressable>
  );
}

export function Head({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <View style={styles.head}>
      <IconButton icon={ArrowLeft} label="Back" onPress={onBack} />
      <Text role="heading" maxFontSizeMultiplier={1.3} style={styles.title}>
        {title}
      </Text>
    </View>
  );
}

type ToggleProps = { label: string; on: boolean; onChange: (on: boolean) => void };

export function Toggle({ label, on, onChange }: ToggleProps) {
  const still = useReducedMotion();
  const knob = useAnimatedStyle(() => ({
    transform: [{ translateX: still ? (on ? 24 : 0) : withTiming(on ? 24 : 0, { duration: 180 }) }],
  }));
  return (
    <Pressable
      role="switch"
      aria-label={label}
      aria-checked={on}
      onPress={() => onChange(!on)}
      style={styles.toggle}
    >
      <View style={[styles.track, !on && { backgroundColor: "#6E8A8A" }]}>
        <Animated.View style={[styles.knob, knob]} />
      </View>
    </Pressable>
  );
}

const SHAPES: Record<VesselId, { body: string; surface: number }> = {
  glass: { body: "M14 8H50L46 57A5 5 0 0 1 41 61H23A5 5 0 0 1 18 57Z", surface: 20 },
  mug: { body: "M8 16H44V51A9 9 0 0 1 35 60H17A9 9 0 0 1 8 51Z", surface: 26 },
  bottle: {
    body: "M26 11H38V17C38 21 46 22 46 30V55A6 6 0 0 1 40 61H24A6 6 0 0 1 18 55V30C18 22 26 21 26 17Z",
    surface: 31,
  },
};

/** The three things you drink from, filled. */
export function Vessel({ id, size }: { id: VesselId; size: number }) {
  const { body, surface } = SHAPES[id];
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <Defs>
        <ClipPath id={`vessel-${id}`}>
          <Path d={body} />
        </ClipPath>
      </Defs>
      {id === "mug" && (
        <Path
          d="M44 25H49A7 7 0 0 1 56 32V39A7 7 0 0 1 49 46H44"
          fill="none"
          stroke={colors.white}
          strokeWidth={5}
        />
      )}
      {id === "bottle" && <Rect x={24} y={3} width={16} height={6} rx={2} fill={colors.white} />}
      <Path d={body} fill={colors.white} />
      <G clipPath={`url(#vessel-${id})`}>
        <Rect x={0} y={surface} width={64} height={64} fill={colors.water} />
      </G>
    </Svg>
  );
}

const styles = StyleSheet.create({
  icon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
  },
  head: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 16 },
  toggle: { paddingRight: 20, paddingLeft: 8, paddingVertical: 8 },
  track: { width: 56, height: 32, padding: 4, borderRadius: 16, backgroundColor: colors.sea },
  knob: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.white },
  title: { ...tight, fontFamily: fonts.bold, fontSize: 24, color: colors.sea },
});
