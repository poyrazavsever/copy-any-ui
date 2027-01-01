import { X } from "lucide-react-native";
import { useEffect, useState } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  FadeInRight,
  FadeOutLeft,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Product, STEPS } from "./data";
import { Bottle, Button, IconButton } from "./parts";
import { fonts, night, tight } from "./theme";

export type Spot = { step: number; left: number; running: boolean };

type Props = {
  products: Product[];
  from: Spot;
  onDone: () => void;
  onBack: () => void;
};

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${seconds % 60 < 10 ? "0" : ""}${seconds % 60}`;

/** Three steps, one after another. The board under the bottle is the timer. */
export function Evening({ products, from, onDone, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const [spot, setSpot] = useState(from);
  const step = STEPS[spot.step];
  const product = products.find((one) => one.id === step?.id);
  const counting = spot.running && spot.left > 0;

  useEffect(() => {
    if (!counting) return;
    const timer = setInterval(
      () => setSpot((now) => ({ ...now, left: Math.max(now.left - 1, 0) })),
      1000,
    );
    return () => clearInterval(timer);
  }, [counting]);

  const part = step ? 1 - spot.left / step.seconds : 1;
  const at = useSharedValue(part);
  useEffect(() => {
    at.set(still ? part : withTiming(part, { duration: 1000, easing: Easing.linear }));
  }, [part, still, at]);
  const filled = useAnimatedStyle(() => ({ transform: [{ scaleX: at.get() }] }));

  const next = STEPS[spot.step + 1];
  const nextName = products.find((one) => one.id === next?.id)?.name.toLowerCase();
  const go = () => setSpot({ step: spot.step + 1, left: next?.seconds ?? 0, running: false });
  const picture = product?.picture.kind === "cutout" ? product.picture : null;
  const wall = height * 0.5;
  const title = Math.min(width * 0.084, 34);
  const big = picture
    ? Math.min((wall - insets.top - 64) * (picture.scale + 1) * 0.5, (width * 0.74) / picture.ratio)
    : 0;

  return (
    <View style={styles.page}>
      <View style={[styles.wall, { height: wall }]}>
        {step && picture && (
          <Animated.View
            key={step.id}
            entering={still ? undefined : FadeInRight.duration(420)}
            exiting={still ? undefined : FadeOutLeft.duration(220)}
            style={styles.bottle}
          >
            <Bottle picture={picture} height={big} />
          </Animated.View>
        )}
      </View>
      <View style={styles.plank}>
        <Animated.View style={[styles.filled, filled]} />
      </View>
      <View style={[styles.head, { top: insets.top + 4 }]}>
        <Text maxFontSizeMultiplier={1.3} style={styles.count}>
          {step ? `${spot.step + 1} of ${STEPS.length}` : "Evening"}
        </Text>
        <IconButton icon={X} label="Back to the shelf" color={night.text} onPress={onBack} />
      </View>

      <View style={[styles.words, { paddingBottom: Math.max(insets.bottom, 14) + 4 }]}>
        <View style={styles.grow}>
          <View style={styles.title}>
            <Text
              role="heading"
              maxFontSizeMultiplier={1.15}
              style={[styles.name, { fontSize: title }]}
            >
              {step ? product?.name : "Good night"}
            </Text>
            {step && (
              <Text
                role="timer"
                maxFontSizeMultiplier={1.15}
                style={[styles.time, { fontSize: title }]}
              >
                {clock(spot.left)}
              </Text>
            )}
          </View>
          <Text maxFontSizeMultiplier={1.3} style={styles.todo}>
            {step ? step.todo : "All three are back in the cupboard."}
          </Text>
        </View>
        {!step ? (
          <Button label="Back to the shelf" onPress={onDone} />
        ) : spot.left === 0 ? (
          <Button label={nextName ? `Next, ${nextName}` : "Finish"} onPress={go} />
        ) : (
          <View style={styles.buttons}>
            <View style={styles.grow}>
              <Button plain label={next ? "Skip" : "Finish"} onPress={go} />
            </View>
            <View style={styles.grow}>
              <Button
                label={spot.running ? "Pause" : spot.left < step.seconds ? "Go on" : "Start"}
                onPress={() => setSpot({ ...spot, running: !spot.running })}
              />
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: night.floor },
  wall: { justifyContent: "flex-end", overflow: "hidden", backgroundColor: night.wall },
  bottle: { position: "absolute", left: 0, right: 0, bottom: 0 },
  plank: { height: 12, backgroundColor: night.plank },
  filled: {
    height: 12,
    width: "100%",
    transformOrigin: "left",
    backgroundColor: night.amber,
  },
  head: {
    position: "absolute",
    left: 24,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  count: { ...tight, fontFamily: fonts.body, fontSize: 18, color: night.text },
  words: { flex: 1, paddingHorizontal: 24, paddingTop: 26 },
  grow: { flex: 1 },
  title: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 12 },
  name: {
    ...tight,
    flexShrink: 1,
    fontFamily: fonts.light,
    lineHeight: 44,
    color: night.text,
  },
  time: {
    ...tight,
    fontFamily: fonts.light,
    lineHeight: 44,
    fontVariant: ["tabular-nums"],
    color: night.amber,
  },
  todo: {
    ...tight,
    marginTop: 6,
    fontFamily: fonts.body,
    fontSize: 19,
    lineHeight: 27,
    color: night.quiet,
  },
  buttons: { flexDirection: "row", gap: 10 },
});
