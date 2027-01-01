import { Image } from "expo-image";
import type { LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Cutout } from "./data";
import { colors, fonts, tight } from "./theme";

type IconProps = { icon: LucideIcon; label: string; color?: string; onPress: () => void };

export function IconButton({ icon: Icon, label, color = colors.ink, onPress }: IconProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.icon, pressed && { opacity: 0.5 }]}
    >
      <Icon size={26} strokeWidth={1.6} color={color} />
    </Pressable>
  );
}

type ButtonProps = { label: string; plain?: boolean; onPress: () => void };

export function Button({ label, plain, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        pressed && { backgroundColor: colors.amberDeep },
        plain && styles.plain,
        plain && pressed && { opacity: 0.6 },
      ]}
    >
      <Text maxFontSizeMultiplier={1.3} style={[styles.label, plain && { color: colors.ink }]}>
        {label}
      </Text>
    </Pressable>
  );
}

/** A bottle standing with its foot at the bottom of this box and its middle in the middle. */
export function Bottle({ picture, height }: { picture: Cutout; height: number }) {
  const width = height * picture.ratio;
  return (
    <View style={[styles.stand, { height: height * picture.foot }]}>
      <Image
        source={picture.source}
        alt=""
        contentFit="fill"
        style={{
          position: "absolute",
          top: 0,
          left: "50%",
          width,
          height,
          marginLeft: -width * picture.middle,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  icon: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  button: {
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    borderRadius: 8,
    backgroundColor: colors.amber,
  },
  plain: { backgroundColor: colors.wallLight },
  label: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.white },
  stand: { alignSelf: "stretch" },
});
