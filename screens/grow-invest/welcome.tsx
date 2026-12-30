import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path, Rect } from "react-native-svg";
import { BigButton } from "./parts";
import { colors, fonts, tight } from "./theme";

export function Welcome({ onStart }: { onStart: () => void }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.142, height * 0.075, 60);

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={{
        flexGrow: 1,
        paddingTop: insets.top + (height < 640 ? 16 : 32),
        paddingBottom: Math.max(insets.bottom, 16) + 4,
      }}
    >
      <View style={styles.words}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.1}
          style={[styles.title, { fontSize: size, lineHeight: size * 1.02 }]}
        >
          Own a little of what you like
        </Text>
        <Text style={styles.note}>Buy part of a company, from €25.</Text>
      </View>

      {/* The sprout grows straight out of the button. */}
      <View style={styles.sprout}>
        <Svg
          style={StyleSheet.absoluteFill}
          width="100%"
          height="100%"
          viewBox="0 0 390 400"
          preserveAspectRatio="xMidYMax meet"
        >
          <Rect x={182} y={215} width={26} height={186} fill={colors.leaf} />
          <Path d="M195 216C195 92 266 12 390 12C390 136 319 216 195 216Z" fill={colors.coral} />
          <Path d="M195 316C195 212 132 146 24 146C24 250 87 316 195 316Z" fill={colors.mint} />
        </Svg>
      </View>
      <View style={styles.foot}>
        <BigButton word="Get started" color={colors.mint} onPress={onStart} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.ground },
  words: { gap: 14, paddingHorizontal: 24 },
  title: { ...tight, fontFamily: fonts.bold, letterSpacing: -1.8, color: colors.words },
  note: { ...tight, fontFamily: fonts.body, fontSize: 19, lineHeight: 26, color: colors.muted },
  sprout: { flex: 1, minHeight: 180, marginTop: 20 },
  foot: { paddingHorizontal: 24 },
});
