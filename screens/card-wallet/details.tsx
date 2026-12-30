import { X } from "lucide-react-native";
import { type ReactNode, useEffect } from "react";
import {
  Pressable,
  ScrollView,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { type Card, euros } from "./cards";
import { colors, fonts, tight } from "./theme";

type Props = {
  card: Card;
  frozen: boolean;
  size: number;
  /** Height of one line, larger on tall phones. */
  row: number;
  onFreeze: () => void;
  onClose: () => void;
};

/** What lies under the card in front: its balance, the freeze switch and the last three payments. */
export function Details({ card, frozen, size, row, onFreeze, onClose }: Props) {
  return (
    <ScrollView alwaysBounceVertical={false} contentContainerStyle={styles.content}>
      <Rise step={0} style={styles.top}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.1}
          style={[styles.balance, { fontSize: size, lineHeight: size * 1.15 }]}
        >
          {euros(card.cents)}
        </Text>
        <Pressable
          role="button"
          aria-label="Back to all cards"
          onPress={onClose}
          style={({ pressed }) => [styles.close, pressed && { opacity: 0.5 }]}
        >
          <X size={26} strokeWidth={2.4} color={colors.ink} />
        </Pressable>
      </Rise>

      <Rise step={1}>
        <Pressable
          role="switch"
          aria-checked={frozen}
          aria-label="Freeze card"
          onPress={onFreeze}
          style={[styles.freeze, { minHeight: row + 4 }]}
        >
          <Text maxFontSizeMultiplier={1.5} style={styles.title}>
            Freeze card
          </Text>
          <Track on={frozen} />
        </Pressable>
      </Rise>

      {card.payments.map((payment, index) => (
        <Rise key={payment.id} step={index + 2} style={[styles.payment, { minHeight: row }]}>
          <View style={styles.words}>
            <Text maxFontSizeMultiplier={1.5} style={styles.to}>
              {payment.to}
            </Text>
            <Text maxFontSizeMultiplier={1.5} style={styles.when}>
              {payment.when}
            </Text>
          </View>
          <Text maxFontSizeMultiplier={1.5} style={styles.title}>
            {euros(payment.cents)}
          </Text>
        </Rise>
      ))}
    </ScrollView>
  );
}

type RiseProps = { step: number; style?: StyleProp<ViewStyle>; children: ReactNode };

/** Comes up into place, one line after the other, while the card is still settling. */
function Rise({ step, style, children }: RiseProps) {
  const still = useReducedMotion();
  const away = useSharedValue(still ? 0 : 1);
  useEffect(() => {
    away.set(withDelay(100 + step * 45, withTiming(0, { duration: 280 })));
  }, [step, away]);
  const move = useAnimatedStyle(() => ({
    opacity: 1 - away.get(),
    transform: [{ translateY: away.get() * 18 }],
  }));
  return <Animated.View style={[style, move]}>{children}</Animated.View>;
}

function Track({ on }: { on: boolean }) {
  const still = useReducedMotion();
  const at = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    const to = on ? 1 : 0;
    at.set(still ? to : withSpring(to, { stiffness: 380, damping: 38 }));
  }, [on, still, at]);
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: at.get() * 24 }] }));

  return (
    <View style={[styles.track, on && { backgroundColor: colors.on }]}>
      <Animated.View style={[styles.knob, knob]} />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 12 },
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  balance: { ...tight, fontFamily: fonts.display, letterSpacing: -2, color: colors.ink },
  close: {
    width: 48,
    height: 48,
    marginRight: -12,
    alignItems: "center",
    justifyContent: "center",
  },
  freeze: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  title: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.ink },
  track: { width: 58, height: 34, padding: 4, backgroundColor: colors.track, borderRadius: 17 },
  knob: { width: 26, height: 26, backgroundColor: colors.knob, borderRadius: 13 },
  payment: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  words: { flex: 1, flexDirection: "row", flexWrap: "wrap", columnGap: 8, alignItems: "baseline" },
  to: { ...tight, fontFamily: fonts.bold, fontSize: 16, lineHeight: 22, color: colors.ink },
  when: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.muted },
});
