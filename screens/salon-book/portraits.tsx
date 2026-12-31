import { Image } from "expo-image";
import { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { PEOPLE, type Person } from "./data";

type Props = { width: number; height: number; chosen: string; onPerson: (id: string) => void };

/** Everybody side by side, edge to edge. The one you pick gets the room. */
export function Portraits({ width, height, chosen, onPerson }: Props) {
  const wide = Math.round(width * 0.52);
  const narrow = (width - wide) / (PEOPLE.length - 1);
  return (
    <View role="radiogroup" aria-label="Who" style={[styles.row, { height }]}>
      {PEOPLE.map((person) => (
        <Strip
          key={person.id}
          person={person}
          on={person.id === chosen}
          size={person.id === chosen ? wide : narrow}
          height={height}
          onPress={() => onPerson(person.id)}
        />
      ))}
    </View>
  );
}

type StripProps = {
  person: Person;
  on: boolean;
  size: number;
  height: number;
  onPress: () => void;
};

function Strip({ person, on, size, height, onPress }: StripProps) {
  const still = useReducedMotion();
  const width = useSharedValue(size);
  const high = height * 0.9;
  const picture = high * person.shape;

  useEffect(() => {
    const easing = Easing.inOut(Easing.cubic);
    width.set(still ? size : withTiming(size, { duration: 420, easing }));
  }, [size, still, width]);
  const open = useAnimatedStyle(() => ({ width: width.get() }));
  // The face stays in the middle of its strip, however wide that is.
  const face = useAnimatedStyle(() => ({
    transform: [{ translateX: width.get() / 2 - picture * person.face }],
  }));

  return (
    <Animated.View style={[styles.strip, { backgroundColor: person.ground }, open]}>
      <Pressable
        role="radio"
        aria-checked={on}
        aria-label={`${person.name}, ${person.line}`}
        onPress={onPress}
        style={styles.press}
      >
        <Animated.View style={[styles.picture, { width: picture, height: high }, face]}>
          <Image source={person.picture} alt="" style={{ width: picture, height: high }} />
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row" },
  strip: { overflow: "hidden" },
  press: { flex: 1 },
  picture: { position: "absolute", bottom: 0, left: 0 },
});
