import { Image } from "expo-image";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COFFEE, thousands } from "./data";
import { MainButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { points: number; onScan: () => void; onPoints: () => void };

export function Start({ points, onScan, onPoints }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  // The longest word, "receipt", fills the page from edge to edge.
  const size = Math.min(width * 0.224, height * 0.13);

  return (
    <ScrollView
      style={styles.fill}
      contentContainerStyle={[
        styles.page,
        {
          paddingTop: insets.top + (height < 640 ? 10 : 20),
          paddingBottom: Math.max(insets.bottom, 16) + 4,
        },
      ]}
    >
      <Text
        role="heading"
        maxFontSizeMultiplier={1}
        style={[styles.title, { fontSize: size, lineHeight: size * 0.98 }]}
      >
        {"Every\nreceipt\ncounts"}
      </Text>
      <View style={styles.middle}>
        <Text style={styles.line}>
          Ten points for every euro. Coffee starts at {COFFEE.points}.
        </Text>
        <Image
          source={COFFEE.picture}
          alt="A cup of iced coffee"
          contentFit="contain"
          contentPosition="bottom right"
          style={[styles.cup, { minHeight: height * (height < 640 ? 0.25 : 0.32) }]}
        />
      </View>
      <MainButton label="Scan a receipt" scan onPress={onScan} />
      <Pressable
        role="button"
        onPress={onPoints}
        style={({ pressed }) => [styles.quiet, pressed && { opacity: 0.6 }]}
      >
        <Text maxFontSizeMultiplier={1.3} style={styles.quietWord}>
          See my {thousands(points)} points
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.pink },
  page: { flexGrow: 1, paddingHorizontal: 20 },
  title: { ...tight, fontFamily: fonts.black, letterSpacing: -3.4, color: colors.ink },
  middle: { flexGrow: 1, flexDirection: "row", gap: 8, paddingTop: 16, paddingBottom: 18 },
  line: {
    ...tight,
    flex: 0.72,
    paddingTop: 4,
    fontFamily: fonts.bold,
    fontSize: 17,
    lineHeight: 24,
    color: colors.ink,
  },
  cup: { flex: 1 },
  quiet: { minHeight: 48, alignItems: "center", justifyContent: "center" },
  quietWord: { ...tight, fontFamily: fonts.bold, fontSize: 17, lineHeight: 24, color: colors.ink },
});
