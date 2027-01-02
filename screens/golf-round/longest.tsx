import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { Course, onScreen } from "./course";
import type { Hit } from "./data";
import { holeOf, towards } from "./play";
import { FIELD } from "./shapes";
import { colors, fonts, tight } from "./theme";

const TALL = 190;

/** The hole lies on its side, tee on the left, with your longest hit drawn on it. */
export function Longest({ hit }: { hit: Hit }) {
  const { width } = useWindowDimensions();
  const hole = holeOf(hit.hole);
  const k = Math.min(width / FIELD.height, 3.2);
  const middle = (hole.tee.x + hole.flag.x) / 2;
  const place = {
    k,
    x: (width + FIELD.height * k) / 2,
    y: TALL / 2 + 8 - middle * k,
    turned: true,
  };
  const from = onScreen(place, hit.from ?? hole.tee);
  const end = hit.to ?? towards(hole, hole.tee, hole.way[1] ?? hole.flag, hit.metres);
  const to = onScreen(place, end);
  return (
    <View style={styles.band}>
      <View aria-hidden style={styles.picture}>
        <Course hole={hole} place={place} width={width} height={TALL} />
        <Svg width={width} height={TALL} style={StyleSheet.absoluteFill}>
          <Path
            d={`M${from.x} ${from.y}Q${(from.x + to.x) / 2} ${(from.y + to.y) / 2 - 46} ${to.x} ${to.y}`}
            fill="none"
            stroke={colors.white}
            strokeWidth={3}
          />
          <Circle cx={to.x} cy={to.y} r={6} fill={colors.white} />
        </Svg>
      </View>
      <View style={styles.words}>
        <Text maxFontSizeMultiplier={1.1} style={styles.metres}>
          {hit.metres} m
        </Text>
        <Text style={styles.note}>
          Your longest hit today, {hit.club.toLowerCase()} on hole {hit.hole}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  band: { backgroundColor: colors.rough },
  picture: { height: TALL, overflow: "hidden" },
  words: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: colors.ink,
  },
  metres: {
    ...tight,
    fontFamily: fonts.heavy,
    fontSize: 52,
    lineHeight: 56,
    color: colors.white,
  },
  note: {
    ...tight,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: colors.onDeepMuted,
  },
});
