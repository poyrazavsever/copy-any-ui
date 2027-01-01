import { Image } from "expo-image";
import { Check, X } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { FadeIn, useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Broken, bill, type Helper } from "./data";
import { Button } from "./parts";
import { colors, fonts, tight } from "./theme";

/** In this sample a step of the visit takes a moment. Real news comes from the helper's phone. */
const STEP = 1500;

type Props = {
  broken: Broken;
  helper: Helper;
  /** Shows the visit when everything is done. */
  finished: boolean;
  onClose: () => void;
};

export function Visit({ broken, helper, finished, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const last = broken.done.length + 1;
  // 0 is on the way, 1 is at the door, then one more for every line of work.
  const [step, setStep] = useState(finished ? last : 0);
  const [paid, setPaid] = useState(false);
  const over = step === last;

  useEffect(() => {
    if (over) return;
    const timer = setTimeout(() => setStep(step + 1), step === 0 ? STEP * 2 : STEP);
    return () => clearTimeout(timer);
  }, [step, over]);

  const total = helper.firstHour + broken.parts.reduce((all, part) => all + part.price, 0);
  const high = Math.max(150, Math.min(height * (height < 620 ? 0.29 : 0.33), 290));
  const hour = Math.min(width * 0.235, high * 0.44, 98);
  const face = high * 0.9;
  const status = over
    ? `${helper.name} is done`
    : step === 0
      ? `${helper.name} is on the way, 6 min`
      : `${helper.name} is at work`;

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
        <View style={[styles.top, { height: high + insets.top }]}>
          <Image
            source={helper.picture}
            contentFit="contain"
            contentPosition="bottom"
            alt=""
            style={[styles.face, { width: face, height: face, right: -face * 0.19 }]}
          />
          <Text maxFontSizeMultiplier={1.1} style={styles.day}>
            {helper.day}
          </Text>
          <Text
            role="heading"
            maxFontSizeMultiplier={1}
            style={[styles.hour, { fontSize: hour, lineHeight: hour * 1.04 }]}
          >
            {helper.hour}
          </Text>
          <Pressable
            role="button"
            aria-label="Close the visit"
            onPress={onClose}
            style={[styles.close, { top: insets.top + 6 }]}
          >
            <X size={26} strokeWidth={2.6} color={colors.ink} />
          </Pressable>
        </View>

        <View style={styles.side}>
          <Text aria-live="polite" maxFontSizeMultiplier={1.15} style={styles.status}>
            {status}
          </Text>
          {broken.done.map((line, index) => {
            const done = step > index + 1;
            return (
              <View key={line} style={styles.line}>
                <View style={[styles.box, done && styles.boxOn]}>
                  {done && (
                    <Animated.View entering={still ? undefined : FadeIn.duration(180)}>
                      <Check size={18} strokeWidth={3.4} color={colors.ink} />
                    </Animated.View>
                  )}
                </View>
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[styles.work, !done && { color: colors.muted }]}
                >
                  {line}
                </Text>
              </View>
            );
          })}

          <View style={styles.bill}>
            <Entry name="First hour" price={bill(helper.firstHour)} />
            {broken.parts.map((part) => (
              <Entry key={part.name} name={part.name} price={over ? bill(part.price) : "If used"} />
            ))}
          </View>
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Button
          off={!over}
          word={paid ? "Paid, thank you" : over ? `Pay ${bill(total)}` : "Pay when it works"}
          onPress={paid ? onClose : () => setPaid(true)}
        />
      </View>
    </View>
  );
}

function Entry({ name, price }: { name: string; price: string }) {
  return (
    <View style={styles.entry}>
      <Text maxFontSizeMultiplier={1.2} style={styles.entryWord}>
        {name}
      </Text>
      <Text maxFontSizeMultiplier={1.2} style={styles.entryWord}>
        {price}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.wall },
  top: {
    overflow: "hidden",
    justifyContent: "flex-end",
    paddingBottom: 12,
    paddingLeft: 20,
    backgroundColor: colors.orange,
  },
  face: { position: "absolute", bottom: 0 },
  day: { ...tight, fontFamily: fonts.head, fontSize: 30, lineHeight: 34, color: colors.ink },
  hour: { ...tight, fontFamily: fonts.head, color: colors.ink },
  close: {
    position: "absolute",
    left: 8,
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  side: { flex: 1, paddingTop: 16, paddingHorizontal: 20 },
  status: {
    ...tight,
    marginBottom: 10,
    fontFamily: fonts.head,
    fontSize: 32,
    lineHeight: 37,
    color: colors.ink,
  },
  line: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: 14 },
  box: {
    width: 26,
    height: 26,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.muted,
  },
  boxOn: { borderColor: colors.orange, backgroundColor: colors.orange },
  work: { ...tight, flex: 1, fontFamily: fonts.strong, fontSize: 17, color: colors.ink },
  bill: { marginTop: 14, paddingVertical: 10, borderTopWidth: 2, borderTopColor: colors.ink },
  entry: {
    minHeight: 34,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  entryWord: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 17,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  foot: { paddingTop: 10, paddingHorizontal: 20 },
});
