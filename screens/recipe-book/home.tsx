import { ArrowLeft, ArrowRight } from "lucide-react-native";
import { useEffect } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { DISHES } from "./data";
import { BigButton, RoundButton } from "./parts";
import { RollingPlate, Title } from "./rolling";
import { colors } from "./theme";

const LAST = DISHES.length - 1;
const GROUNDS = DISHES.map((dish) => dish.ground);
const PLACES = DISHES.map((_, at) => at);
const SPRING = { stiffness: 150, damping: 22, mass: 1 };

type Props = { at: number; onAt: (at: number) => void; onOpen: () => void };

/** One plate fills the page. Swipe it away and the next one rolls in on its own colour. */
export function Home({ at, onAt, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const plate = Math.min(width * 1.12, height * 0.54);
  // Which plate is in the middle; 1.5 is half-way between the second and the third.
  const place = useSharedValue(at);
  const from = useSharedValue(at);

  useEffect(() => {
    place.set(still ? at : withSpring(at, SPRING));
  }, [at, still, place]);

  const pan = usePanGesture({
    activeOffsetX: [-10, 10],
    failOffsetY: [-14, 14],
    onActivate: () => {
      "worklet";
      from.set(place.get());
    },
    onUpdate: (event) => {
      "worklet";
      const to = from.get() - event.translationX / width;
      // Past the first and last plate the finger pulls against a little resistance.
      const over = to < 0 ? to : to > LAST ? to - LAST : 0;
      place.set(to - over * 0.7);
    },
    onDeactivate: (event) => {
      "worklet";
      const thrown = place.get() - (event.velocityX / width) * 0.18;
      const near = Math.round(from.get());
      // A quarter of the way, or a flick, is enough to mean the next one.
      const moved = thrown - near;
      const way = moved > 0.25 ? 1 : moved < -0.25 ? -1 : 0;
      const next = Math.min(LAST, Math.max(0, near + way));
      place.set(still ? next : withSpring(next, SPRING));
      scheduleOnRN(onAt, next);
    },
  });

  const ground = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(place.get(), PLACES, GROUNDS),
  }));

  return (
    <GestureDetector gesture={pan} touchAction="pan-y">
      <Animated.View
        style={[
          styles.page,
          { paddingTop: insets.top + 16, paddingBottom: Math.max(insets.bottom, 16) },
          ground,
        ]}
      >
        <View style={styles.titles}>
          {DISHES.map((dish, index) => (
            <Title key={dish.id} dish={dish} index={index} on={index === at} place={place} />
          ))}
        </View>
        <View aria-hidden style={styles.stage}>
          {DISHES.map((dish, index) =>
            // Only the plate you see and its two neighbours are worth drawing.
            Math.abs(index - at) > 1 ? null : (
              <RollingPlate key={dish.id} dish={dish} index={index} size={plate} place={place} />
            ),
          )}
        </View>
        <View style={styles.foot}>
          <RoundButton
            icon={ArrowLeft}
            label="Dish before"
            off={at === 0}
            onPress={() => onAt(at - 1)}
          />
          <BigButton word="See the recipe" color={colors.olive} onPress={onOpen} />
          <RoundButton
            icon={ArrowRight}
            label="Next dish"
            off={at === LAST}
            onPress={() => onAt(at + 1)}
          />
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: "hidden" },
  titles: { zIndex: 1 },
  stage: { flex: 1 },
  foot: { flexDirection: "row", gap: 8, paddingHorizontal: 16 },
});
