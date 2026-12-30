import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Pill } from "./parts";
import { colors, fonts, tight } from "./theme";

export function Welcome({ onStart }: { onStart: () => void }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.19, height * 0.095, 82);

  return (
    <View style={styles.page}>
      <Image
        source={require("./pictures/dune.webp")}
        alt=""
        contentFit="cover"
        style={StyleSheet.absoluteFill}
      />
      {/* Carries the dune's own shadow a little higher, so the words always stand on dark sand. */}
      <LinearGradient
        colors={["#3B140800", "#3B1408B8", "#3B1408F2"]}
        locations={[0, 0.42, 1]}
        style={[styles.shade, { height: height * 0.66 }]}
      />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: height * 0.42, paddingBottom: Math.max(insets.bottom, 16) + 12 },
        ]}
      >
        <Text
          role="heading"
          maxFontSizeMultiplier={1.1}
          style={[styles.title, { fontSize: size, lineHeight: size * 1.02 }]}
        >
          Walk into the quiet
        </Text>
        <Text style={styles.line}>Small journeys on foot, with camels.</Text>
        <Pill light label="See the places" onPress={onStart} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.rustDeep },
  shade: { position: "absolute", left: 0, right: 0, bottom: 0 },
  content: { flexGrow: 1, justifyContent: "flex-end", paddingHorizontal: 24 },
  title: { ...tight, fontFamily: fonts.light, letterSpacing: -2, color: colors.cream },
  line: {
    ...tight,
    marginTop: 16,
    marginBottom: 28,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 25,
    color: colors.cream,
  },
});
