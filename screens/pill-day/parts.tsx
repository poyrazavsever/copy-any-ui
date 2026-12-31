import { ArrowLeft } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, ClipPath, Defs, G, Path, Rect } from "react-native-svg";
import type { Shape, Time } from "./data";
import { colors, fonts, tight } from "./theme";

const DROP = "M24 4C24 4 39 20 39 30C39 38.500 32 45 24 45C16 45 9 38.500 9 30C9 20 24 4 24 4Z";

/** What the medicine looks like, so it is found by eye and not by name. */
export function Pill({ shape, color, size }: { shape: Shape; color: string; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      {shape === "tablet" && (
        <>
          <Circle cx={24} cy={24} r={19} fill={color} />
          <Path
            d="M13.500 30L34.500 18"
            stroke={colors.white}
            strokeWidth={3.5}
            strokeLinecap="round"
          />
        </>
      )}
      {shape === "capsule" && (
        <G transform="rotate(-45 24 24)">
          <Rect x={2} y={14} width={44} height={20} rx={10} fill={colors.white} />
          <Path d="M24 14H12A10 10 0 0 0 12 34H24Z" fill={color} />
          <Rect
            x={2.75}
            y={14.75}
            width={42.5}
            height={18.5}
            rx={9.25}
            stroke={color}
            strokeWidth={1.5}
            fill="none"
          />
        </G>
      )}
      {shape === "drops" && (
        <>
          <Path d={DROP} fill={color} />
          <Path
            d="M16.500 30C16.500 34.500 19.500 37.500 23.500 38"
            stroke={colors.white}
            strokeWidth={3.5}
            strokeLinecap="round"
            fill="none"
          />
        </>
      )}
    </Svg>
  );
}

/** Rising sun, full sun, moon. */
export function DayMark({ time, size, color }: { time: Time; size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" aria-hidden>
      {time === "morning" && <Path d="M3 19A11 11 0 0 1 25 19ZM2 22H26V25H2Z" fill={color} />}
      {time === "noon" && <Circle cx={14} cy={14} r={11} fill={color} />}
      {time === "evening" && (
        <Path d="M17 3A11.500 11.500 0 1 0 25 18.500A9.500 9.500 0 0 1 17 3Z" fill={color} />
      )}
    </Svg>
  );
}

/** Eye drops: the level is what is left, from 0 to 1. */
export function Bottle({ level, color, height }: { level: number; color: string; height: number }) {
  const top = 74 + (1 - level) * 112;
  return (
    <Svg width={(height * 120) / 200} height={height} viewBox="0 0 120 200" aria-hidden>
      <Defs>
        <ClipPath id="glass">
          <Rect x={18} y={74} width={84} height={112} rx={16} />
        </ClipPath>
      </Defs>
      <Path d="M54 4H66L72 34H48Z" fill={colors.navy} />
      <Rect x={36} y={32} width={48} height={26} rx={5} fill={colors.navy} />
      <Rect x={10} y={60} width={100} height={134} rx={24} fill={colors.skyDeep} />
      <G clipPath="url(#glass)">
        <Rect x={18} y={74} width={84} height={112} fill={colors.white} />
        <Rect x={18} y={top} width={84} height={120} fill={color} />
      </G>
    </Svg>
  );
}

export function Back({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label="Back"
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
    >
      <ArrowLeft size={28} strokeWidth={2.6} color={colors.navy} />
    </Pressable>
  );
}

type MainProps = { label: string; quiet?: boolean; off?: boolean; onPress: () => void };

export function Main({ label, quiet, off, onPress }: MainProps) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.main,
        quiet && { backgroundColor: colors.navy },
        off && { backgroundColor: colors.skyDeep },
        pressed && { opacity: 0.85 },
      ]}
    >
      <Text maxFontSizeMultiplier={1.4} style={[styles.mainWord, off && { color: colors.muted }]}>
        {label}
      </Text>
    </Pressable>
  );
}

/** Fixed at the bottom of a page, so the button is always in reach. */
export function Foot({ bottom, children }: { bottom: number; children: ReactNode }) {
  return <View style={[styles.foot, { paddingBottom: Math.max(bottom, 14) + 4 }]}>{children}</View>;
}

const styles = StyleSheet.create({
  back: { width: 48, height: 48, marginLeft: -10, alignItems: "center", justifyContent: "center" },
  main: {
    minHeight: 64,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.tomato,
    borderRadius: 32,
  },
  mainWord: { ...tight, fontFamily: fonts.bold, fontSize: 21, color: colors.white },
  foot: { paddingHorizontal: 20, paddingTop: 12, backgroundColor: colors.sky },
});
