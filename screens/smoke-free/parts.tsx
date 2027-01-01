import { ArrowRight } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type MainProps = { text: string; dark?: boolean; off?: boolean; onPress: () => void };

/** The one thing to do on a page. */
export function Main({ text, dark, off, onPress }: MainProps) {
  const ink = dark ? colors.white : colors.ink;
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.main,
        { backgroundColor: dark ? colors.ink : colors.white },
        off && { opacity: 0.45 },
        pressed && { opacity: 0.8 },
      ]}
    >
      <Text maxFontSizeMultiplier={1.2} style={[styles.mainText, { color: ink }]}>
        {text}
      </Text>
      <ArrowRight size={24} strokeWidth={1.75} color={ink} />
    </Pressable>
  );
}

type LinkProps = { text: string; light?: boolean; onPress: () => void };

export function Link({ text, light, onPress }: LinkProps) {
  const ink = light ? colors.white : colors.ink;
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.link, pressed && { opacity: 0.6 }]}
    >
      <Text
        maxFontSizeMultiplier={1.2}
        style={[styles.linkText, { color: ink, textDecorationColor: ink }]}
      >
        {text}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  main: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingLeft: 26,
    paddingRight: 22,
    borderRadius: 32,
  },
  mainText: { ...tight, flex: 1, fontFamily: fonts.strong, fontSize: 18 },
  link: { minHeight: 48, alignSelf: "flex-start", justifyContent: "center" },
  linkText: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 17,
    textDecorationLine: "underline",
  },
});
