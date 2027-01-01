import { Image } from "expo-image";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { PET } from "./data";
import { Foot } from "./parts";
import { colors, fonts, tight } from "./theme";

/** The picture's own size; the collar is drawn in the same measures. */
const DOG = { width: 898, height: 678 };

export function Pet({ onNext }: { onNext: () => void }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const name = Math.min(width * 0.27, height * 0.145, 116);
  // Large enough to run off the right edge, never so large that the notes disappear.
  const dog = Math.min(width * 1.02, height * 0.5);
  const scale = dog / DOG.width;
  const high = DOG.height * scale;
  const above = name * 1.02;

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={[styles.sky, { paddingTop: insets.top + 8 }]}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1}
            style={[styles.name, { fontSize: name, lineHeight: name * 1.05 }]}
          >
            {PET.name}
          </Text>
          <Text maxFontSizeMultiplier={1.15} style={styles.about}>
            {PET.about}
          </Text>
          <View style={{ height: high, marginTop: 2 }}>
            <Image
              source={require("./pictures/collie.webp")}
              alt={`${PET.name}, a white dog with a brown head`}
              style={{ position: "absolute", right: -dog * 0.05, width: dog, height: high }}
            />
            <Svg
              aria-hidden
              width={dog}
              height={high + above}
              viewBox={`0 ${-above / scale} ${DOG.width} ${DOG.height + above / scale}`}
              style={{ position: "absolute", right: -dog * 0.05, bottom: 0 }}
            >
              <Path
                d={`M 668 236 C 700 90 770 ${-above / scale / 2} 905 ${-above / scale + 20}`}
                fill="none"
                stroke={colors.lead}
                strokeWidth={13}
              />
              <Path
                d="M 274 452 C 400 520 590 430 668 236"
                fill="none"
                stroke={colors.lead}
                strokeWidth={30}
                strokeLinecap="round"
              />
            </Svg>
          </View>
        </View>
        <View style={styles.notes}>
          {PET.notes.map((note) => (
            <View key={note.name} style={styles.note}>
              <Text maxFontSizeMultiplier={1.2} style={styles.label}>
                {note.name}
              </Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.text}>
                {note.text}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
      <Foot word="Find a sitter" onPress={onNext} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  sky: { backgroundColor: colors.sky, overflow: "hidden" },
  name: {
    ...tight,
    paddingHorizontal: 20,
    fontFamily: fonts.big,
    letterSpacing: -3,
    color: colors.chestnut,
  },
  about: {
    ...tight,
    paddingHorizontal: 22,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 23,
    color: colors.chestnut,
  },
  notes: { flex: 1, justifyContent: "center", paddingHorizontal: 20, paddingVertical: 12 },
  note: { minHeight: 48, flexDirection: "row", alignItems: "center", gap: 12 },
  label: { ...tight, width: 78, fontFamily: fonts.body, fontSize: 16, color: colors.muted },
  text: {
    ...tight,
    flex: 1,
    fontFamily: fonts.strong,
    fontSize: 17,
    lineHeight: 22,
    color: colors.chestnut,
  },
});
