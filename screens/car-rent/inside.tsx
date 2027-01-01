import { StyleSheet, View } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  useReducedMotion,
} from "react-native-reanimated";
import Svg, { Circle, Path, Rect } from "react-native-svg";

type Props = {
  people: number;
  bags: number;
  bike: boolean;
  /** Pixels for one centimetre, the same as for the car. */
  scale: number;
  color: string;
  ground: string;
};

const TALL = [174, 166, 180, 128, 170, 112, 176];

/** Everything that fits in, standing in a row at the size of the car above it. */
export function Inside({ people, bags, bike, scale, color, ground }: Props) {
  const still = useReducedMotion();
  const move = still
    ? {}
    : { entering: FadeIn.duration(180), exiting: FadeOut.duration(120), layout: LinearTransition };
  return (
    <View aria-hidden style={[styles.row, { height: 182 * scale }]}>
      {TALL.slice(0, people).map((tall) => (
        <Animated.View key={tall} {...move} style={{ marginRight: -6 * scale }}>
          <Person tall={tall} scale={scale} color={color} ground={ground} />
        </Animated.View>
      ))}
      <View style={{ width: 16 * scale }} />
      {Array.from({ length: bags }, (_, index) => index).map((bag) => (
        <Animated.View key={bag} {...move} style={{ marginRight: 5 * scale }}>
          <Svg width={40 * scale} height={72 * scale} viewBox="0 0 40 72">
            <Path d="M13 14V3H27V14" stroke={color} strokeWidth={4} fill="none" />
            <Rect y={13} width={40} height={54} rx={7} fill={color} />
            <Path d="M13 22V58M27 22V58" stroke={ground} strokeWidth={2.5} />
            <Path d="M6 67H13V72H6ZM27 67H34V72H27Z" fill={color} />
          </Svg>
        </Animated.View>
      ))}
      {bike && (
        <Animated.View {...move} style={{ marginLeft: 6 * scale }}>
          <Svg width={172 * scale} height={104 * scale} viewBox="0 0 172 104">
            <Circle cx={35} cy={69} r={32} stroke={color} strokeWidth={5} fill="none" />
            <Circle cx={137} cy={69} r={32} stroke={color} strokeWidth={5} fill="none" />
            <Path
              d="M35 69L60 29H118L82 69ZM60 29L82 69M137 69L115 14H128M53 16H70M62 16L66 42"
              stroke={color}
              strokeWidth={6}
              strokeLinejoin="round"
              strokeLinecap="round"
              fill="none"
            />
          </Svg>
        </Animated.View>
      )}
    </View>
  );
}

type PersonProps = { tall: number; scale: number; color: string; ground: string };
function Person({ tall, scale, color, ground }: PersonProps) {
  const size = tall / 174;
  return (
    <Svg width={46 * size * scale} height={tall * scale} viewBox="0 0 46 174">
      <Circle cx={23} cy={14} r={13} fill={color} />
      <Path
        d="M14 31H32Q44 31 44 44V88Q44 93 39.500 93Q36 93 36 89V170Q36 174 32 174H27Q24 174 24 170V104H22V170Q22 174 19 174H14Q10 174 10 170V89Q10 93 6.500 93Q2 93 2 88V44Q2 31 14 31Z"
        fill={color}
        stroke={ground}
        strokeWidth={2}
      />
    </Svg>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: "row", alignItems: "flex-end" } });
