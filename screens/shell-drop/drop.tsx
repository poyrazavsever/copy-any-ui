import { Image } from "expo-image";
import { useEffect } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DROP, type Shell } from "./data";
import { Clock, MainButton } from "./parts";
import { colors, fonts, tight } from "./theme";
import type { Phase } from "./use-line";

type Props = {
  shell: Shell;
  size: string;
  phase: Phase;
  closes: number;
  onShell: (id: string) => void;
  onSize: (size: string) => void;
  onLine: () => void;
};

/** The one jacket on sale, how long the line stays open, and your size. */
export function Drop({ shell, size, phase, closes, onShell, onSize, onLine }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const word = (width - 40) / 2.98;
  const shut = phase === "out" && closes === 0;
  const button = {
    out: shut ? "The line is closed" : "Join the line",
    waiting: "Back to the line",
    yours: "Your turn. Go and pay",
    late: "Join the line again",
    bought: "See your jacket",
  }[phase];

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View
          style={[
            styles.block,
            { height: height * (height < 640 ? 0.42 : 0.52), paddingTop: insets.top + 4 },
          ]}
        >
          <View role="radiogroup" aria-label="Colour" style={styles.shells}>
            {DROP.colors.map((item) => (
              <Pressable
                key={item.id}
                role="radio"
                aria-checked={item.id === shell.id}
                onPress={() => onShell(item.id)}
                style={styles.shell}
              >
                <Text
                  maxFontSizeMultiplier={1.3}
                  style={[styles.shellText, item.id === shell.id && styles.shellOn]}
                >
                  {item.name}
                </Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.room}>
            {DROP.colors.map((item) => (
              <Worn key={item.id} shell={item} on={item.id === shell.id} />
            ))}
          </View>
        </View>

        <View style={styles.body}>
          <Text
            role="heading"
            allowFontScaling={false}
            style={[styles.word, { fontSize: word, lineHeight: word * 1.04 }]}
          >
            {DROP.word}
          </Text>
          <View style={styles.row}>
            <Text maxFontSizeMultiplier={1.3} style={styles.about}>
              {DROP.about}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.price}>
              {DROP.price}
            </Text>
          </View>

          <View role="radiogroup" aria-label="Size" style={styles.sizes}>
            {DROP.sizes.map((item) => (
              <Pressable
                key={item}
                role="radio"
                aria-checked={item === size}
                aria-label={`Size ${item}`}
                onPress={() => onSize(item)}
                style={[styles.size, item === size && styles.sizeOn]}
              >
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[styles.sizeText, item === size && { color: colors.black }]}
                >
                  {item}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) + 4 }]}>
        <View style={styles.time}>
          <Text maxFontSizeMultiplier={1.2} style={styles.closes}>
            {closes > 0 ? "Line\ncloses in" : "Line\nclosed"}
          </Text>
          <Clock seconds={closes} size={40} label="Line closes in" />
        </View>
        <View style={{ flex: 1 }}>
          <MainButton label={button} off={shut} onPress={onLine} />
        </View>
      </View>
    </View>
  );
}

/** The chosen colour steps forward, the other one leaves. */
function Worn({ shell, on }: { shell: Shell; on: boolean }) {
  const still = useReducedMotion();
  const at = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    at.set(still ? Number(on) : withTiming(on ? 1 : 0, { duration: on ? 320 : 200 }));
  }, [on, still, at]);
  const move = useAnimatedStyle(() => ({
    opacity: at.get(),
    transform: [{ scale: 0.93 + 0.07 * at.get() }],
  }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, move]}>
      <Image source={shell.picture} alt="" contentFit="contain" style={{ flex: 1 }} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.black },
  scroll: { flexGrow: 1 },
  block: { minHeight: 230, backgroundColor: colors.red, paddingBottom: 14 },
  shells: { flexDirection: "row", paddingHorizontal: 10 },
  shell: { minHeight: 46, minWidth: 60, paddingHorizontal: 10, justifyContent: "center" },
  shellText: { ...tight, fontFamily: fonts.body, fontSize: 17, color: colors.white },
  shellOn: { fontFamily: fonts.bold, textDecorationLine: "underline" },
  room: { flex: 1, marginHorizontal: 8 },
  body: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 12 },
  word: {
    ...tight,
    fontFamily: fonts.display,
    textTransform: "uppercase",
    letterSpacing: -1,
    color: colors.white,
  },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 20, marginTop: 6 },
  about: {
    ...tight,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: colors.muted,
  },
  price: { ...tight, fontFamily: fonts.bold, fontSize: 24, color: colors.white },
  sizes: { flexDirection: "row", marginTop: 16, borderWidth: 1, borderColor: colors.line },
  size: { flex: 1, height: 50, alignItems: "center", justifyContent: "center" },
  sizeOn: { backgroundColor: colors.white },
  sizeText: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.white },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  time: { gap: 1 },
  closes: { ...tight, fontFamily: fonts.body, fontSize: 14, color: colors.muted },
});
