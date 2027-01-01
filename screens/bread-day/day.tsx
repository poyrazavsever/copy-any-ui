import { Image } from "expo-image";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, day, EARLIEST, LATEST } from "./data";
import { Line } from "./line";
import { Step } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  start: number;
  lidOff: number;
  done: number;
  onStart: (minutes: number) => void;
  onDone: (count: number) => void;
  onDough: () => void;
  onBake: () => void;
};

/** When the bread is ready, when you have to begin, and everything between. */
export function Day({ start, lidOff, done, onStart, onDone, onDough, onBake }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { steps, long } = day(lidOff);
  const size = Math.min(60, width * 0.145);
  const picture = Math.min(195, width * 0.5);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 14 }}>
        <Image
          source={require("./pictures/loaf.webp")}
          alt=""
          contentFit="contain"
          style={[
            styles.loaf,
            {
              top: insets.top + 8,
              width: picture,
              height: picture * 0.757,
              right: -picture * 0.22,
            },
          ]}
        />
        <View style={styles.head}>
          <Text
            role="heading"
            aria-live="polite"
            maxFontSizeMultiplier={1}
            style={[styles.title, { fontSize: size, lineHeight: size }]}
          >
            {`Bread\nat ${clock(start + long)}`}
          </Text>
          <View style={styles.start}>
            <Text maxFontSizeMultiplier={1.2} style={styles.begin}>
              Start at {clock(start)}
            </Text>
            <Step
              label="Start half an hour earlier"
              off={start <= EARLIEST}
              color={colors.rye}
              ground={colors.ryePale}
              onPress={() => onStart(start - 30)}
            />
            <Step
              more
              label="Start half an hour later"
              off={start >= LATEST}
              color={colors.rye}
              ground={colors.ryePale}
              onPress={() => onStart(start + 30)}
            />
          </View>
        </View>
        <Line steps={steps} length={long} start={start} done={done} onDone={onDone} />
      </ScrollView>
      <View style={styles.foot}>
        <Door word="Dough" bottom={insets.bottom} ground={colors.rye} onPress={onDough} />
        <Door word="Bake" bottom={insets.bottom} ground={colors.ryeDeep} onPress={onBake} />
      </View>
    </View>
  );
}

type DoorProps = { word: string; bottom: number; ground: string; onPress: () => void };

function Door({ word, bottom, ground, onPress }: DoorProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.door,
        { backgroundColor: ground, paddingBottom: Math.max(bottom, 18) },
        pressed && { opacity: 0.85 },
      ]}
    >
      <Text maxFontSizeMultiplier={1.2} style={styles.doorWord}>
        {word}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: "hidden", backgroundColor: colors.flour },
  loaf: { position: "absolute" },
  head: { paddingHorizontal: 20, paddingBottom: 26 },
  title: { ...tight, letterSpacing: -2, fontFamily: fonts.big, color: colors.rye },
  start: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 30 },
  begin: {
    ...tight,
    flex: 1,
    fontFamily: fonts.strong,
    fontSize: 22,
    lineHeight: 30,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  foot: { flexDirection: "row" },
  door: { flex: 1, paddingTop: 20, paddingHorizontal: 20 },
  doorWord: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 21,
    lineHeight: 28,
    color: colors.white,
  },
});
