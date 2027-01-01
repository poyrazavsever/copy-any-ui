import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { type Crop, type Front, type Person, PHOTOS } from "./data";
import { BackFace, cropOf, FrontFace, frameOf } from "./face";

type Props = {
  front: Front;
  text: string;
  person: Person;
  /** The written side is up. */
  turned: boolean;
  width: number;
  height: number;
  onCrop: (crop: Crop) => void;
};

/** One side of the card when it is `turned` from 0 to 1. Only the side that faces you is there. */
function side(turned: number, from: number) {
  "worklet";
  const angle = turned * 180 + from;
  // The card comes a little closer while it stands on its edge.
  const lift = Math.sin(Math.min(1, Math.max(0, turned)) * Math.PI);
  return {
    opacity: Math.cos((angle * Math.PI) / 180) > 0 ? 1 : 0,
    transform: [
      { perspective: 1100 },
      { translateY: -lift * 16 },
      { rotateY: `${angle}deg` },
      { scale: 1 + lift * 0.05 },
    ],
  };
}

const between = (value: number) => Math.min(1, Math.max(0, value));

/** One card with two sides. It turns over like a real one; on the front a finger moves the photo. */
export function Card({ front, text, person, turned, width, height, onCrop }: Props) {
  const still = useReducedMotion();
  const turn = useSharedValue(turned ? 1 : 0);
  useEffect(() => {
    const to = turned ? 1 : 0;
    turn.set(still ? to : withSpring(to, { stiffness: 62, damping: 13, mass: 1 }));
  }, [turned, still, turn]);

  const frontSide = useAnimatedStyle(() => side(turn.get(), 0));
  const backSide = useAnimatedStyle(() => side(turn.get(), -180));

  const photo = PHOTOS.find((one) => one.id === front.photo);
  const frame = frameOf(front, width, height);
  const { restX, restY } = cropOf(photo?.ratio ?? 1, front.crop, frame.width, frame.height);
  const [from, setFrom] = useState(front.crop);
  const move = (x: number, y: number) =>
    onCrop({
      ...front.crop,
      x: restX > 1 ? between(from.x - x / restX) : front.crop.x,
      y: restY > 1 ? between(from.y - y / restY) : front.crop.y,
    });
  const nudge = (by: number) =>
    onCrop(
      restY >= restX
        ? { ...front.crop, y: between(front.crop.y + by) }
        : { ...front.crop, x: between(front.crop.x + by) },
    );
  const start = () => setFrom(front.crop);
  const pan = usePanGesture({
    enabled: !turned,
    minDistance: 3,
    onActivate: () => {
      "worklet";
      scheduleOnRN(start);
    },
    onUpdate: (event) => {
      "worklet";
      scheduleOnRN(move, event.translationX, event.translationY);
    },
  });

  return (
    <View style={{ width, height }}>
      <Animated.View aria-hidden={!turned} style={[styles.side, styles.shade, backSide]}>
        <View aria-hidden>
          <BackFace text={text} person={person} width={width} height={height} />
        </View>
      </Animated.View>
      <GestureDetector gesture={pan}>
        <Animated.View
          accessible
          accessibilityRole="adjustable"
          aria-hidden={turned}
          aria-label="Part of the photo in the frame. Drag to move it"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round((restY >= restX ? front.crop.y : front.crop.x) * 100)}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(event) =>
            nudge(event.nativeEvent.actionName === "increment" ? 0.1 : -0.1)
          }
          style={[styles.side, styles.shade, turned && { pointerEvents: "none" }, frontSide]}
        >
          <View aria-hidden style={styles.picture}>
            <FrontFace front={front} width={width} height={height} />
          </View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  side: { position: "absolute", left: 0, top: 0 },
  /** The finger belongs to the card, not to the picture on it. */
  picture: { pointerEvents: "none" },
  shade: { borderRadius: 3, boxShadow: "0px 10px 24px rgba(21, 40, 58, 0.18)" },
});
