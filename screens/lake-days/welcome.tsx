import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "./parts";
import { colors, fonts, tight } from "./theme";

export function Welcome({ onOpen }: { onOpen: (page: "place" | "pack") => void }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.155, height * 0.085, 68);

  return (
    <View style={styles.page}>
      <Image
        source={require("./pictures/cabin.webp")}
        alt=""
        contentFit="cover"
        contentPosition={{ left: "46%", top: "50%" }}
        style={StyleSheet.absoluteFill}
      />
      {/* The dark water goes on a little darker, so the words can lie on it. */}
      <LinearGradient
        colors={["#0C1C1800", "#0C1C18C4", "#0C1C18F0"]}
        locations={[0, 0.32, 1]}
        style={[styles.water, { height: height * (height < 640 ? 0.64 : 0.54) }]}
      />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: height * 0.5, paddingBottom: Math.max(insets.bottom, 16) + 12 },
        ]}
      >
        <Text
          role="heading"
          maxFontSizeMultiplier={1.1}
          style={[styles.title, { fontSize: size, lineHeight: size * 1.04 }]}
        >
          Go where the road ends
        </Text>
        <Button look="mist" label="See the lake" onPress={() => onOpen("place")} />
        <Button look="line" label="My packing list" onPress={() => onOpen("pack")} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.shade },
  water: { position: "absolute", left: 0, right: 0, bottom: 0 },
  content: { flexGrow: 1, justifyContent: "flex-end", gap: 12, paddingHorizontal: 24 },
  title: {
    ...tight,
    marginBottom: 14,
    fontFamily: fonts.title,
    letterSpacing: -1.4,
    color: colors.onForest,
  },
});
