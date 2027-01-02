import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
} from "react-native-reanimated";
import type { Plant } from "./data";
import { Drops } from "./drops";

/** Height of the pot, and of its rim's middle, in pot widths. */
const POT = 1.13;
const RIM = 0.135;
/** From the middle of the rim up to the tip of the tallest plant. */
const TALL = 2.1;
/** The wet edge is the bottom of a large circle, so it bends like the front of the pot. */
const CIRCLE = 1.1;

/** Height of the whole drawing, for a pot of this width. */
export const pottedHeight = (unit: number) => unit * (TALL + POT - RIM);

type Props = {
  plant: Plant;
  /** Width of the pot. */
  unit: number;
  /** 0 is dry and hanging, 1 is wet through. */
  level: SharedValue<number>;
  pouring?: boolean;
};

/** One plant in its clay pot. Water darkens the soil first, then the clay, and the leaves come up. */
export function Potted({ plant, unit, level, pouring = false }: Props) {
  const still = useReducedMotion();
  const [left, top, width, height] = plant.leaves;
  const pot = { width: unit, height: unit * POT };

  const hang = useAnimatedStyle(() => {
    const dry = Math.max(0, 1 - level.get() / 0.3);
    return {
      transform: [
        { rotate: `${dry * 7}deg` },
        { scaleX: 1 + dry * 0.07 },
        { scaleY: 1 - dry * 0.24 },
      ],
    };
  });
  /** How far the circle has come down. */
  const edge = useDerivedValue(() => unit * (level.get() * (POT + 0.14) - CIRCLE * 2));
  const wet = useAnimatedStyle(() => ({ transform: [{ translateY: edge.get() }] }));
  const inside = useAnimatedStyle(() => ({ transform: [{ translateY: -edge.get() }] }));

  return (
    <View aria-hidden pointerEvents="none" style={{ width: unit, height: pottedHeight(unit) }}>
      <View style={[styles.pot, pot]}>
        <View
          style={[
            styles.shadow,
            {
              left: unit * 0.1,
              bottom: -unit * 0.47,
              width: unit,
              height: unit,
              borderRadius: unit / 2,
            },
          ]}
        />
        <Image alt="" source={require("./pictures/pot-dry.webp")} style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, styles.clip]}>
          <Animated.View
            style={[
              styles.circle,
              {
                left: unit * (0.5 - CIRCLE),
                width: unit * CIRCLE * 2,
                height: unit * CIRCLE * 2,
                borderRadius: unit * CIRCLE,
              },
              wet,
            ]}
          >
            <Animated.View style={[pot, { marginLeft: unit * (CIRCLE - 0.5) }, inside]}>
              <Image
                alt=""
                source={require("./pictures/pot-wet.webp")}
                style={StyleSheet.absoluteFill}
              />
            </Animated.View>
          </Animated.View>
        </View>
      </View>
      <Animated.View
        style={[
          styles.leaves,
          {
            left: unit * (0.5 + left),
            top: unit * (TALL + top),
            width: unit * width,
            height: unit * height,
            transformOrigin: [-left * unit, -top * unit, 0],
          },
          hang,
        ]}
      >
        <Image alt="" source={plant.picture} style={StyleSheet.absoluteFill} />
      </Animated.View>
      {pouring && !still && <Drops unit={unit} fall={unit * TALL} />}
    </View>
  );
}

const styles = StyleSheet.create({
  pot: { position: "absolute", left: 0, bottom: 0 },
  clip: { overflow: "hidden" },
  circle: { position: "absolute", top: 0, overflow: "hidden" },
  leaves: { position: "absolute" },
  shadow: {
    position: "absolute",
    backgroundColor: "#1A2D2222",
    transform: [{ scaleY: 0.17 }],
  },
});
