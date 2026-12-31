import { Image } from "expo-image";
import type { LucideIcon } from "lucide-react-native";
import { Pressable, type StyleProp, StyleSheet, Text, View, type ViewStyle } from "react-native";
import type { Person } from "./data";
import { colors, fonts, tight } from "./theme";

/** The portrait fills its box from the head down, so the cut edges of the picture never show. */
export function Face({
  person,
  size,
  style,
}: {
  person: Person;
  size: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.face, { backgroundColor: person.ground }, style]}>
      {person.face ? (
        <Image
          source={person.face}
          alt=""
          contentFit="cover"
          contentPosition="top center"
          style={[StyleSheet.absoluteFill, { top: person.toTop ? 0 : size * 0.07 }]}
        />
      ) : (
        <Text
          aria-hidden
          allowFontScaling={false}
          style={[styles.letter, { fontSize: size * 0.46 }]}
        >
          {person.name[0]}
        </Text>
      )}
    </View>
  );
}

type IconButtonProps = {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  color?: string;
  ground?: string;
  off?: boolean;
};

export function IconButton({ icon: Icon, label, onPress, color, ground, off }: IconButtonProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.icon,
        { backgroundColor: ground ?? "transparent" },
        pressed && { opacity: 0.6 },
      ]}
    >
      <Icon size={24} strokeWidth={2.2} color={color ?? colors.teal} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  face: { overflow: "hidden", alignItems: "center", justifyContent: "center" },
  letter: { ...tight, fontFamily: fonts.heavy, color: colors.paper },
  icon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
});
