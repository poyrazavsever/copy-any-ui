import { Image } from "expo-image";
import { useEffect } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COFFEE, REWARDS, thousands } from "./data";
import { Back, MainButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  points: number;
  claimed: boolean;
  onClaim: () => void;
  onScan: () => void;
  onBack: () => void;
};

export function Points({ points, claimed, onClaim, onScan, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.36, height * 0.17);
  const enough = points >= COFFEE.points;

  return (
    <View style={styles.fill}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 4, paddingBottom: 12 }}>
        <View style={styles.side}>
          <Back color={colors.ink} onPress={onBack} />
          <Text
            role="heading"
            aria-live="polite"
            aria-label={`${points} points`}
            maxFontSizeMultiplier={1}
            style={[styles.count, { fontSize: size, lineHeight: size * 1.02 }]}
          >
            {thousands(points)}
          </Text>
          <Text style={styles.unit}>points to spend</Text>
        </View>

        <View style={styles.coffee}>
          <View style={styles.words}>
            <Text role="heading" style={styles.name}>
              {COFFEE.name}
            </Text>
            <Text style={styles.about}>{claimed ? "Show this at the counter" : COFFEE.about}</Text>
            <View style={styles.space} />
            {claimed ? (
              <Text style={styles.code}>K 471</Text>
            ) : enough ? (
              <Pressable
                role="button"
                onPress={onClaim}
                style={({ pressed }) => [styles.claim, pressed && { opacity: 0.85 }]}
              >
                <Text maxFontSizeMultiplier={1.2} style={styles.claimWord}>
                  Get it for {COFFEE.points}
                </Text>
              </Pressable>
            ) : (
              <>
                <Text style={styles.togo}>{COFFEE.points - points} to go</Text>
                <Bar share={points / COFFEE.points} ground={colors.white} color={colors.ink} />
              </>
            )}
          </View>
          <Image
            source={COFFEE.picture}
            alt=""
            contentFit="contain"
            style={{ width: width * 0.36, height: Math.min(width * 0.47, height * 0.24) }}
          />
        </View>

        <View style={styles.side}>
          {REWARDS.map((reward) => (
            <View key={reward.id} style={styles.row}>
              <View style={styles.rowWords}>
                <Text style={styles.rowName}>{reward.name}</Text>
                <Text style={styles.price}>{thousands(reward.points)}</Text>
              </View>
              <Bar share={points / reward.points} ground={colors.pinkLight} color={colors.tomato} />
            </View>
          ))}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) + 4 }]}>
        <MainButton label="Scan a receipt" scan onPress={onScan} />
      </View>
    </View>
  );
}

function Bar({ share, ground, color }: { share: number; ground: string; color: string }) {
  const still = useReducedMotion();
  const to = Math.min(1, share);
  const full = useSharedValue(still ? to : 0);
  useEffect(() => {
    const ease = { duration: 700, easing: Easing.out(Easing.cubic) };
    full.set(still ? to : withDelay(150, withTiming(to, ease)));
  }, [still, to, full]);
  const fill = useAnimatedStyle(() => ({ width: `${full.get() * 100}%` }));
  return (
    <View style={[styles.bar, { backgroundColor: ground }]}>
      <Animated.View style={[styles.bar, { backgroundColor: color }, fill]} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.white },
  side: { paddingHorizontal: 20 },
  count: {
    ...tight,
    marginLeft: -5,
    fontFamily: fonts.black,
    letterSpacing: -5,
    color: colors.tomato,
  },
  unit: { ...tight, fontFamily: fonts.bold, fontSize: 20, lineHeight: 26, color: colors.ink },
  coffee: {
    flexDirection: "row",
    gap: 12,
    marginTop: 22,
    paddingVertical: 22,
    paddingHorizontal: 20,
    backgroundColor: colors.pink,
  },
  words: { flex: 1 },
  name: {
    ...tight,
    fontFamily: fonts.black,
    fontSize: 27,
    lineHeight: 31,
    letterSpacing: -1,
    color: colors.ink,
  },
  about: {
    ...tight,
    marginTop: 6,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    color: colors.ink,
  },
  space: { flexGrow: 1, minHeight: 14 },
  togo: {
    ...tight,
    marginBottom: 8,
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 24,
    color: colors.ink,
  },
  code: { ...tight, fontFamily: fonts.black, fontSize: 40, lineHeight: 48, color: colors.ink },
  claim: {
    alignSelf: "flex-start",
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: 18,
    backgroundColor: colors.white,
    borderRadius: 24,
  },
  claimWord: { ...tight, fontFamily: fonts.bold, fontSize: 16, lineHeight: 22, color: colors.ink },
  bar: { height: 10, borderRadius: 5 },
  row: { gap: 12, paddingTop: 26 },
  rowWords: { flexDirection: "row", gap: 12 },
  rowName: {
    ...tight,
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 24,
    color: colors.ink,
  },
  price: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, color: colors.muted },
  foot: { paddingTop: 10, paddingHorizontal: 20, backgroundColor: colors.white },
});
