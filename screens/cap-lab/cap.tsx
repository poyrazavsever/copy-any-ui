import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import Svg, { Defs, Path, Pattern, Text as SvgText } from "react-native-svg";
import { type Cloth, type Dye, SHAPE } from "./data";
import { fonts } from "./theme";

export const CAP_SHAPE = 649 / 1000;

type Props = {
  cloth: Cloth;
  dye: Dye;
  /** The colour it had before, and how far the new one has climbed. Leave out for a cap at rest. */
  before?: Dye;
  climb?: SharedValue<number>;
  word: string;
  width: number;
};

/** One cap out of three layers: the colour, the folds of the cloth, and the word in thread. */
export function Cap({ cloth, dye, before, climb, word, width }: Props) {
  const height = width * CAP_SHAPE;
  return (
    <View
      role="img"
      aria-label={`${dye.name} ${cloth.name.toLowerCase()} cap${word ? `, it says ${word}` : ""}`}
      style={{ width, height }}
    >
      <Image source={SHAPE} alt="" tintColor={(before ?? dye).cap} style={styles.layer} />
      {climb && <Dyed color={dye.cap} climb={climb} height={height} />}
      <Image source={cloth.shade} alt="" transition={180} style={styles.layer} />
      <Stitched word={word} color={dye.thread} />
    </View>
  );
}

type DyedProps = { color: string; climb: SharedValue<number>; height: number };

/** The new colour soaks up from the brim: a window moves up while the cap in it stands still. */
function Dyed({ color, climb, height }: DyedProps) {
  const window = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - climb.get()) * height }],
  }));
  const cap = useAnimatedStyle(() => ({
    transform: [{ translateY: (climb.get() - 1) * height }],
  }));
  return (
    <Animated.View style={[styles.layer, { overflow: "hidden" }, window]}>
      <Animated.View style={[styles.layer, cap]}>
        <Image source={SHAPE} alt="" tintColor={color} style={styles.layer} />
      </Animated.View>
    </Animated.View>
  );
}

function Stitched({ word, color }: { word: string; color: string }) {
  if (!word) return null;
  const size = Math.min(188, 700 / word.length);
  const text = {
    x: 518,
    fontFamily: fonts.heavy,
    fontSize: size,
    letterSpacing: 4,
    textAnchor: "middle" as const,
  };
  const y = 372 + size * 0.36;
  return (
    <Svg width="100%" height="100%" viewBox="0 0 1000 649" style={StyleSheet.absoluteFill}>
      <Defs>
        <Pattern id="thread" width={9} height={9} patternUnits="userSpaceOnUse">
          <Path d="M-2 11L11 -2M-2 2L2 -2M7 11L11 7" stroke="#000000" strokeWidth={2.4} />
        </Pattern>
      </Defs>
      <SvgText {...text} y={y + 6} fill="#000000" opacity={0.4}>
        {word}
      </SvgText>
      <SvgText {...text} y={y} fill={color}>
        {word}
      </SvgText>
      <SvgText {...text} y={y} fill="url(#thread)" opacity={0.2}>
        {word}
      </SvgText>
    </Svg>
  );
}

const styles = StyleSheet.create({
  layer: { position: "absolute", left: 0, top: 0, width: "100%", height: "100%" },
});
