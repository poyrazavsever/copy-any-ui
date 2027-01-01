import { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { BROKEN, type BrokenId } from "./data";
import { SIZES, Thing } from "./objects";
import { colors } from "./theme";

type Props = {
  picked: BrokenId;
  width: number;
  /** From the top of the screen to the floor. */
  height: number;
  /** How far down the lamp hangs. */
  cord: number;
  /** What is left for the furniture under the words. */
  tall: number;
  onPick: (id: BrokenId) => void;
};

/** A room with four things in it. Tap the broken one. */
export function Room({ picked, width, height, cord, tall, onPick }: Props) {
  const scale = Math.min(width / 390, tall / 256, 1.16);
  // With room to spare the lamp hangs lower, over the sink.
  const hang = cord + Math.max(0, tall - 256 * scale) * 0.5;
  const places: Record<BrokenId, { left: number; top: number }> = {
    door: { left: 20, top: height - SIZES.door[1] * scale },
    heater: {
      left:
        (20 + SIZES.door[0] * scale + width - SIZES.tap[0] * scale - SIZES.heater[0] * scale) / 2,
      top: height - (SIZES.heater[1] + 6) * scale,
    },
    tap: { left: width - SIZES.tap[0] * scale, top: height - SIZES.tap[1] * scale },
    lamp: { left: width - 20 - SIZES.lamp[0] * scale, top: hang },
  };

  return (
    <View
      role="radiogroup"
      aria-label="What is broken"
      style={[StyleSheet.absoluteFill, { height }]}
    >
      {BROKEN.map((one) => (
        <Pressable
          key={one.id}
          role="radio"
          aria-label={one.name}
          aria-checked={one.id === picked}
          onPress={() => onPick(one.id)}
          style={[styles.place, places[one.id]]}
        >
          <Shaken id={one.id} on={one.id === picked} scale={scale} cord={hang} />
        </Pressable>
      ))}
    </View>
  );
}

type ShakenProps = { id: BrokenId; on: boolean; scale: number; cord: number };

/** Each thing shows once what it can do: the lamp swings, the door moves, the heater rattles. */
function Shaken({ id, on, scale, cord }: ShakenProps) {
  const still = useReducedMotion();
  const kick = useSharedValue(0);
  useEffect(() => {
    if (!on || still) {
      kick.set(0);
      return;
    }
    kick.set(
      withSequence(
        withTiming(1, { duration: 110 }),
        withSpring(0, { stiffness: id === "lamp" ? 60 : 320, damping: id === "lamp" ? 3 : 5 }),
      ),
    );
  }, [on, still, kick, id]);

  const move = useAnimatedStyle(() => {
    const by = kick.get();
    if (id === "lamp") return { transform: [{ rotate: `${by * 9}deg` }] };
    if (id === "door") return { transform: [{ scaleX: 1 - Math.abs(by) * 0.1 }] };
    if (id === "heater") return { transform: [{ translateX: by * 5 }] };
    return { transform: [{ translateY: by * 3 }] };
  });

  return (
    <Animated.View
      style={[
        id === "lamp" && { transformOrigin: [SIZES.lamp[0] * scale * 0.5, -cord, 0] },
        id === "door" && { transformOrigin: [0, 0, 0] },
        move,
      ]}
    >
      {id === "lamp" && <View style={[styles.cord, { top: -cord - 200, height: cord + 200 }]} />}
      <Thing id={id} on={on} scale={scale} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  place: { position: "absolute" },
  cord: {
    position: "absolute",
    left: "50%",
    width: 4,
    marginLeft: -2,
    backgroundColor: colors.brown,
  },
});
