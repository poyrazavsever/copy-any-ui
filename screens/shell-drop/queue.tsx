import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { colors } from "./theme";

const BAR = 7;

type Props = { ahead: number; start: number; height: number };

/**
 * The line seen from the door on the left: people close to it are tall and have room,
 * people far away are small and stand close. You are the red one and walk towards the door.
 */
export function Queue({ ahead, start, height }: Props) {
  const still = useReducedMotion();
  const [width, setWidth] = useState(0);
  const left = useSharedValue(start - ahead);

  useEffect(() => {
    const to = start - ahead;
    left.set(still ? to : withTiming(to, { duration: 1100, easing: Easing.inOut(Easing.quad) }));
  }, [ahead, start, still, left]);

  const people = Array.from({ length: start * 2 + 14 }, (_, index) => index);
  return (
    <View
      aria-hidden
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={{ height }}
    >
      {width > 0 &&
        people.map((place) => (
          <Person
            key={place}
            place={place}
            you={place === start}
            far={start + 14}
            left={left}
            width={width}
            height={height}
          />
        ))}
    </View>
  );
}

type PersonProps = {
  place: number;
  you: boolean;
  far: number;
  left: SharedValue<number>;
  width: number;
  height: number;
};

function Person({ place, you, far, left, width, height }: PersonProps) {
  const move = useAnimatedStyle(() => {
    const away = place - left.get();
    const near = Math.max(away, 0);
    const at = (near / far) ** 0.72;
    const tall = Math.max(1 - 0.8 * at, 0.1);
    const seen = near > far ? 0 : 1;
    return {
      opacity: seen * Math.min(Math.max(1 + away, 0), 1),
      transform: [
        { translateX: at * (width - BAR) + Math.min(away, 0) * 40 },
        { translateY: (height * (1 - tall)) / 2 },
        { scaleX: (Math.max(tall, you ? 0.5 : 0.28) * width) / 370 },
        { scaleY: tall },
      ],
    };
  });
  return (
    <Animated.View
      style={[
        styles.person,
        { height, backgroundColor: you ? colors.red : colors.person, zIndex: you ? 1 : 0 },
        you && styles.you,
        move,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  person: { position: "absolute", left: 0, top: 0, width: BAR },
  you: { width: BAR + 5 },
});
