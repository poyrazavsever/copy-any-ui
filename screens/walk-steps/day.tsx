import { ChartNoAxesColumn } from "lucide-react-native";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { clock, count, GOAL, TODAY } from "./data";
import { Button, IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";
import { Trail } from "./trail";

type Props = {
  steps: number;
  /** Seconds of the walk you are on, if there is one. */
  walk: number | null;
  onWalk: () => void;
  onWeek: () => void;
};

/** Today as one trail: what is filled you have walked, the horizon is the goal you chose. */
export function DayPage({ steps, walk, onWalk, onWeek }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.27, height * 0.145, 116);
  // The hill starts right under the words.
  const horizon = insets.top + 76 + size + 62;
  const hill = height - horizon;
  const left = GOAL - steps;
  // The trail begins under the button and ends on the ridge.
  const foot = Math.max(insets.bottom, 16) + 4;
  const long = hill * 0.918 - foot - 30;

  return (
    <View style={styles.page}>
      <View aria-hidden style={[styles.hill, { top: horizon }]}>
        <Svg width={width} height={hill}>
          <Path
            d={`M0 ${hill * 0.06}Q${width * 0.24} ${-hill * 0.045} ${width * 0.72} ${hill * 0.2}V${hill}H0Z`}
            fill={colors.hill}
          />
          <Path
            d={`M0 ${hill * 0.24}C${width * 0.3} ${hill * 0.1} ${width * 0.7} ${hill * 0.02} ${width} ${hill * 0.1}V${hill}H0Z`}
            fill={colors.forest}
          />
        </Svg>
      </View>
      <View style={[styles.trail, { bottom: foot + 30 }]}>
        <Trail width={width} height={long} part={Math.min(steps / GOAL, 1)} />
      </View>

      <View style={[styles.head, { top: insets.top + 8 }]}>
        <Text role="heading" maxFontSizeMultiplier={1.3} style={styles.name}>
          {TODAY}
        </Text>
        <IconButton icon={ChartNoAxesColumn} label="Your week" onPress={onWeek} />
      </View>
      <View style={[styles.words, { top: insets.top + 66 }]}>
        <Text
          maxFontSizeMultiplier={1}
          style={[styles.number, { fontSize: size, lineHeight: size * 1.05 }]}
        >
          {count(steps)}
        </Text>
        <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.left}>
          {left > 0 ? `steps, ${count(left)} to go` : "steps, over the hill"}
        </Text>
      </View>

      <View style={[styles.foot, { bottom: foot }]}>
        <Button
          label={walk === null ? "Start a walk" : `On a walk, ${clock(walk)}`}
          onPress={onWalk}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: "hidden" },
  hill: { position: "absolute", left: 0, right: 0, bottom: 0 },
  trail: { position: "absolute", left: 0 },
  head: {
    position: "absolute",
    left: 24,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 24, color: colors.ink },
  words: { position: "absolute", left: 24, right: 24 },
  number: {
    ...tight,
    marginLeft: -3,
    letterSpacing: 1.5,
    fontFamily: fonts.bold,
    color: colors.ink,
  },
  left: { ...tight, fontFamily: fonts.body, fontSize: 20, lineHeight: 27, color: colors.ink },
  foot: { position: "absolute", left: 20, right: 20 },
});
