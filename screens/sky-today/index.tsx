import { PlusJakartaSans_500Medium } from "@expo-google-fonts/plus-jakarta-sans/500Medium";
import { PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans/700Bold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { type LayoutChangeEvent, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useAnimatedReaction, useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
// The forecast to replace is in day.ts.
import { FIRST, RAIN, START_HOUR, TEMPS, wordsAt } from "./day";
import { Hours } from "./hours";
import { Sky } from "./sky";
import { colors, fonts, SKIES, tight } from "./theme";
import { Weather } from "./weather";

export default function SkyToday() {
  const [ready] = useFonts({ PlusJakartaSans_500Medium, PlusJakartaSans_700Bold });
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  // One value drives the whole screen; the words only follow its nearest hour.
  const hour = useSharedValue(START_HOUR);
  const [shown, setShown] = useState(START_HOUR);
  const [wet, setWet] = useState(false);
  const [room, setRoom] = useState({ width: 0, height: 0 });

  useAnimatedReaction(
    () => Math.round(hour.get()),
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(setShown, now);
    },
  );
  useAnimatedReaction(
    () => hour.get() > RAIN.from - 0.5 && hour.get() < RAIN.to,
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(setWet, now);
    },
  );

  if (!ready) return <View style={[styles.screen, { backgroundColor: SKIES[2]?.from }]} />;

  const size = Math.min(width * 0.52, height * 0.25, 230);
  const says = wordsAt(shown);

  return (
    <GestureHandlerRootView style={styles.screen}>
      <Sky hour={hour} />
      <View style={{ paddingTop: insets.top + 6, paddingHorizontal: 24 }}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1}
          style={[styles.degrees, { fontSize: size, lineHeight: size * 1.04 }]}
        >
          {TEMPS[shown - FIRST]}°
        </Text>
        <Text
          aria-live="polite"
          maxFontSizeMultiplier={1.15}
          style={[styles.says, height < 640 && styles.saysSmall]}
        >
          {says}
        </Text>
      </View>

      <View
        style={styles.open}
        onLayout={(event: LayoutChangeEvent) => setRoom(event.nativeEvent.layout)}
      >
        {room.height > 0 && (
          <Weather hour={hour} width={room.width} height={room.height} raining={wet} />
        )}
      </View>

      <View style={[styles.hours, { paddingBottom: Math.max(insets.bottom, 8) }]}>
        <Hours
          hour={hour}
          shown={shown}
          says={says.replace("\n", " ")}
          width={width - 56}
          rise={Math.min(64, height * 0.075)}
        />
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden" },
  degrees: {
    ...tight,
    marginLeft: -6,
    fontFamily: fonts.body,
    letterSpacing: -10,
    color: colors.words,
  },
  says: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.4,
    color: colors.words,
  },
  saysSmall: { fontSize: 23, lineHeight: 28 },
  open: { flex: 1, marginTop: 8 },
  hours: { alignItems: "center" },
});
