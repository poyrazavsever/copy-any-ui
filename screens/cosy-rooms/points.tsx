import {
  Blinds,
  Heater,
  Lamp,
  type LucideIcon,
  Minus,
  Plus,
  Speaker,
  Waves,
} from "lucide-react-native";
import { type ReactNode, useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { clampValue, type Device, type Kind, says } from "./data";
import { Slider } from "./slider";
import { colors, fonts, tight } from "./theme";

const ICONS: Record<Kind, LucideIcon> = {
  lamp: Lamp,
  sound: Speaker,
  blind: Blinds,
  blanket: Waves,
  heat: Heater,
};

export const POINT = 48;
export const CARD = { height: 124, away: 14 };
/** Points never leave the phone: those out of view wait at the edge they lie beyond. */
const EDGE = 8;

type PointProps = {
  device: Device;
  open: boolean;
  /** Its place in the whole photo, and how far the photo is turned. */
  x: number;
  y: number;
  turned: SharedValue<number>;
  width: number;
  onPress: () => void;
};

/** A round point on a device in the photo. Dark red means it is on. */
export function Point({ device, open, x, y, turned, width, onPress }: PointProps) {
  const Icon = ICONS[device.kind];
  const on = device.value > 0;
  const place = useAnimatedStyle(() => {
    const left = x + turned.get() - POINT / 2;
    return {
      transform: [{ translateX: Math.min(width - POINT - EDGE, Math.max(EDGE, left)) }],
    };
  });
  return (
    <Animated.View style={[styles.spot, { top: y - POINT / 2 }, place]}>
      <Pressable
        role="button"
        aria-label={`${device.name}, ${says(device)}`}
        aria-expanded={open}
        onPress={onPress}
        style={({ pressed }) => [
          styles.point,
          on && { backgroundColor: colors.red },
          open && styles.open,
          pressed && { transform: [{ scale: 0.92 }] },
        ]}
      >
        <Icon size={21} strokeWidth={2} color={on ? colors.onRed : colors.red} />
      </Pressable>
    </Animated.View>
  );
}

type ControlProps = {
  device: Device;
  /** Its place in the whole photo, which is turned under it. */
  width: number;
  left: number;
  top: number;
  turned: SharedValue<number>;
  /** The card grows out of its point: where that is inside the card, and on which side. */
  origin: number;
  below: boolean;
  onChange: (value: number) => void;
};

/** The control of one device, right beside it. */
export function Control({
  device,
  width,
  left,
  top,
  turned,
  origin,
  below,
  onChange,
}: ControlProps) {
  const still = useReducedMotion();
  const shown = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    shown.set(still ? 1 : withTiming(1, { duration: 240, easing: Easing.out(Easing.cubic) }));
  }, [still, shown]);
  const grow = useAnimatedStyle(() => ({
    opacity: shown.get(),
    transform: [{ translateX: turned.get() }, { scale: 0.8 + shown.get() * 0.2 }],
  }));
  const step = (by: number) => onChange(clampValue(device.kind, device.value + by));

  return (
    <Animated.View
      style={[
        styles.card,
        { width, left, top, transformOrigin: [origin, below ? 0 : CARD.height, 0] },
        grow,
      ]}
    >
      <View style={styles.line}>
        <Text maxFontSizeMultiplier={1.1} numberOfLines={1} style={styles.name}>
          {device.name}
        </Text>
        {device.kind !== "heat" && (
          <Text maxFontSizeMultiplier={1.1} style={styles.value}>
            {says(device)}
          </Text>
        )}
      </View>
      {device.kind === "heat" ? (
        <View style={styles.steps}>
          <Step label="Cooler" onPress={() => step(-0.5)}>
            <Minus size={22} color={colors.ink} />
          </Step>
          <Text aria-live="polite" maxFontSizeMultiplier={1.1} style={styles.degrees}>
            {says(device)}
          </Text>
          <Step label="Warmer" onPress={() => step(0.5)}>
            <Plus size={22} color={colors.ink} />
          </Step>
        </View>
      ) : (
        <Slider
          label={device.name}
          says={says(device)}
          value={device.value}
          width={width - 28}
          onChange={onChange}
        />
      )}
    </Animated.View>
  );
}

type StepProps = { label: string; onPress: () => void; children: ReactNode };

function Step({ label, onPress, children }: StepProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.step, pressed && { opacity: 0.6 }]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  spot: { position: "absolute", left: 0 },
  point: {
    width: POINT,
    height: POINT,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.card,
    borderRadius: POINT / 2,
  },
  open: { borderWidth: 3, borderColor: colors.card },
  card: {
    position: "absolute",
    height: CARD.height,
    justifyContent: "space-between",
    padding: 14,
    backgroundColor: colors.card,
    borderRadius: 28,
  },
  line: { minHeight: 34, flexDirection: "row", alignItems: "center", gap: 10, paddingLeft: 4 },
  name: {
    ...tight,
    userSelect: "none",
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.ink,
  },
  value: {
    ...tight,
    userSelect: "none",
    fontFamily: fonts.body,
    fontSize: 17,
    fontVariant: ["tabular-nums"],
    color: colors.muted,
  },
  steps: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  step: {
    width: 48,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.track,
    borderRadius: 18,
  },
  degrees: { ...tight, fontFamily: fonts.display, fontSize: 29, color: colors.ink },
});
