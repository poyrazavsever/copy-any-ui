import { ArrowLeft } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useAnimatedReaction, useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { ARRIVES, avoidWords, minutesLeft, RIDE, stageAt } from "./data";
import { TownMap } from "./map";
import { MainButton } from "./parts";
import { colors, fonts, tight } from "./theme";
import { Timeline } from "./timeline";

type Props = {
  avoid: string[];
  progress: number;
  atDoor: boolean;
  onAtDoor: () => void;
  onBack: () => void;
};

export function Track({ avoid, progress, atDoor, onAtDoor, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [room, setRoom] = useState(0);
  const [minutes, setMinutes] = useState(minutesLeft(progress));
  const at = useSharedValue(progress);

  useAnimatedReaction(
    () => Math.round(RIDE * (1 - at.get())),
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(setMinutes, now);
    },
  );

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View onLayout={({ nativeEvent }) => setRoom(nativeEvent.layout.height)} style={styles.map}>
          {room > 0 && <TownMap width={width} height={room} top={insets.top} progress={at} />}
          <Pressable
            role="button"
            aria-label="Back to what you can't eat"
            onPress={onBack}
            style={({ pressed }) => [
              styles.back,
              { top: insets.top + 8 },
              pressed && { opacity: 0.8 },
            ]}
          >
            <ArrowLeft size={24} color={colors.navy} />
          </Pressable>
        </View>

        <View style={styles.sheet}>
          <View aria-live="polite" style={styles.head}>
            <Text
              role="heading"
              maxFontSizeMultiplier={1.1}
              style={[styles.minutes, { fontSize: width < 350 ? 42 : 52 }]}
            >
              {minutes > 0 ? `${minutes} min` : "It’s here"}
            </Text>
            <View style={styles.where}>
              <Text maxFontSizeMultiplier={1.2} style={styles.stage}>
                {stageAt(minutes)}
              </Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.note}>
                {`${minutes > 0 ? "Arrives" : "Arrived"} at ${ARRIVES}`}
              </Text>
            </View>
          </View>
          <Timeline progress={at} minutes={minutes} />
          <View style={styles.food}>
            <Text style={[styles.note, { flex: 1 }]}>{avoidWords(avoid)}</Text>
            <Pressable
              role="button"
              aria-label="Change what is left out"
              onPress={onBack}
              style={({ pressed }) => [styles.change, pressed && { opacity: 0.6 }]}
            >
              <Text style={styles.changeWord}>Change</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <MainButton word="Leave it at the door" on={atDoor} onPress={onAtDoor} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  map: { flex: 1, minHeight: 290, overflow: "hidden", backgroundColor: colors.mint },
  back: {
    position: "absolute",
    left: 16,
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
    borderRadius: 16,
    boxShadow: "0px 4px 14px rgba(21, 35, 79, 0.16)",
  },
  sheet: {
    marginTop: -26,
    paddingTop: 20,
    paddingHorizontal: 20,
    backgroundColor: colors.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  head: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: 16 },
  minutes: {
    ...tight,
    fontFamily: fonts.bold,
    lineHeight: 60,
    letterSpacing: -2,
    fontVariant: ["tabular-nums"],
    color: colors.navy,
  },
  where: { flexGrow: 1, flexShrink: 1 },
  stage: { ...tight, fontFamily: fonts.medium, fontSize: 16, lineHeight: 22, color: colors.navy },
  note: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.muted },
  food: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 44 },
  change: { minHeight: 44, justifyContent: "center", paddingHorizontal: 4 },
  changeWord: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 15,
    textDecorationLine: "underline",
    color: colors.navy,
  },
  foot: { paddingTop: 8, paddingHorizontal: 16 },
});
