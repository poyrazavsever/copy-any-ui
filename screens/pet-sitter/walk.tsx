import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { STOPS, WALK } from "./data";
import { WalkMap } from "./map";
import { Back, Foot } from "./parts";
import { colors, fonts, tight } from "./theme";

const LAST = STOPS.length - 1;

export function Walk({ onBack }: { onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [stop, setStop] = useState(LAST);
  const [run, setRun] = useState(0);
  const now = STOPS[stop];
  const title = Math.min(width * 0.1, height * 0.062, 46);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 8 }}>
        <View style={styles.land}>
          <WalkMap width={width} above={insets.top} at={now?.at ?? 1} run={run} />
          <View style={[styles.back, { top: insets.top + 6 }]}>
            <Back dark onPress={onBack} />
          </View>
        </View>
        <View style={styles.words}>
          <Text
            role="heading"
            aria-live="polite"
            maxFontSizeMultiplier={1.1}
            style={[styles.title, { fontSize: title, lineHeight: title * 1.12 }]}
          >
            {`${now?.name}, ${now?.time}`}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.facts}>
            {WALK}
          </Text>
        </View>
        <View role="radiogroup" aria-label="Photos on the way" style={styles.photos}>
          {STOPS.map((one, index) => {
            const on = index === stop;
            return (
              <Pressable
                key={one.time}
                role="radio"
                aria-checked={on}
                aria-label={`${one.name}, ${one.time}`}
                onPress={() => setStop(index)}
                style={styles.photo}
              >
                <View style={[styles.frame, { backgroundColor: LOOKS[index]?.back }]}>
                  <Image
                    source={require("./pictures/collie.webp")}
                    alt=""
                    contentFit="cover"
                    style={[styles.shot, LOOKS[index]?.place]}
                  />
                </View>
                <Text maxFontSizeMultiplier={1.1} style={[styles.time, on && styles.timeOn]}>
                  {one.time}
                </Text>
                <View style={[styles.piece, on && { backgroundColor: colors.lead }]} />
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <Foot
        word="Walk it again"
        onPress={() => {
          setStop(LAST);
          setRun(run + 1);
        }}
      />
    </View>
  );
}

/** Four crops of one picture stand in for the photos the sitter sends. */
const LOOKS = [
  { back: colors.sky, place: { left: "4%", top: "20%", width: "128%", height: "82%" } },
  { back: colors.grass, place: { left: "-4%", top: "-6%", width: "205%", height: "130%" } },
  { back: colors.skyPale, place: { left: "-58%", top: "4%", width: "190%", height: "120%" } },
  {
    back: colors.sky,
    place: {
      right: "-2%",
      top: "12%",
      width: "140%",
      height: "90%",
      transform: [{ scaleX: -1 }],
    },
  },
] as const;

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  land: { alignItems: "center", backgroundColor: colors.block },
  back: { position: "absolute", left: 16 },
  words: { paddingHorizontal: 20, paddingTop: 18 },
  title: { ...tight, fontFamily: fonts.big, letterSpacing: -1, color: colors.chestnut },
  facts: {
    ...tight,
    paddingTop: 2,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: colors.muted,
  },
  photos: { flexDirection: "row", gap: 10, paddingHorizontal: 20, paddingTop: 16 },
  photo: { flex: 1 },
  frame: { aspectRatio: 0.9, overflow: "hidden", borderRadius: 16 },
  shot: { position: "absolute" },
  time: {
    ...tight,
    paddingTop: 6,
    fontFamily: fonts.body,
    fontSize: 15,
    textAlign: "center",
    color: colors.muted,
  },
  timeOn: { fontFamily: fonts.strong, color: colors.chestnut },
  piece: { height: 5, marginTop: 5 },
});
