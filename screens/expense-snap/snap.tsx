import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { type Receipt, TRIP } from "./data";
import { Form } from "./form";
import { PAPER, Paper } from "./paper";
import { Back, Button } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  paper: Receipt;
  /** Already photographed: start with what was read. */
  taken: boolean;
  onKeep: (receipt: Receipt) => void;
  onBack: () => void;
};

const W = PAPER.width + 44;
const H = PAPER.height + 44;
const FRAME = `M2 30V2H30M${W - 30} 2H${W - 2}V30M${W - 2} ${H - 30}V${H - 2}H${W - 30}M30 ${H - 2}H2V${H - 30}`;

/** Hold the paper in the frame; what was read moves in below and can be put right. */
export function Snap({ paper, taken, onKeep, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const [receipt, setReceipt] = useState(paper);
  const [read, setRead] = useState(taken);
  const line = useSharedValue(taken ? 1 : 0);
  const small = useSharedValue(taken ? 1 : 0);

  const low = Math.max(214, height * 0.37) + insets.top * 0.5;
  const fit = (room: number) => Math.min(1.25, (width - 40) / W, (room - insets.top - 60) / H);
  const from = fit(height - 150);
  const to = fit(low + 10);

  const shoot = () => {
    setRead(true);
    line.set(still ? 1 : withTiming(1, { duration: 900, easing: Easing.inOut(Easing.quad) }));
    small.set(
      still
        ? 1
        : withDelay(900, withTiming(1, { duration: 420, easing: Easing.out(Easing.cubic) })),
    );
  };
  const ground = useAnimatedStyle(() => ({
    height: interpolate(small.get(), [0, 1], [height, low]),
  }));
  const hold = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(small.get(), [0, 1], [-50, 0]) },
      { scale: interpolate(small.get(), [0, 1], [from, to]) },
      { rotate: `${interpolate(small.get(), [0, 1], [-2.5, 0])}deg` },
    ],
  }));
  const foot = Math.max(insets.bottom, 14);

  return (
    <View style={styles.page}>
      <ScrollView
        scrollEnabled={read}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <Animated.View style={[styles.desk, { paddingTop: insets.top + 50 }, ground]}>
          <Animated.View style={[styles.hold, hold]}>
            <Paper receipt={paper} line={line} />
            <Svg aria-hidden width={W} height={H} style={styles.frame}>
              <Path d={FRAME} fill="none" stroke={colors.ink} strokeWidth={4} />
            </Svg>
          </Animated.View>
        </Animated.View>
        {read && <Form receipt={receipt} late={!taken} onChange={setReceipt} />}
      </ScrollView>
      <View style={[styles.top, { top: insets.top + 2 }]}>
        <Back onPress={onBack} />
        <Text role="heading" maxFontSizeMultiplier={1.15} style={styles.title}>
          {read ? "Is this right?" : "Hold it in the frame"}
        </Text>
      </View>
      {read ? (
        <View style={[styles.foot, { paddingBottom: foot }]}>
          <Button
            word={`Hang it on ${TRIP.days[receipt.day]?.name}`}
            onPress={() => onKeep(receipt)}
          />
        </View>
      ) : (
        <Pressable
          role="button"
          aria-label="Take the photo"
          onPress={shoot}
          style={({ pressed }) => [styles.shutter, { bottom: foot + 10 }, pressed && styles.down]}
        >
          <View style={styles.button} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  desk: { alignItems: "center", justifyContent: "center", backgroundColor: colors.yellow },
  hold: { width: W, height: H, flexShrink: 0, alignItems: "center", justifyContent: "center" },
  frame: { position: "absolute" },
  top: {
    position: "absolute",
    left: 16,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  title: { ...tight, flex: 1, fontFamily: fonts.strong, fontSize: 19, color: colors.ink },
  foot: {
    flexDirection: "row",
    paddingTop: 10,
    paddingHorizontal: 20,
    backgroundColor: colors.white,
  },
  shutter: {
    position: "absolute",
    alignSelf: "center",
    width: 84,
    height: 84,
    padding: 7,
    borderWidth: 4,
    borderColor: colors.violet,
    borderRadius: 42,
  },
  button: { flex: 1, backgroundColor: colors.violet, borderRadius: 40 },
  down: { transform: [{ scale: 0.94 }] },
});
