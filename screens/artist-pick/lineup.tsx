import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  FadeOut,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import type { Artist } from "./data";

export type Spot = { x: number; y: number };

const SPRING = { mass: 1, stiffness: 170, damping: 21 };
/** Where people stand, as a share of the width from the middle, for one, two and three. */
const PLACES = [[0], [-0.23, 0.24], [-0.29, 0.01, 0.3]];

type Props = {
  people: Artist[];
  /** Size of the portrait they come from. */
  face: number;
  /** Middle of that portrait, seen from the top left of the stage. */
  from: (id: string) => Spot | undefined;
};

/** The picked artists, side by side on the floor of the stage. */
export function Lineup({ people, face, from }: Props) {
  const [box, setBox] = useState({ width: 0, height: 0 });
  // Those who were here from the start just stand; the others come down from the grid.
  const [early] = useState(() => people.map((one) => one.id));
  const tall = Math.min(box.height * 0.94, box.width * 0.5);
  const places = PLACES[people.length - 1] ?? [];

  return (
    <View style={styles.floor} onLayout={(event) => setBox(event.nativeEvent.layout)}>
      {box.width > 0 &&
        people.map((one, i) => (
          <Person
            key={one.id}
            artist={one}
            tall={tall}
            x={box.width * (0.5 + (places[i] ?? 0))}
            floor={box.height}
            scale={face / tall}
            from={early.includes(one.id) ? undefined : from(one.id)}
          />
        ))}
    </View>
  );
}

type PersonProps = {
  artist: Artist;
  tall: number;
  x: number;
  floor: number;
  scale: number;
  from?: Spot;
};

function Person({ artist, tall, x, floor, scale, from }: PersonProps) {
  const still = useReducedMotion();
  const fly = from && !still;
  const at = useSharedValue(fly ? 0 : 1);
  const place = useSharedValue(x);

  useEffect(() => {
    at.set(withSpring(1, SPRING));
  }, [at]);
  // Everyone makes room when somebody comes or goes.
  useEffect(() => {
    place.set(still ? x : withSpring(x, SPRING));
  }, [x, still, place]);

  const startY = (from?.y ?? 0) - (floor - tall / 2);
  const startX = from?.x ?? x;
  const move = useAnimatedStyle(() => {
    const left = 1 - at.get();
    return {
      transform: [
        { translateX: place.get() * at.get() + startX * left },
        // Past the end of the spring they would leave the floor; never above it.
        { translateY: Math.max(0, startY * left * -1) * -1 },
        { scale: scale + (1 - scale) * Math.min(1, at.get()) },
      ],
    };
  });

  const width = tall * artist.ratio;
  return (
    <Animated.View
      exiting={still ? undefined : FadeOut.duration(160)}
      style={[styles.person, { width, height: tall, left: -width / 2 }, move]}
    >
      <Image source={artist.photo} alt="" style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  floor: { ...StyleSheet.absoluteFill, pointerEvents: "none" },
  person: { position: "absolute", bottom: 0 },
});
