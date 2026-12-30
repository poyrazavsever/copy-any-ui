import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { FadeIn, FadeInDown, ReduceMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { metres, PEAKS, type Peak, profileOf } from "./data";
import { Action } from "./parts";
import { colors, fonts, tight } from "./theme";

const rise = (ms: number) => FadeInDown.duration(ms).reduceMotion(ReduceMotion.System);

type Props = { peak: Peak; onPick: (id: string) => void; onOpen: () => void };

export function PeakPage({ peak, onPick, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const low = height < 640;
  // Five condensed capitals fill the width.
  const size = Math.min(width * 0.36, height * 0.21);
  const nameTop = insets.top + (low ? 46 : 64);
  const ridgeTop = nameTop + size * 0.78;
  const ridgeTall = height * (low ? 0.4 : 0.44);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {/* The name stands between the sky and the mountain. */}
        <View key={peak.id} style={StyleSheet.absoluteFill}>
          <Animated.View entering={FadeIn.duration(260).reduceMotion(ReduceMotion.System)}>
            <Text
              role="heading"
              maxFontSizeMultiplier={1}
              style={[styles.name, { top: nameTop, fontSize: size, lineHeight: size }]}
            >
              {peak.name.toUpperCase()}
            </Text>
          </Animated.View>
          <Animated.View
            entering={rise(520)}
            style={[styles.ridge, { top: ridgeTop, height: ridgeTall }]}
          >
            <Image source={peak.ridge} alt="" contentFit="cover" style={{ flex: 1 }} />
            <LinearGradient
              colors={[colors.slateClear, colors.slate]}
              locations={[0, 0.96]}
              style={styles.fade}
            />
          </Animated.View>
        </View>

        <View role="tablist" aria-label="Peak" style={[styles.tabs, { marginTop: insets.top }]}>
          {PEAKS.map((one) => (
            <Pressable
              key={one.id}
              role="tab"
              aria-selected={one.id === peak.id}
              onPress={() => onPick(one.id)}
              style={styles.tab}
            >
              <Text
                maxFontSizeMultiplier={1.3}
                style={[styles.tabWord, one.id === peak.id && { color: colors.snow }]}
              >
                {one.name}
              </Text>
              <View style={[styles.mark, one.id === peak.id && { opacity: 1 }]} />
            </Pressable>
          ))}
        </View>

        <View style={{ height: ridgeTop + ridgeTall * 0.9 - insets.top - 48 }} />
        <View style={styles.facts}>
          <Fact value={metres(profileOf(peak).top)} word="metres" />
          <Fact value={`${peak.days.length}`} word="days" />
          <Fact value={peak.level} word="level" />
        </View>
        {!low && <Text style={styles.line}>{peak.line}</Text>}
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) + 4 }]}>
        <Action label="See the programme" onPress={onOpen} />
      </View>
    </View>
  );
}

function Fact({ value, word }: { value: string; word: string }) {
  return (
    <View>
      <Text maxFontSizeMultiplier={1.15} style={styles.value}>
        {value}
      </Text>
      <Text maxFontSizeMultiplier={1.3} style={styles.word}>
        {word}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.slate },
  name: {
    ...tight,
    position: "absolute",
    left: -40,
    right: -40,
    textAlign: "center",
    fontFamily: fonts.giant,
    color: colors.snow,
  },
  ridge: { position: "absolute", left: 0, right: 0 },
  fade: { position: "absolute", left: 0, right: 0, bottom: -1, height: "46%" },
  tabs: { flexDirection: "row", gap: 24, paddingHorizontal: 24 },
  tab: { minWidth: 44, minHeight: 48, justifyContent: "center", gap: 5 },
  tabWord: { ...tight, fontFamily: fonts.medium, fontSize: 17, color: colors.muted },
  mark: { height: 3, backgroundColor: colors.orange, opacity: 0 },
  facts: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 24 },
  value: {
    ...tight,
    fontFamily: fonts.number,
    fontSize: 44,
    lineHeight: 48,
    color: colors.snow,
  },
  word: { ...tight, fontFamily: fonts.body, fontSize: 16, color: colors.muted },
  line: {
    ...tight,
    marginTop: 18,
    paddingHorizontal: 24,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: colors.snow,
  },
  foot: { paddingHorizontal: 24, paddingTop: 12 },
});
