import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { colors, fonts, tight } from "./theme";

/** Back arrow and the name of the page. */
export function TopBar({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <View style={styles.bar}>
      <Pressable
        role="button"
        aria-label="Back"
        onPress={onBack}
        style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
      >
        <ArrowLeft size={24} color={colors.ink} />
      </Pressable>
      <Text role="heading" maxFontSizeMultiplier={1.3} style={styles.title}>
        {title}
      </Text>
    </View>
  );
}

/** One leaf, larger than the card it lies on. Draw it in any box; it is cropped, never squeezed. */
export function Leaf({ color, vein }: { color: string; vein: string }) {
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 200 317"
      preserveAspectRatio="xMidYMid slice"
      style={StyleSheet.absoluteFill}
    >
      <Path d="M22 330C-22 196 44 84 226 44C250 196 176 318 22 330Z" fill={color} />
      <Path d="M22 330C62 246 108 178 172 112" stroke={vein} strokeWidth={5} fill="none" />
    </Svg>
  );
}

/** The same leaf lying down, for the strip of card that shows on the home page. */
export function LyingLeaf({ color, vein }: { color: string; vein: string }) {
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 342 148"
      preserveAspectRatio="xMaxYMin slice"
      style={StyleSheet.absoluteFill}
    >
      <Path d="M104 210C92 104 176 22 322 28C326 128 244 206 104 210Z" fill={color} />
      <Path d="M104 210C160 150 214 104 276 70" stroke={vein} strokeWidth={5} fill="none" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 48, marginLeft: -10 },
  back: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  title: { ...tight, fontFamily: fonts.bold, fontSize: 20, color: colors.ink },
});
