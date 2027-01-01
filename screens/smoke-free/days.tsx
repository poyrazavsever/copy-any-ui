import { useEffect, useState } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useReducedMotion, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Air } from "./air";
import { clearOn, euros, kept, type Slip } from "./data";
import { Link, Main } from "./parts";
import { colors, fonts, tight } from "./theme";
import { Way } from "./way";

type Props = { day: number; slips: Slip[]; onOpen: (page: "urge" | "reasons") => void };

/** Your days, and the view they have cleared. Slide back to see how foggy it was. */
export function Days({ day, slips, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const [at, setAt] = useState(day);
  const [high, setHigh] = useState(height * 0.7);
  const [words, setWords] = useState(height * 0.4);
  const clear = useSharedValue(still ? clearOn(day) : 0.35);

  // The fog lifts when the page opens.
  useEffect(() => {
    clear.set(still ? clearOn(day) : withDelay(150, withTiming(clearOn(day), { duration: 1300 })));
  }, [day, still, clear]);

  const show = (next: number) => {
    setAt(next);
    clear.set(still ? clearOn(next) : withTiming(clearOn(next), { duration: 140 }));
  };
  const size = Math.min(width * 0.5, height * 0.235);

  return (
    <View style={styles.page}>
      <View style={styles.view} onLayout={(event) => setHigh(event.nativeEvent.layout.height)}>
        <Air clear={clear} width={width} height={high} from={words + 6} />
        <View
          aria-live="polite"
          onLayout={(event) => setWords(event.nativeEvent.layout.height)}
          style={[styles.top, { paddingTop: insets.top + height * 0.01 }]}
        >
          <Text
            allowFontScaling={false}
            style={[styles.number, { fontSize: size, lineHeight: size * 1.16 }]}
          >
            {at}
          </Text>
          <Text role="heading" maxFontSizeMultiplier={1.15} style={styles.days}>
            {at === 1 ? "day" : "days"} on your way
          </Text>
          <Text maxFontSizeMultiplier={1.15} style={styles.money}>
            {euros(kept(at, slips))} kept
          </Text>
        </View>
      </View>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Way day={at} last={day} onChange={show} />
        <Main text="I want one now" onPress={() => onOpen("urge")} />
        <Link light text="Why I stopped" onPress={() => onOpen("reasons")} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  view: { flex: 1 },
  top: { paddingHorizontal: 24 },
  number: {
    ...tight,
    marginLeft: -6,
    letterSpacing: -6,
    fontFamily: fonts.thin,
    color: colors.ink,
  },
  days: { ...tight, fontFamily: fonts.light, fontSize: 30, lineHeight: 38, color: colors.ink },
  money: {
    ...tight,
    marginTop: 4,
    fontFamily: fonts.body,
    fontSize: 19,
    lineHeight: 28,
    color: colors.ink,
  },
  foot: {
    gap: 6,
    paddingTop: 14,
    paddingHorizontal: 24,
    backgroundColor: colors.ground,
  },
});
