import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
} from "react-native-reanimated";
import { euros, type House } from "./data";
import { Button } from "./parts";
import { colors, EDGE, fonts, tight } from "./theme";

type Props = {
  house: House;
  stop: number;
  at: SharedValue<number>;
  height: number;
  bottom: number;
  onOpen: () => void;
};

/**
 * One full screen of the pager. The house you leave sinks away slower than your finger,
 * the next one settles from slightly too large, and the words fade between them.
 */
export function Evening({ house, stop, at, height, bottom, onOpen }: Props) {
  const { width } = useWindowDimensions();
  const still = useReducedMotion();
  const name = Math.min(width * 0.13, height * 0.075, 56);

  const photo = useAnimatedStyle(() => {
    const away = still ? 0 : at.get() - stop;
    return {
      transform: [
        { translateY: Math.max(away, 0) * height * 0.4 },
        { scale: 1 + Math.min(Math.max(-away, 0), 1) * 0.22 },
      ],
    };
  });
  const words = useAnimatedStyle(() => ({
    opacity: still ? 1 : 1 - Math.min(Math.abs(at.get() - stop) * 1.7, 1),
  }));

  return (
    <View style={{ height, overflow: "hidden" }}>
      <View style={styles.window}>
        <Animated.View style={[StyleSheet.absoluteFill, photo]}>
          <Image
            alt={`${house.name} in the evening`}
            source={house.photo}
            contentPosition={{ left: `${house.focus * 100}%`, top: "60%" }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
        <LinearGradient colors={[colors.clear, colors.night]} style={styles.fade} />
      </View>
      <Animated.View style={[styles.words, { paddingBottom: bottom }, words]}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.15}
          style={[styles.name, { fontSize: name, lineHeight: name * 1.08 }]}
        >
          {house.name}
        </Text>
        <View style={styles.row}>
          <Text maxFontSizeMultiplier={1.25} style={[styles.fact, { color: colors.muted }]}>
            {house.place}
          </Text>
          <Text maxFontSizeMultiplier={1.25} style={styles.fact}>
            {euros(house.price)}
          </Text>
        </View>
        <Button label="See the house" onPress={onOpen} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  window: { flex: 1, overflow: "hidden" },
  fade: { position: "absolute", right: 0, bottom: -1, left: 0, height: "34%" },
  words: { paddingHorizontal: EDGE, backgroundColor: colors.night },
  name: { ...tight, fontFamily: fonts.bold, letterSpacing: -1.4, color: colors.words },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    paddingTop: 8,
    paddingBottom: 22,
  },
  fact: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 24, color: colors.words },
});
