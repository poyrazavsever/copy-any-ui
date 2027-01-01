import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowLeft } from "lucide-react-native";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, type YogaClass } from "./data";
import { Button, IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { one: YogaClass; onStart: () => void; onBack: () => void };

/** What is in a class: how long, what to fetch first, and every pose with its time. */
export function ClassPage({ one, onStart, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();

  return (
    <View style={styles.page}>
      <ScrollView bounces={false} contentContainerStyle={{ paddingBottom: 20 }}>
        <View style={[styles.cover, { minHeight: height * 0.44 }]}>
          <Image
            source={one.photo}
            alt=""
            contentFit="cover"
            contentPosition={one.side ?? "center"}
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient
            colors={["rgba(24,32,28,0.34)", "rgba(24,32,28,0.1)", "rgba(24,32,28,0.78)"]}
            locations={[0, 0.35, 1]}
            style={StyleSheet.absoluteFill}
          />
          <View style={{ paddingTop: insets.top + 8, paddingLeft: 24 }}>
            <IconButton
              icon={ArrowLeft}
              label="Back"
              color={colors.white}
              ground="rgba(24,32,28,0.55)"
              onPress={onBack}
            />
          </View>
          <View style={styles.words}>
            <Text role="heading" maxFontSizeMultiplier={1.15} style={styles.name}>
              {one.name}
            </Text>
            <Text maxFontSizeMultiplier={1.3} style={styles.about}>
              {one.minutes} minutes, {one.poses.length} poses
            </Text>
          </View>
        </View>

        <Text role="heading" maxFontSizeMultiplier={1.3} style={styles.title}>
          Have ready
        </Text>
        <Text style={styles.needs}>{one.needs.join(", ").replace(/, (\w+)/g, lower)}</Text>

        <Text role="heading" maxFontSizeMultiplier={1.3} style={styles.title}>
          Poses
        </Text>
        {one.poses.map((pose) => (
          <View key={pose.name} style={styles.pose}>
            <Text maxFontSizeMultiplier={1.4} style={styles.poseName}>
              {pose.name}
            </Text>
            <Text maxFontSizeMultiplier={1.4} style={styles.time}>
              {clock(pose.seconds)}
            </Text>
          </View>
        ))}
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Button label="Begin" onPress={onStart} />
      </View>
    </View>
  );
}

/** Things after the first go on in small letters, as in a sentence. */
const lower = (part: string) => part.toLowerCase();

const styles = StyleSheet.create({
  page: { flex: 1 },
  cover: { justifyContent: "space-between", backgroundColor: colors.ink },
  words: { paddingHorizontal: 24, paddingTop: 40, paddingBottom: 24, gap: 6 },
  name: {
    ...tight,
    fontFamily: fonts.light,
    fontSize: 46,
    lineHeight: 50,
    letterSpacing: -1,
    color: colors.white,
  },
  about: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.white },
  title: {
    ...tight,
    paddingHorizontal: 24,
    paddingTop: 26,
    paddingBottom: 4,
    fontFamily: fonts.bold,
    fontSize: 20,
    lineHeight: 26,
    color: colors.clay,
  },
  needs: {
    ...tight,
    paddingHorizontal: 24,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 26,
    color: colors.ink,
  },
  pose: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    minHeight: 52,
    marginHorizontal: 24,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  poseName: { ...tight, flex: 1, fontFamily: fonts.body, fontSize: 19, color: colors.ink },
  time: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 19,
    fontVariant: ["tabular-nums"],
    color: colors.muted,
  },
  foot: { paddingHorizontal: 24, paddingTop: 12, backgroundColor: colors.paper },
});
