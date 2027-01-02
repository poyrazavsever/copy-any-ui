import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import type { Wine } from "./data";
import { colors, fonts, glass, tight } from "./theme";

/** A bottle is drawn 100 wide and 350 tall. */
export const SLIM = 100 / 350;

/** Outline, and the shaded right side, of the three bottle shapes. */
const SHAPES = {
  straight: {
    body: "M36 6V92C36 114 3 112 3 144V338Q3 348 13 348H87Q97 348 97 338V144C97 112 64 114 64 92V6Z",
    shade: "M64 6V92C64 114 97 112 97 144V338Q97 348 87 348H77V144C77 120 56 114 56 92V6Z",
    light: "M13 150V188",
    side: 3,
  },
  sloped: {
    body: "M36 6V74C36 118 2 130 2 180V338Q2 348 12 348H88Q98 348 98 338V180C98 130 64 118 64 74V6Z",
    shade: "M64 6V74C64 118 98 130 98 180V338Q98 348 88 348H78V180C78 134 56 118 56 74V6Z",
    light: "M13 176Q14 160 21 148",
    side: 2,
  },
  slim: {
    body: "M37 6V52C37 116 10 142 10 204V338Q10 348 20 348H80Q90 348 90 338V204C90 142 63 116 63 52V6Z",
    shade: "M63 6V52C63 116 90 142 90 204V338Q90 348 80 348H72V204C72 146 55 116 55 52V6Z",
    light: "M20 196Q21 176 27 160",
    side: 10,
  },
};

function Mark({ kind, color }: { kind: Wine["mark"]; color: string }) {
  if (kind === "sun") return <Circle cx={50} cy={222} r={10} fill={color} />;
  if (kind === "hill") return <Path d="M32 232Q42 208 52 222Q60 212 68 232Z" fill={color} />;
  return <Path d="M36 213H64M36 221H64M36 229H64" stroke={color} strokeWidth={3} />;
}

type Props = { wine: Wine; tall: number; open?: boolean };

/** One bottle, standing. Once it is open, the cap is off. */
export function Bottle({ wine, tall, open = false }: Props) {
  const still = useReducedMotion();
  const off = useSharedValue(open ? 1 : 0);
  const wide = tall * SLIM;
  const unit = wide / 100;
  const shape = SHAPES[wine.shape];

  useEffect(() => {
    const to = open ? 1 : 0;
    off.set(still ? to : withTiming(to, { duration: 420, easing: Easing.out(Easing.cubic) }));
  }, [open, still, off]);

  const cap = useAnimatedStyle(() => ({
    opacity: 1 - off.get(),
    transform: [{ translateY: -44 * unit * off.get() }],
  }));

  return (
    <View aria-hidden style={{ width: wide, height: tall }}>
      <Svg width={wide} height={tall} viewBox="0 0 100 350">
        <Path d={shape.body} fill={glass[wine.glass]} />
        <Rect x={33} y={10} width={34} height={7} rx={2} fill={glass[wine.glass]} />
        <Path d={shape.light} stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={3} fill="none" />
        <Rect x={shape.side} y={202} width={100 - shape.side * 2} height={104} fill={wine.label} />
        <Mark kind={wine.mark} color={wine.ring === colors.white ? wine.cap : wine.ring} />
        <Path d={shape.shade} fill={colors.ink} fillOpacity={0.13} />
      </Svg>
      <View style={[styles.label, { top: 238 * unit, height: 64 * unit }]}>
        {[...wine.maker.split(" "), String(wine.year)].map((word) => (
          <Text
            key={word}
            allowFontScaling={false}
            style={[styles.word, { fontSize: 15.5 * unit, lineHeight: 19 * unit }]}
          >
            {word}
          </Text>
        ))}
      </View>
      <Animated.View style={[StyleSheet.absoluteFill, cap]}>
        <Svg width={wide} height={tall} viewBox="0 0 100 350">
          <Path d="M33 5Q33 1 37 1H63Q67 1 67 5V70H33Z" fill={wine.cap} />
          <Path d="M33 58H67" stroke={wine.ring} strokeWidth={5} />
          <Path d="M57 1H63Q67 1 67 5V70H57Z" fill={colors.ink} fillOpacity={0.16} />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { position: "absolute", left: 0, right: 0, alignItems: "center" },
  word: { ...tight, fontFamily: fonts.label, color: colors.ink },
});
