import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { type LayoutChangeEvent, Pressable, StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
} from "react-native-reanimated";

/** Both pictures share one frame, so the head sits on the neck without any measuring. */
const FRAME = 786 / 1100;
/** How much of the frame is above the sheet; the rest of the body hides behind it. */
const SHOWN = 0.74;
const SPRING = { stiffness: 130, damping: 9, mass: 1 };

/** Fills what is left of its parent. The head tilts to `tilt` degrees, and shakes when touched. */
export function Dog({ tilt, happy }: { tilt: number; happy: boolean }) {
  const [room, setRoom] = useState({ width: 0, height: 0 });
  const still = useReducedMotion();
  const turn = useSharedValue(0);
  const hop = useSharedValue(0);

  useEffect(() => {
    turn.set(still ? tilt : withSpring(tilt, SPRING));
    if (happy && !still) {
      hop.set(
        withSequence(withSpring(-26, { stiffness: 320, damping: 14 }), withSpring(0, SPRING)),
      );
    }
  }, [tilt, happy, still, turn, hop]);

  const shake = () => {
    if (still) return;
    turn.set(
      withSequence(
        withSpring(tilt + 14, { stiffness: 420, damping: 12 }),
        withDelay(40, withSpring(tilt, SPRING)),
      ),
    );
  };

  const head = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get()}deg` }] }));
  const whole = useAnimatedStyle(() => ({ transform: [{ translateY: hop.get() }] }));

  const height = Math.min(room.height / SHOWN, (room.width * 1.02) / FRAME);
  const width = height * FRAME;

  return (
    <View
      style={styles.room}
      onLayout={(event: LayoutChangeEvent) => setRoom(event.nativeEvent.layout)}
    >
      <Pressable
        role="button"
        aria-label="Pet Pip, a young whippet with one ear up"
        onPress={shake}
        style={{ position: "absolute", top: room.height - height * SHOWN, width, height }}
      >
        <Animated.View style={[StyleSheet.absoluteFill, whole]}>
          <Image alt="" source={require("./pictures/body.webp")} style={StyleSheet.absoluteFill} />
          <Animated.View style={[StyleSheet.absoluteFill, styles.head, head]}>
            <Image
              alt=""
              source={require("./pictures/head.webp")}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
        </Animated.View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  room: { flex: 1, alignItems: "center" },
  head: { transformOrigin: "41% 56%" },
});
