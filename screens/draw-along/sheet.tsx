import { StyleSheet, Text, View } from "react-native";
import Svg from "react-native-svg";
import { Ink } from "./parts";
import type { SketchPage } from "./sketchbook";
import { SUBJECTS } from "./subjects";
import { colors, fonts, PEN, tight } from "./theme";

/** How high a page is for its width. */
export const TALL = 1.18;

/** One page of the book, in any size. Small ones get a thicker pen, or the line would vanish. */
export function Sheet({ page, number, wide }: { page: SketchPage; number: number; wide: number }) {
  const large = wide > 100;
  return (
    <View
      role="img"
      aria-label={`${SUBJECTS[page.subject].name}, page ${number}`}
      style={[styles.sheet, { width: wide, height: wide * TALL }]}
    >
      <Svg width={wide} height={wide * TALL} viewBox={`-20 -30 340 ${340 * TALL}`}>
        <Ink lines={page.lines.map((line) => line.d)} wide={large ? PEN : 11} />
      </Svg>
      {large && (
        <Text allowFontScaling={false} style={styles.number}>
          {number}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: { backgroundColor: colors.paper, borderRadius: 3 },
  number: {
    ...tight,
    position: "absolute",
    right: 18,
    bottom: 14,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 20,
    color: colors.soft,
  },
});
