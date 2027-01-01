import { StyleSheet, View } from "react-native";
import Animated, {
  interpolate,
  interpolateColor,
  type SharedValue,
  useAnimatedStyle,
} from "react-native-reanimated";
import Svg, { Circle, Line, Path, Polygon, Rect } from "react-native-svg";
import { LIGHTS } from "./data";
import { colors } from "./theme";

type Props = {
  width: number;
  height: number;
  /** Height at the top that belongs to the words. */
  words: number;
  /** 0 is morning, 1 noon, 2 the lamp. Everything in between is a real moment too. */
  light: SharedValue<number>;
  cushion: string;
};

const STOPS = [0, 1, 2];
// Each light fades out to noon in its own colour; a straight mix of the two would turn grey.
const VEIL_STOPS = [0, 1, 1.001, 2];
const VEILS = [LIGHTS[0], LIGHTS[0], LIGHTS[2], LIGHTS[2]].map((one, index) => {
  const { color, strength } = one?.veil ?? { color: "#000000", strength: 0 };
  const part = (from: number) => Number.parseInt(color.slice(from, from + 2), 16);
  const seen = index === 0 || index === 3 ? strength : 0;
  return `rgba(${part(1)},${part(3)},${part(5)},${seen})`;
});

/** The furniture, drawn once and lit by `light`. The wall behind it is not drawn here. */
export function Picture({ width, height, words, light, cushion }: Props) {
  // The scene is drawn 390 wide with the floor at 400, and stands on the lower edge.
  // Nothing in it is higher than 40, so that much can lie under the words.
  const scale = Math.min(width / 390, (height - words) / 364);
  const box = { width: 390 * scale, height: 400 * scale };
  const left = (width - box.width) / 2;
  const at = { left, bottom: 0, ...box };

  const sky = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(light.get(), STOPS, ["#FFD9B5", "#CFE8F5", "#1E2A44"]),
  }));
  const sun = useAnimatedStyle(() => ({
    opacity: interpolate(light.get(), [1, 1.5], [1, 0], "clamp"),
    transform: [{ translateY: interpolate(light.get(), STOPS, [88, 14, 150]) * scale }],
  }));
  const patch = useAnimatedStyle(() => ({
    opacity: interpolate(light.get(), [0, 1, 1.5], [0.42, 0.26, 0], "clamp"),
    transform: [
      { translateX: interpolate(light.get(), STOPS, [44, -16, -60]) * scale },
      { translateY: interpolate(light.get(), STOPS, [-16, 34, 60]) * scale },
    ],
  }));
  const veil = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(light.get(), VEIL_STOPS, VEILS),
  }));
  const lit = useAnimatedStyle(() => ({
    opacity: interpolate(light.get(), [1.45, 2], [0, 1], "clamp"),
  }));
  const pane = { left: 34 * scale, top: 44 * scale, width: 112 * scale, height: 168 * scale };

  return (
    <View aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={[styles.part, at]}>
        <Animated.View style={[styles.part, box, patch]}>
          <Svg width={box.width} height={box.height} viewBox="0 0 390 400">
            <Polygon points="176,40 262,86 262,262 176,216" fill="#FFF6DF" />
          </Svg>
        </Animated.View>
        <Animated.View style={[styles.part, styles.cut, pane, sky]}>
          <Animated.View style={sun}>
            <Svg width={pane.width} height={60 * scale} viewBox="0 0 112 60">
              <Circle cx={74} cy={28} r={19} fill="#FFF3C9" />
            </Svg>
          </Animated.View>
        </Animated.View>
        <View style={[styles.skirting, { left: -left, width, height: 16 * scale }]} />
        <Svg style={styles.part} width={box.width} height={box.height} viewBox="0 0 390 400">
          <Furniture cushion={cushion} />
        </Svg>
      </View>
      <Animated.View style={[StyleSheet.absoluteFill, veil]} />
      <Animated.View style={[styles.part, at, lit]}>
        <Svg width={box.width} height={box.height} viewBox="0 0 390 400">
          <Polygon points="296,86 352,86 420,-70 228,-70" fill="#FFD48A" opacity={0.3} />
          <Polygon points="288,140 360,140 424,388 224,388" fill="#FFD48A" opacity={0.3} />
          <Polygon points="300,86 348,86 360,140 288,140" fill="#FFE3AE" />
        </Svg>
      </Animated.View>
    </View>
  );
}

function Furniture({ cushion }: { cushion: string }) {
  return (
    <>
      <Rect x={34} y={44} width={112} height={168} fill="none" stroke="#FBFAF7" strokeWidth={9} />
      <Line x1={90} y1={44} x2={90} y2={212} stroke="#FBFAF7" strokeWidth={5} />
      <Line x1={34} y1={112} x2={146} y2={112} stroke="#FBFAF7" strokeWidth={5} />
      <Rect x={24} y={210} width={132} height={10} fill="#FBFAF7" />
      <Line x1={324} y1={130} x2={324} y2={396} stroke="#2B2623" strokeWidth={4} />
      <Rect x={296} y={393} width={56} height={7} rx={3} fill="#2B2623" />
      <Polygon points="300,86 348,86 360,140 288,140" fill="#FBF3E2" />
      <Path d="M58 376 L52 400 M262 376 L268 400" stroke="#2B2623" strokeWidth={6} />
      <Rect x={48} y={258} width={224} height={104} rx={20} fill={colors.sofaShade} />
      <Rect x={58} y={318} width={102} height={34} rx={10} fill={colors.sofa} />
      <Rect x={160} y={318} width={102} height={34} rx={10} fill={colors.sofa} />
      <Path
        d="M196 268 h46 a8 8 0 0 1 8 8 v42 h-62 v-42 a8 8 0 0 1 8 -8 z"
        fill={cushion}
        transform="rotate(-7 219 318)"
      />
      <Rect x={28} y={298} width={34} height={82} rx={14} fill={colors.sofa} />
      <Rect x={258} y={298} width={34} height={82} rx={14} fill={colors.sofa} />
      <Rect x={44} y={341} width={232} height={39} rx={4} fill={colors.sofa} />
      <Line x1={160} y1={328} x2={160} y2={380} stroke={colors.sofaShade} strokeWidth={2} />
    </>
  );
}

const styles = StyleSheet.create({
  part: { position: "absolute" },
  skirting: { position: "absolute", bottom: 0, backgroundColor: "#FBFAF7" },
  cut: { overflow: "hidden" },
});
