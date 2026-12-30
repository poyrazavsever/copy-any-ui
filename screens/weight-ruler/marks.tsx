import { memo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { marksIn, type Scale, valueAt } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = {
  scale: Scale;
  tall: boolean;
  gap: number;
  /** Size of the ruler across its marks. */
  deep: number;
  /** The group under the line, and how many groups to draw on each side of it. */
  near: number;
  reach: number;
};

/** Only the marks around the line are drawn, so a long ruler costs as little as a short one. */
export const Marks = memo(function Marks({ scale, tall, gap, deep, near, reach }: Props) {
  const last = marksIn(scale);
  const groups = Array.from({ length: reach * 2 + 1 }, (_, i) => near - reach + i).filter(
    (group) => group >= 0 && group * scale.group <= last,
  );
  const span = scale.group * gap;

  return groups.map((group) => {
    const first = group * scale.group;
    const marks = Math.min(scale.group, last - first + 1);
    // One extra pixel on each side keeps the round ends of the marks whole.
    const path = Array.from({ length: marks }, (_, i) => {
      const long = i === 0 ? 0.44 : i * 2 === scale.group ? 0.32 : 0.2;
      const along = tall ? span - i * gap + 2 : i * gap + 2;
      return tall ? `M0 ${along}H${deep * long}` : `M${along} 0V${deep * long}`;
    }).join("");
    const size = tall ? { width: deep, height: span + 4 } : { width: span + 4, height: deep };
    return (
      <View
        key={group}
        style={[
          styles.group,
          size,
          tall ? { top: -first * gap - span - 2 } : { left: first * gap - 2 },
        ]}
      >
        <Svg {...size}>
          <Path d={path} stroke={colors.violetSoft} strokeWidth={2.5} />
        </Svg>
        <Text
          maxFontSizeMultiplier={1}
          style={[
            styles.label,
            tall
              ? { left: deep * 0.54, bottom: 2 - 12 }
              : { left: 2 - 40, width: 80, top: deep * 0.6, textAlign: "center" },
          ]}
        >
          {scale.label(valueAt(scale, first))}
        </Text>
      </View>
    );
  });
});

const styles = StyleSheet.create({
  group: { position: "absolute", left: 0, top: 0 },
  label: {
    ...tight,
    position: "absolute",
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 24,
    color: colors.onVioletMuted,
  },
});
