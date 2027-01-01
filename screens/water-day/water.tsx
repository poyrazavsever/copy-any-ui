import { StyleSheet, View } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { colors } from "./theme";

/** Height of the strip the wave is drawn in. */
const CREST = 22;

type Props = {
  width: number;
  height: number;
  /** Where the surface is, in pixels from the top of the page. */
  surface: SharedValue<number>;
  /** Counts waves that have rolled by. */
  roll: SharedValue<number>;
  /** 0 is calm water, 1 is a full wave. */
  swell: SharedValue<number>;
};

/** Everything below the surface. Two waves roll against each other, and come to rest. */
export function Water({ width, height, surface, roll, swell }: Props) {
  const level = useAnimatedStyle(() => ({ transform: [{ translateY: surface.get() - CREST }] }));
  return (
    <Animated.View aria-hidden style={[styles.water, { width, height: height + CREST * 3 }, level]}>
      <Wave width={width} way={-1} lift={-9} color={colors.waterFar} roll={roll} swell={swell} />
      <Wave width={width} way={1} lift={0} color={colors.water} roll={roll} swell={swell} />
      <View style={styles.body} />
    </Animated.View>
  );
}

type WaveProps = Pick<Props, "width" | "roll" | "swell"> & {
  way: 1 | -1;
  lift: number;
  color: string;
};

function Wave({ width, way, lift, color, roll, swell }: WaveProps) {
  // Three wavelengths, one of them always off the page, so a roll can start again unseen.
  const long = width;
  const move = useAnimatedStyle(() => {
    const part = ((roll.get() % 1) + 1) % 1;
    return {
      transform: [
        { translateX: -long + way * part * long },
        { translateY: lift },
        { scaleY: 0.3 + swell.get() * 0.7 },
      ],
    };
  });
  const mid = CREST / 2;
  const one = `q${long / 4} ${-mid * 1.5} ${long / 2} 0t${long / 2} 0`;
  return (
    <Animated.View style={[styles.wave, { width: long * 3 }, move]}>
      <Svg width={long * 3} height={CREST * 2}>
        <Path d={`M0 ${CREST}${one}${one}${one}V${CREST * 2}H0Z`} fill={color} />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  water: { position: "absolute", top: 0, left: 0, overflow: "hidden" },
  wave: { position: "absolute", top: 0, left: 0, height: CREST * 2 },
  body: {
    position: "absolute",
    top: CREST + CREST / 2,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.water,
  },
});
