import { Epilogue_500Medium } from "@expo-google-fonts/epilogue/500Medium";
import { Epilogue_700Bold } from "@expo-google-fonts/epilogue/700Bold";
import { Epilogue_800ExtraBold } from "@expo-google-fonts/epilogue/800ExtraBold";
import { useFonts } from "expo-font";
import { RotateCw } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, { FadeIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DISHES } from "./dishes";
import { Plates } from "./plates";
import { Shopping } from "./shopping";
import { colors, fonts, tight } from "./theme";

const COUNT = DISHES.length;

export default function DinnerTonight() {
  const [ready] = useFonts({ Epilogue_500Medium, Epilogue_700Bold, Epilogue_800ExtraBold });
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [at, setAt] = useState(0);
  const [cooking, setCooking] = useState(false);
  // The plate always lies just above the words, so it moves up when the list needs the room.
  const [wordsTop, setWordsTop] = useState(0);

  if (!ready) return <View style={styles.screen} />;

  const dish = DISHES[((at % COUNT) + COUNT) % COUNT] ?? DISHES[0];
  const plate = width * 1.3;
  const nameSize = Math.min(width * 0.185, height * 0.1);

  return (
    <GestureHandlerRootView style={styles.screen}>
      {wordsTop > 0 && (
        <Plates
          at={at}
          onChange={setAt}
          size={plate}
          x={width * 0.6}
          y={wordsTop - plate / 2 - 8}
          locked={cooking}
        />
      )}

      <View pointerEvents="none" style={[styles.space, { minHeight: insets.top + 90 }]} />

      <ScrollView
        bounces={false}
        showsVerticalScrollIndicator={false}
        onLayout={(event) => setWordsTop(event.nativeEvent.layout.y)}
        style={styles.words}
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 16) + 4 }}
      >
        {cooking ? (
          <Animated.View key="list" entering={FadeIn.duration(260)}>
            <Shopping dish={dish} onBack={() => setCooking(false)} />
          </Animated.View>
        ) : (
          <View>
            <Animated.View key={dish.id} entering={FadeIn.duration(260)} aria-live="polite">
              <Text
                role="heading"
                maxFontSizeMultiplier={1.1}
                style={[styles.name, { fontSize: nameSize, lineHeight: nameSize * 0.98 }]}
              >
                {dish.name}
              </Text>
              <Text
                maxFontSizeMultiplier={1.5}
                style={[styles.with, { fontSize: Math.min(width * 0.045, 19) }]}
              >
                {dish.minutes} min, with {dish.with}
              </Text>
            </Animated.View>
            <View style={styles.actions}>
              <Pressable
                role="button"
                onPress={() => setCooking(true)}
                style={({ pressed }) => [styles.cook, pressed && styles.pressed]}
              >
                <Text maxFontSizeMultiplier={1.5} style={styles.cookText}>
                  Cook this
                </Text>
              </Pressable>
              <Pressable
                role="button"
                aria-label="Next dish"
                onPress={() => setAt(at + 1)}
                style={({ pressed }) => [styles.next, pressed && styles.pressed]}
              >
                <RotateCw size={24} strokeWidth={2.4} color={colors.ink} />
              </Pressable>
            </View>
          </View>
        )}
      </ScrollView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  space: { flexGrow: 1, flexShrink: 0 },
  words: { flexGrow: 0, flexShrink: 1, paddingHorizontal: 24 },
  name: { ...tight, fontFamily: fonts.display, letterSpacing: -3.2, color: colors.ink },
  with: {
    ...tight,
    marginTop: 8,
    fontFamily: fonts.body,
    lineHeight: 24,
    color: colors.muted,
  },
  actions: { flexDirection: "row", gap: 10, marginTop: 18 },
  cook: {
    flex: 1,
    minHeight: 60,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    backgroundColor: colors.ink,
    borderRadius: 30,
  },
  cookText: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, color: colors.onInk },
  next: {
    width: 60,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: 30,
  },
  pressed: { opacity: 0.7 },
});
