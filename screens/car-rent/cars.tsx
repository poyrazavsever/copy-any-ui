import { Bike } from "lucide-react-native";
import { type ComponentRef, useRef } from "react";
import { Pressable, type ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  interpolateColor,
  type SharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { CARS, type Car, type Kind } from "./data";
import { Button } from "./parts";
import { Slide } from "./slide";
import { colors, fonts, tight } from "./theme";

type Props = {
  car: Car;
  bike: boolean;
  onCar: (kind: Kind) => void;
  onBike: () => void;
  onDays: () => void;
};

export function Cars({ car, bike, onCar, onBike, onDays }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const still = useReducedMotion();
  const list = useRef<ComponentRef<typeof ScrollView>>(null);
  const first = CARS.findIndex((one) => one.id === car.id);
  const at = useSharedValue(first);

  const choose = (index: number) => {
    const next = CARS[index];
    if (next && next.id !== car.id) onCar(next.id);
  };
  const onScroll = useAnimatedScrollHandler((event) => {
    const now = event.contentOffset.x / width;
    if (Math.round(now) !== Math.round(at.get())) scheduleOnRN(choose, Math.round(now));
    at.set(now);
  });

  return (
    <View style={styles.page}>
      <View style={{ flex: 1 }}>
        <Animated.ScrollView
          ref={list}
          horizontal
          pagingEnabled
          bounces={false}
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
          onScroll={onScroll}
          tabIndex={0}
          contentOffset={{ x: first * width, y: 0 }}
          // The web does not know contentOffset.
          onLayout={() => list.current?.scrollTo({ x: first * width, animated: false })}
        >
          {CARS.map((one, index) => (
            <Slide key={one.id} car={one} index={index} at={at} bike={bike} top={insets.top + 62} />
          ))}
        </Animated.ScrollView>
        <View role="radiogroup" aria-label="Cars" style={[styles.names, { top: insets.top + 6 }]}>
          {CARS.map((one, index) => (
            <Name
              key={one.id}
              name={one.name}
              index={index}
              at={at}
              picked={one.id === car.id}
              onPress={() => list.current?.scrollTo({ x: index * width, animated: !still })}
            />
          ))}
        </View>
      </View>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Pressable
          role="switch"
          aria-label="With a bike"
          aria-checked={bike}
          onPress={onBike}
          style={[styles.bike, bike && { backgroundColor: colors.petrol }]}
        >
          <Bike size={28} strokeWidth={2} color={bike ? colors.fresh : colors.ink} />
        </Pressable>
        <Button word="Pick the days" onPress={onDays} />
      </View>
    </View>
  );
}

type NameProps = {
  name: string;
  index: number;
  at: SharedValue<number>;
  picked: boolean;
  onPress: () => void;
};
const STOPS = CARS.map((_, index) => index);
const WORDS = CARS.map((car) => car.word);

/** The words take the colour that goes with the ground below them. */
function Name({ name, index, at, picked, onPress }: NameProps) {
  const tint = useAnimatedStyle(() => ({ color: interpolateColor(at.get(), STOPS, WORDS) }));
  const line = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(at.get(), STOPS, WORDS),
    transform: [{ scaleX: Math.max(0, 1 - Math.abs(at.get() - index)) }],
  }));
  return (
    <Pressable role="radio" aria-checked={picked} onPress={onPress} style={styles.name}>
      <Animated.Text maxFontSizeMultiplier={1.15} style={[styles.nameWord, tint]}>
        {name}
      </Animated.Text>
      <Animated.View style={[styles.line, line]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  names: {
    position: "absolute",
    right: 20,
    left: 20,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  name: { minWidth: 48, minHeight: 46, justifyContent: "center" },
  nameWord: { ...tight, fontFamily: fonts.strong, fontSize: 17, textAlign: "center" },
  line: { height: 3, marginTop: 5 },
  foot: {
    flexDirection: "row",
    gap: 10,
    paddingTop: 16,
    paddingHorizontal: 20,
    backgroundColor: colors.white,
  },
  bike: {
    width: 64,
    minHeight: 58,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.cool,
    borderRadius: 14,
  },
});
