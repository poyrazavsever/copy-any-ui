import { useRef, useState } from "react";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { FadeInRight, useReducedMotion, ZoomIn } from "react-native-reanimated";
import { CarFrom } from "./car";
import type { Car, Mark, Side } from "./data";
import { face, GROUND, SHAPES } from "./shapes";
import { colors } from "./theme";

type Props = {
  car: Car;
  side: Side;
  marks: Mark[];
  lit: boolean;
  onAdd: (mark: Mark) => void;
  onDrop: (mark: Mark) => void;
};

const DOT = 44;

/** Is there paint or glass under the finger, and not the air beside the roof? */
function touches(car: Car, side: Side, x: number, y: number) {
  const shape = SHAPES[car.id];
  const down = GROUND - shape.high + y * shape.high;
  if (down > 184) return false;
  if (down > shape.belt) return true;
  if (side === "front" || side === "back") return x > 0.2 && x < 0.8;
  // The nose points left on the left side, right on the right side.
  const along = (side === "left" ? 1 - x : x) * shape.long;
  const slope = (shape.belt - down) * 0.9;
  return along > shape.cabin[0] + slope * 0.5 && along < shape.cabin[1] - slope;
}

/** One side of the car, with its scratches. A tap adds one, a tap on your own takes it away. */
export function Walk({ car, side, marks, lit, onAdd, onDrop }: Props) {
  const still = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const [free, setFree] = useState(0);
  // The web tells the place of a finger when it comes down, not when it has pressed.
  const finger = useRef({ x: 0, y: 0 });
  const shape = SHAPES[car.id];
  const flat = side === "left" || side === "right";
  const long = flat ? shape.long : face(car.id).wide;
  const room = Math.max(free - 30, height * 0.22);
  const scale = Math.min((width - 32) / long, room / shape.high);
  const size = { width: long * scale, height: shape.high * scale };

  return (
    <View
      style={[styles.walk, { minHeight: height * 0.26 }]}
      onLayout={(event) => setFree(Math.round(event.nativeEvent.layout.height))}
    >
      <Animated.View key={side} entering={still ? undefined : FadeInRight.duration(260)}>
        <Pressable
          role="button"
          aria-label={`Mark a scratch on the ${side}`}
          onPressIn={({ nativeEvent: { locationX, locationY } }) => {
            finger.current = { x: locationX / size.width, y: locationY / size.height };
          }}
          onPress={() => {
            const { x, y } = finger.current;
            if (touches(car, side, x, y)) onAdd({ side, x, y });
          }}
          style={size}
        >
          <View pointerEvents="none">
            <CarFrom
              side={side}
              kind={car.id}
              scale={scale}
              // Petrol paint would be lost on the petrol ground.
              paint={colors.cool}
              glass={colors.glassDark}
              lit={lit}
            />
          </View>
        </Pressable>
        {marks.map(
          (mark) =>
            mark.side === side && (
              <Animated.View
                key={`${mark.x}-${mark.y}`}
                entering={still ? undefined : ZoomIn.duration(180)}
                pointerEvents="box-none"
                style={[
                  styles.place,
                  { left: mark.x * size.width - DOT / 2, top: mark.y * size.height - DOT / 2 },
                ]}
              >
                <Pressable
                  role="button"
                  aria-label={mark.old ? "Old scratch" : "Take this scratch away"}
                  aria-disabled={mark.old}
                  disabled={mark.old}
                  onPress={() => onDrop(mark)}
                  style={styles.touch}
                >
                  <View style={[styles.dot, mark.old && styles.old]} />
                </Pressable>
              </Animated.View>
            ),
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  walk: { flex: 1, alignItems: "center", justifyContent: "center" },
  place: { position: "absolute", width: DOT, height: DOT },
  touch: { flex: 1, alignItems: "center", justifyContent: "center" },
  dot: {
    width: 26,
    height: 26,
    backgroundColor: colors.fresh,
    borderWidth: 4,
    borderColor: colors.petrol,
    borderRadius: 13,
  },
  old: { backgroundColor: colors.teal },
});
