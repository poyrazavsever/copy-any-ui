import { Image } from "expo-image";
import { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import type { Building } from "./data";
import { colors, RATIO } from "./theme";

/** A closed strip is still wide enough for a finger. */
const CLOSED = 44;
const GAP = 3;
const SPRING = { stiffness: 210, damping: 27, mass: 1 };

type Props = {
  stops: Building[];
  index: number;
  width: number;
  height: number;
  onIndex: (index: number) => void;
};

/** The facades stand side by side. The one you touch opens and the others make room. */
export function Strips({ stops, index, width, height, onIndex }: Props) {
  const open = width - (stops.length - 1) * (CLOSED + GAP);
  return (
    <View role="radiogroup" aria-label="Stops" style={[styles.row, { height }]}>
      {stops.map((stop, place) => (
        <Strip
          key={stop.id}
          stop={stop}
          place={place}
          chosen={place === index}
          open={open}
          height={height}
          onPress={() => onIndex(place)}
        />
      ))}
    </View>
  );
}

type StripProps = {
  stop: Building;
  place: number;
  chosen: boolean;
  open: number;
  height: number;
  onPress: () => void;
};

function Strip({ stop, place, chosen, open, height, onPress }: StripProps) {
  const still = useReducedMotion();
  const wide = useSharedValue(chosen ? 1 : 0);

  useEffect(() => {
    const to = chosen ? 1 : 0;
    wide.set(still ? to : withSpring(to, SPRING));
  }, [chosen, still, wide]);

  // Growing by share instead of by width keeps the row exactly as wide as the phone, also half-way.
  const box = useAnimatedStyle(() => ({ flexGrow: CLOSED + (open - CLOSED) * wide.get() }));
  const shade = useAnimatedStyle(() => ({ opacity: 0.38 * (1 - wide.get()) }));

  // The photo never changes size, the strip only shows more of it.
  const photo = Math.max(open, height * RATIO);

  return (
    <Animated.View style={[styles.strip, box]}>
      <Pressable
        role="radio"
        aria-checked={chosen}
        aria-label={`Stop ${place + 1}, ${stop.name}`}
        onPress={onPress}
        style={styles.touch}
      >
        <Image alt="" source={stop.photo} style={{ width: photo, height: photo / RATIO }} />
        <Animated.View style={[StyleSheet.absoluteFill, styles.shade, shade]} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: GAP },
  strip: { flexBasis: 0, overflow: "hidden" },
  touch: { flex: 1, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  shade: { backgroundColor: colors.black },
});
