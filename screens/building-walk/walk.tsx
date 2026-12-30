import { ArrowRight } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Building, WALK } from "./data";
import { Strips } from "./strips";
import { colors, EDGE, fonts, tight } from "./theme";

type Props = {
  stops: Building[];
  index: number;
  onIndex: (index: number) => void;
  onOpen: () => void;
};

export function Walk({ stops, index, onIndex, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const stop = stops[index];
  const number = Math.min(width * 0.44, height * 0.2, 190);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={styles.body}>
        <Strips
          stops={stops}
          index={index}
          width={width}
          height={Math.round(height * 0.56)}
          onIndex={onIndex}
        />
        <View style={styles.words} aria-live="polite">
          <Text
            aria-hidden
            maxFontSizeMultiplier={1}
            style={[styles.number, { fontSize: number, lineHeight: number * 0.96 }]}
          >
            {index + 1}
          </Text>
          <View style={styles.text}>
            <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.name}>
              {stop.name}
            </Text>
            <Text maxFontSizeMultiplier={1.3} style={styles.street}>
              {stop.street}
            </Text>
            <Text maxFontSizeMultiplier={1.3} style={styles.way}>
              {index === 0
                ? `The walk starts here. ${WALK.distance}, ${stops.length} stops.`
                : `${stop.minutes} minutes from ${stops[index - 1].name}.`}
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={{ paddingHorizontal: EDGE, paddingBottom: Math.max(insets.bottom, 14) }}>
        <Pressable
          role="button"
          onPress={onOpen}
          style={({ pressed }) => [styles.button, pressed && { opacity: 0.8 }]}
        >
          <Text maxFontSizeMultiplier={1.3} style={styles.buttonWord}>
            Go to {stop.name}
          </Text>
          <ArrowRight size={24} strokeWidth={2.2} color={colors.black} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  body: { flexGrow: 1, paddingBottom: 12 },
  words: {
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
    paddingTop: 12,
    paddingHorizontal: EDGE,
  },
  number: { ...tight, fontFamily: fonts.number, letterSpacing: -4, color: colors.yellow },
  text: { flex: 1 },
  name: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 30,
    lineHeight: 35,
    letterSpacing: -0.6,
    color: colors.words,
  },
  street: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.words },
  way: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    paddingTop: 8,
    color: colors.muted,
  },
  button: {
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    backgroundColor: colors.yellow,
  },
  buttonWord: { ...tight, fontFamily: fonts.bold, fontSize: 19, color: colors.black },
});
