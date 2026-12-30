import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CoinFlight, FLYING } from "./coins";
import { TODAY, WEEK } from "./data";
import { Purse } from "./parts";
import { colors, fonts, tight } from "./theme";
import { Week } from "./week";

type Props = { coins: number; opened: boolean; onOpen: () => void; onShop: () => void };

/** Tap the box: it ducks, hops, opens in the air, and its coins fly to the count. */
export function Gift({ coins, opened, onOpen, onShop }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const short = height < 640;
  const size = Math.min(width * 0.96, height * (short ? 0.42 : 0.47));
  const title = Math.min(width * 0.158, height * (short ? 0.074 : 0.088));
  const [stage, setStage] = useState({ y: 0, height: 0 });
  // Coins on their way: the count waits for each of them.
  const [flying, setFlying] = useState(0);
  const squash = useSharedValue(0);
  const lift = useSharedValue(0);
  const lid = useSharedValue(opened ? 1 : 0);

  const today = WEEK[TODAY]?.coins ?? 0;
  const tomorrow = WEEK[TODAY + 1]?.coins ?? 0;

  const open = () => {
    if (opened) return;
    onOpen();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    if (still) {
      lid.set(1);
      return;
    }
    setFlying(FLYING);
    const soft = Easing.inOut(Easing.quad);
    squash.set(
      withSequence(
        withTiming(1, { duration: 130, easing: soft }),
        withTiming(-0.6, { duration: 130, easing: soft }),
        withTiming(0, { duration: 260 }),
        withTiming(0.7, { duration: 90 }),
        withTiming(0, { duration: 240, easing: soft }),
      ),
    );
    lift.set(
      withSequence(
        withTiming(0, { duration: 130 }),
        withTiming(1, { duration: 220, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 220, easing: Easing.in(Easing.quad) }),
      ),
    );
    lid.set(withSequence(withTiming(0, { duration: 300 }), withTiming(1, { duration: 90 })));
  };

  const hop = useAnimatedStyle(() => ({
    transform: [
      { translateY: -lift.get() * size * 0.16 },
      { scaleX: 1 + squash.get() * 0.06 },
      { scaleY: 1 - squash.get() * 0.11 },
    ],
  }));
  const shut = useAnimatedStyle(() => ({ opacity: lid.get() < 0.5 ? 1 : 0 }));
  const wide = useAnimatedStyle(() => ({ opacity: lid.get() < 0.5 ? 0 : 1 }));

  const purseY = insets.top + 12 + 22;
  const landed = Math.round((today / FLYING) * flying);

  return (
    <ScrollView style={styles.fill} contentContainerStyle={styles.page}>
      <View style={[styles.head, { paddingTop: insets.top + 12 }]}>
        <Text
          role="heading"
          aria-live="polite"
          maxFontSizeMultiplier={1.1}
          style={[styles.title, { fontSize: title, lineHeight: title * 0.98 }]}
        >
          {opened ? `You got ${today}` : "Friday’s box"}
        </Text>
        <Pressable
          role="button"
          aria-label={`${coins} coins. Open the shop`}
          onPress={onShop}
          style={({ pressed }) => [styles.purse, pressed && { opacity: 0.7 }]}
        >
          <Purse coins={coins - landed} color={colors.cream} />
        </Pressable>
      </View>

      <View
        onLayout={(event) => setStage(event.nativeEvent.layout)}
        style={[styles.stage, { minHeight: size * (opened || !short ? 0.8 : 0.68) }]}
      >
        <Pressable
          role="button"
          aria-label={opened ? "Today’s box, open" : "Open today’s box"}
          disabled={opened}
          onPress={open}
        >
          <Animated.View style={[styles.box, { width: size, height: size * 0.927 }, hop]}>
            <Animated.View style={[styles.layer, shut]}>
              <Image
                source={require("./pictures/shut.webp")}
                alt=""
                contentFit="contain"
                contentPosition="bottom"
                style={{ width: size, height: size * 0.68 }}
              />
            </Animated.View>
            <Animated.View style={[styles.layer, wide]}>
              <Image
                source={require("./pictures/open.webp")}
                alt=""
                contentFit="contain"
                style={{ width: size, height: size * 0.927 }}
              />
            </Animated.View>
          </Animated.View>
        </Pressable>
      </View>

      <View
        style={[
          styles.slab,
          { paddingTop: short ? 14 : 22, paddingBottom: Math.max(insets.bottom, 16) + 4 },
        ]}
      >
        <Week opened={opened} />
        <Text style={styles.note}>
          {opened ? `Come back tomorrow for ${tomorrow}.` : "Four days in a row so far."}
        </Text>
        <Pressable
          role="button"
          onPress={opened ? onShop : open}
          style={({ pressed }) => [
            styles.button,
            pressed && { backgroundColor: colors.cherryDeep },
          ]}
        >
          <Text maxFontSizeMultiplier={1.4} style={styles.word}>
            {opened ? "See what coins buy" : "Open the box"}
          </Text>
        </Pressable>
      </View>

      {flying > 0 && (
        <CoinFlight
          from={{ x: width / 2 + size * 0.08, y: stage.y + stage.height - size * 0.62 }}
          to={{ x: width - 24 - 58, y: purseY }}
          onLand={() => setFlying((now) => Math.max(0, now - 1))}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.cherry },
  page: { flexGrow: 1 },
  head: { flexDirection: "row", gap: 12, paddingHorizontal: 24 },
  title: { ...tight, flex: 1, fontFamily: fonts.bold, letterSpacing: -2.4, color: colors.cream },
  purse: { alignSelf: "flex-start" },
  stage: { flexGrow: 1, alignItems: "center", justifyContent: "flex-end" },
  box: { transformOrigin: "50% 88%", marginBottom: 6 },
  layer: { position: "absolute", left: 0, right: 0, bottom: 0, alignItems: "center" },
  slab: { paddingHorizontal: 24, backgroundColor: colors.cream },
  note: {
    ...tight,
    marginTop: 14,
    marginBottom: 16,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 23,
    color: colors.ink,
  },
  button: {
    minHeight: 58,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    backgroundColor: colors.cherry,
    borderRadius: 4,
  },
  word: { ...tight, fontFamily: fonts.medium, fontSize: 19, color: colors.cream },
});
