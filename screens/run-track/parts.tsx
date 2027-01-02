import type { LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet, Text, type TextStyle, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, tight } from "./theme";

/** How wide a number is in Syne, in font sizes: every digit takes the same room. */
export const wideOf = (text: string) =>
  [...text].reduce((sum, sign) => sum + (/\d/.test(sign) ? 1.06 : 0.36), 0);

/** Syne draws old-style numbers by default; these stand on one line and do not jump. */
export const digits: TextStyle = {
  ...tight,
  fontFamily: fonts.wide,
  fontVariant: ["lining-nums", "tabular-nums"],
};

type BigProps = { value: string; unit: string; size: number; says: string };

/** A figure as wide as the page, with its unit standing on the same line. */
export function Big({ value, unit, size, says }: BigProps) {
  return (
    <View role="heading" aria-label={says} style={styles.big}>
      <Text
        allowFontScaling={false}
        style={[styles.figure, { fontSize: size, lineHeight: size * 0.84 }]}
      >
        {value}
      </Text>
      <Text allowFontScaling={false} style={[styles.unit, { fontSize: Math.max(size * 0.2, 14) }]}>
        {unit}
      </Text>
    </View>
  );
}

type Props = {
  label: string;
  icon?: LucideIcon;
  back: string;
  front: string;
  /** Large enough to hit without looking. */
  large?: boolean;
  high?: number;
  onPress: () => void;
};

/** The one big button: it fills the foot of the page from edge to edge. */
export function Foot({ label, icon: Icon, back, front, large, high = 84, onPress }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={[
        styles.foot,
        { minHeight: high + insets.bottom, paddingBottom: insets.bottom * 0.7 },
        { backgroundColor: back },
      ]}
    >
      {({ pressed }) => (
        <>
          {Icon && <Icon size={large ? 36 : 26} strokeWidth={2.6} color={front} fill={front} />}
          <Text
            maxFontSizeMultiplier={1.2}
            style={[
              styles.label,
              large && styles.large,
              { color: front },
              pressed && { opacity: 0.6 },
            ]}
          >
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  foot: {
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingHorizontal: 12,
    backgroundColor: colors.cobalt,
  },
  label: { ...tight, fontFamily: fonts.wide, fontSize: 21, lineHeight: 28 },
  large: { fontSize: 32, lineHeight: 40 },
  big: { flexDirection: "row", alignItems: "baseline", gap: 8, marginLeft: -3 },
  figure: { ...digits, letterSpacing: -2, color: colors.ink },
  unit: { ...tight, fontFamily: fonts.wide, color: colors.ink },
});
