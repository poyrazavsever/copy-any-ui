import { Image } from "expo-image";
import { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { Awning } from "./awning";
import { SQUARE, type Stall } from "./data";
import { colors } from "./theme";

const SPRING = { stiffness: 190, damping: 21 };
/** How much of the awning is still there when it is rolled up. */
const ROLLED = 0.3;

type Props = { stall: Stall; scale: number; open: boolean; onPick: () => void };

/** One stall on the square. Picked, its awning rolls back and you see what lies on the table. */
export function Booth({ stall, scale, open, onPick }: Props) {
  const still = useReducedMotion();
  const width = SQUARE.stall.width * scale;
  const height = SQUARE.stall.height * scale;
  const { x, y, turn } = stall.place;
  const rolled = useSharedValue(open ? 1 : 0);
  useEffect(() => {
    const to = open ? 1 : 0;
    rolled.set(still ? to : withSpring(to, SPRING));
  }, [open, still, rolled]);
  const roll = useAnimatedStyle(() => ({
    transform: [{ scaleY: 1 - rolled.get() * (1 - ROLLED) }],
  }));
  const show = useAnimatedStyle(() => ({
    opacity: rolled.get(),
    transform: [{ rotate: `${-turn}deg` }, { scale: 0.7 + rolled.get() * 0.3 }],
  }));
  const side = height * 0.72;

  return (
    <Pressable
      role="radio"
      aria-checked={open}
      aria-label={`${stall.name}, ${stall.goods.map((one) => one.name).join(" and ")}`}
      onPress={onPick}
      style={[
        styles.booth,
        {
          left: x * scale - width / 2,
          top: y * scale - height / 2,
          width,
          height,
          transform: [{ rotate: `${turn}deg` }],
        },
      ]}
    >
      <View style={styles.table} />
      <Animated.View
        style={[
          styles.good,
          { left: (width - side) / 2, top: height * 0.28, width: side, height: side },
          show,
        ]}
      >
        <Image source={stall.goods[0]?.picture} alt="" contentFit="contain" style={styles.fill} />
      </Animated.View>
      <Animated.View style={[styles.awning, roll]}>
        <Awning colors={stall.awning} width={width} height={height} stripes={7} />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  booth: { position: "absolute" },
  table: {
    position: "absolute",
    top: 0,
    bottom: 2,
    left: 3,
    right: 3,
    borderRadius: 6,
    backgroundColor: colors.lemon,
  },
  good: { position: "absolute" },
  fill: { flex: 1 },
  awning: { transformOrigin: "top" },
});
