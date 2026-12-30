import { Image, type ImageSource } from "expo-image";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

export type Chair = {
  id: string;
  name: string;
  price: string;
  about: string;
  picture: ImageSource | number;
  /** The fabric only, in the same frame as the picture. */
  mask: ImageSource | number;
  shadow: ImageSource | number;
  /** The chairs fill their frames differently; this makes them equally large on the screen. */
  zoom: number;
};
export type Fabric = { id: string; name: string; color: string; wall: string; floor: string };
export type Size = { width: number; height: number; foot: number };

/** All pictures have this shape, and the chair stands at the same height in each. */
const FRAME = 688 / 900;
const FOOT = 0.917;
/** From one chair to the next, in screen widths: far enough to hide the long shadows. */
export const APART = 1.26;

type Props = {
  chairs: Chair[];
  fabric: Fabric;
  page: SharedValue<number>;
  size: Size;
  /** A new room wipes over the one before it; the very first is simply there. */
  wipes: boolean;
  onCovered: () => void;
};

/** Wall, floor and chairs in one fabric. Slides in like a door while its content stands still. */
export function Room({ chairs, fabric, page, size, wipes, onCovered }: Props) {
  const still = useReducedMotion();
  const open = useSharedValue(wipes && !still ? 0 : 1);

  // Runs once per room: each pick of a fabric mounts a new one on top.
  useEffect(() => {
    if (!wipes) return;
    open.set(
      withTiming(
        1,
        { duration: still ? 0 : 750, easing: Easing.bezier(0.6, 0, 0.2, 1) },
        (done) => {
          if (done) scheduleOnRN(onCovered);
        },
      ),
    );
  }, [wipes, still, open, onCovered]);

  const door = useAnimatedStyle(() => ({
    transform: [{ translateX: (open.get() - 1) * size.width }],
  }));
  const content = useAnimatedStyle(() => ({
    transform: [{ translateX: (1 - open.get()) * size.width }],
  }));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.door, door]}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: fabric.wall }, content]}>
        <View
          style={[
            styles.floor,
            { top: size.foot - size.width * 0.2, backgroundColor: fabric.floor },
          ]}
        />
        {chairs.map((chair, index) => (
          <Seat
            key={chair.id}
            chair={chair}
            index={index}
            color={fabric.color}
            page={page}
            size={size}
          />
        ))}
      </Animated.View>
    </Animated.View>
  );
}

type SeatProps = {
  chair: Chair;
  index: number;
  color: string;
  page: SharedValue<number>;
  size: Size;
};

function Seat({ chair, index, color, page, size }: SeatProps) {
  const width = Math.min(size.width * chair.zoom, (size.height * chair.zoom) / 0.86);
  const height = width * FRAME;
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateX: (index - page.get()) * size.width * APART }],
  }));
  return (
    <Animated.View
      style={[
        styles.seat,
        { width, height, left: (size.width - width) / 2, top: size.foot - height * FOOT },
        slide,
      ]}
    >
      <Image alt="" source={chair.shadow} style={StyleSheet.absoluteFill} />
      {/* Isolated, so the fabric colour multiplies with the chair and not with the wall. */}
      <View style={[StyleSheet.absoluteFill, { isolation: "isolate" }]}>
        <Image alt="" source={chair.picture} style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { mixBlendMode: "multiply" }]}>
          <Image alt="" source={chair.mask} tintColor={color} style={StyleSheet.absoluteFill} />
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  door: { overflow: "hidden" },
  floor: { position: "absolute", left: 0, right: 0, bottom: 0 },
  seat: { position: "absolute" },
});
