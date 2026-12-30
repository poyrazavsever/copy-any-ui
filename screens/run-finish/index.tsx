import { BigShoulders_800ExtraBold } from "@expo-google-fonts/big-shoulders/800ExtraBold";
import { BigShoulders_900Black } from "@expo-google-fonts/big-shoulders/900Black";
import { Figtree_600SemiBold } from "@expo-google-fonts/figtree/600SemiBold";
import { useFonts } from "expo-font";
import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
  cancelAnimation,
  Easing,
  useAnimatedReaction,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { Fact, SaveButton } from "./parts";
import { Route } from "./route";
import { at, clock, distanceOf, type Run } from "./run";
import { colors, fonts, tight } from "./theme";

/** Time and pace are worked out from the splits, so the numbers always agree. */
const RUN: Run = {
  place: "Once round Alder Park",
  splits: [
    { km: 1, seconds: 302 },
    { km: 1, seconds: 298 },
    { km: 1, seconds: 295 },
    { km: 1, seconds: 306 },
    { km: 1, seconds: 291 },
    { km: 1, seconds: 287 },
    { km: 1, seconds: 292 },
    { km: 1, seconds: 284 },
    { km: 0.42, seconds: 120 },
  ],
  route: [
    [54, 110],
    [34, 113],
    [14, 104],
    [7, 86],
    [16, 70],
    [12, 52],
    [4, 34],
    [14, 14],
    [34, 6],
    [52, 12],
    [58, 28],
    [46, 40],
    [40, 54],
    [52, 64],
    [68, 56],
    [74, 38],
    [80, 18],
    [94, 22],
    [97, 44],
    [88, 64],
    [92, 84],
    [84, 102],
    [70, 106],
  ],
};
const DISTANCE = distanceOf(RUN);

export default function RunFinish() {
  const [ready] = useFonts({
    Figtree_600SemiBold,
    BigShoulders_800ExtraBold,
    BigShoulders_900Black,
  });
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const spot = useSharedValue(1);
  const drawn = useSharedValue(still ? 1 : 0);
  const [km, setKm] = useState(DISTANCE);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!ready || still) return;
    const run = { duration: 2600, easing: Easing.inOut(Easing.cubic) };
    spot.set(0);
    spot.set(withDelay(250, withTiming(1, run)));
    drawn.set(withDelay(250, withTiming(1, run)));
    return () => {
      cancelAnimation(spot);
      cancelAnimation(drawn);
    };
  }, [ready, still, spot, drawn]);

  const show = (next: number) => {
    if (Math.floor(next) !== Math.floor(km) && drawn.get() === 1 && Platform.OS !== "web") {
      Haptics.selectionAsync();
    }
    setKm(next);
  };
  // While the line draws itself the totals stay; after that the numbers follow the dot.
  useAnimatedReaction(
    () => (drawn.get() < 1 ? DISTANCE : Math.round(spot.get() * DISTANCE * 100) / 100),
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(show, now);
    },
  );

  if (!ready) return <View style={styles.screen} />;

  const go = (to: number) => {
    const part = Math.min(Math.max(to, 0), DISTANCE) / DISTANCE;
    drawn.set(1);
    spot.set(still ? part : withTiming(part, { duration: 500 }));
  };
  const step = (by: number) => go(by > 0 ? Math.floor(km + 1.001) : Math.ceil(km - 1.001));

  const whole = km >= DISTANCE - 0.005;
  const here = at(RUN, km);
  const pace = whole ? here.seconds / DISTANCE : here.pace;
  const big = Math.min(width * 0.405, height * 0.25, 200);
  const side = big * 0.21;

  return (
    <GestureHandlerRootView style={styles.screen}>
      <ScrollView
        alwaysBounceVertical={false}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 6 }]}
      >
        <View style={styles.numbers}>
          <Text
            role="heading"
            aria-label={`${km.toFixed(2)} kilometres`}
            allowFontScaling={false}
            style={[styles.distance, { fontSize: big, lineHeight: big * 0.94 }]}
          >
            {km.toFixed(2)}
          </Text>
          <View style={[styles.side, { paddingBottom: big * 0.1 }]}>
            <Fact size={side} value={clock(here.seconds)} label={whole ? "minutes" : "so far"} />
            <Fact size={side} value={clock(pace)} label={whole ? "per km" : "this km"} />
          </View>
        </View>
        <Route
          route={RUN.route}
          distance={DISTANCE}
          spot={spot}
          drawn={drawn}
          km={km}
          says={`${km.toFixed(2)} kilometres, ${clock(here.seconds)}, pace ${clock(pace)}`}
          onStep={step}
        />
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) + 4 }]}>
        <View style={styles.row}>
          <Text maxFontSizeMultiplier={1.3} style={styles.place}>
            {whole ? RUN.place : `Kilometre ${here.number}`}
          </Text>
          {!whole && (
            <Pressable role="button" onPress={() => go(DISTANCE)} style={styles.back}>
              <Text maxFontSizeMultiplier={1.3} style={styles.backWord}>
                Whole run
              </Text>
            </Pressable>
          )}
        </View>
        <SaveButton saved={saved} onPress={() => setSaved(!saved)} />
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ground },
  content: { flexGrow: 1, paddingHorizontal: 20 },
  numbers: { flexDirection: "row", alignItems: "flex-end", gap: 9 },
  distance: {
    ...tight,
    fontFamily: fonts.display,
    fontVariant: ["tabular-nums"],
    letterSpacing: -3,
    color: colors.line,
  },
  side: { flexShrink: 0, gap: 8 },
  foot: { gap: 10, paddingHorizontal: 20 },
  row: { flexDirection: "row", alignItems: "center", minHeight: 48 },
  place: {
    ...tight,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 20,
    lineHeight: 26,
    color: colors.ink,
  },
  back: { minHeight: 48, justifyContent: "center", paddingLeft: 16 },
  backWord: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 17,
    color: colors.ink,
    textDecorationLine: "underline",
  },
});
