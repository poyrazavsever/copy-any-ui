import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
} from "react-native-reanimated";
import { CarSide } from "./car";
import { type Car, plural } from "./data";
import { Inside } from "./inside";
import { fonts, tight } from "./theme";

type Props = { car: Car; index: number; at: SharedValue<number>; bike: boolean; top: number };

/** All cars are drawn to one scale: the longest, 4.9 m, goes from side to side. */
const LONGEST = 490;

export function Slide({ car, index, at, bike, top }: Props) {
  const still = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const scale = Math.min((width - 40) / LONGEST, (height * 0.43) / (190 + 182));
  const load = bike && car.bike ? car.bike : car.load;
  const noRoom = bike && !car.bike;
  const title = Math.min(width * 0.25, height * 0.115, 104);

  // Cars drive a little faster than the page, and their wheels really roll.
  const rolled = useDerivedValue(() => (still ? 0 : (at.get() - index) * width * 1.5));
  const drive = useAnimatedStyle(() => ({
    transform: [{ translateX: still ? 0 : (index - at.get()) * width * 0.5 }],
  }));

  return (
    <View style={[styles.slide, { width, paddingTop: top, backgroundColor: car.ground }]}>
      <View>
        <View role="heading" style={styles.head}>
          <Text
            maxFontSizeMultiplier={1.05}
            style={[styles.price, { fontSize: title, lineHeight: title * 1.1, color: car.word }]}
          >
            €{car.price}
          </Text>
          <Text maxFontSizeMultiplier={1.05} style={[styles.day, { color: car.word }]}>
            a day
          </Text>
        </View>
        <Text maxFontSizeMultiplier={1.15} style={[styles.facts, { color: car.word }]}>
          {car.facts}
        </Text>
      </View>
      <View style={styles.stage}>
        <Animated.View role="img" aria-label={`${car.name} car`} style={[styles.car, drive]}>
          <CarSide
            kind={car.id}
            scale={scale}
            paint={car.paint}
            glass={car.glass}
            rolled={rolled}
          />
        </Animated.View>
        <View aria-hidden style={[styles.road, { backgroundColor: car.word }]} />
        <Inside
          {...load}
          bike={bike && !noRoom}
          scale={scale}
          color={car.word}
          ground={car.ground}
        />
        <Text
          aria-live="polite"
          maxFontSizeMultiplier={1.15}
          style={[styles.fits, { color: car.word }]}
        >
          {noRoom
            ? "A bike does not fit in"
            : `${load.people} people, ${plural(load.bags, "bag")}${bike ? ", a bike" : ""}`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  slide: { flex: 1, overflow: "hidden", paddingHorizontal: 20 },
  price: { ...tight, fontFamily: fonts.strong, letterSpacing: -4 },
  head: { flexDirection: "row", alignItems: "baseline", gap: 10 },
  day: { ...tight, fontFamily: fonts.strong, fontSize: 20 },
  facts: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22 },
  stage: { flex: 1, justifyContent: "flex-end", paddingBottom: 14 },
  car: { alignItems: "flex-start" },
  road: { height: 3, marginBottom: 18, marginHorizontal: -20 },
  fits: { ...tight, marginTop: 10, fontFamily: fonts.strong, fontSize: 19, lineHeight: 25 },
});
