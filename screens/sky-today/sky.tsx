import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import { SKIES } from "./theme";

/** The skies of the day lie on top of each other; each one fades in as its hour comes. */
export function Sky({ hour }: { hour: SharedValue<number> }) {
  return SKIES.map((sky, index) => (
    <Layer key={sky.at} hour={hour} index={index} from={sky.from} to={sky.to} />
  ));
}

type LayerProps = { hour: SharedValue<number>; index: number; from: string; to: string };

function Layer({ hour, index, from, to }: LayerProps) {
  const end = SKIES[index]?.at ?? 0;
  const start = SKIES[index - 1]?.at ?? end - 1;
  const fade = useAnimatedStyle(() => ({
    opacity: index === 0 ? 1 : Math.min(1, Math.max(0, (hour.get() - start) / (end - start))),
  }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, fade]}>
      <LinearGradient colors={[from, to]} style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}
