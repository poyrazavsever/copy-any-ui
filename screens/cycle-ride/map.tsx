import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  Easing,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { ROUTES, type Route, type RouteId } from "./data";
import { colors } from "./theme";

const MovingPath = Animated.createAnimatedComponent(Path);
const [WIDE, HIGH] = [400, 380];
/** Longer than any round on the drawing. */
const DASH = 1000;

/** A soft closed line through the points of a round. */
function round(points: Route["way"]) {
  const at = (i: number) => points[(i + points.length) % points.length] ?? [0, 0];
  const first = at(0);
  return points.reduce((d, _, i) => {
    const [[ax, ay], [bx, by], [cx, cy], [ex, ey]] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    return `${d}C${bx + (cx - ax) / 6} ${by + (cy - ay) / 6} ${cx - (ex - bx) / 6} ${cy - (ey - by) / 6} ${cx} ${cy}`;
  }, `M${first[0]} ${first[1]}`);
}
const WAYS = ROUTES.map(({ id, way }) => ({ id, d: round(way) }));

/** Roads that only cross your rounds, and the lake the short one goes round. */
const ROADS =
  "M-10 96L115 138L191 181L246 160L352 140L410 120M164 147L150 -10M58 312L-10 330M97 340L90 390M309 279L366 330L410 346M232 104L191 181M196 262L240 297L226 350L232 390M366 82L410 60";
const LAKE =
  "M226 272C228 256 246 248 262 240C282 232 300 244 298 262C296 282 274 290 254 286C240 284 226 284 226 272Z";

export function RouteMap({ id, width }: { id: RouteId; width: number }) {
  const still = useReducedMotion();
  const drawn = useSharedValue(1);
  const d = WAYS.find((one) => one.id === id)?.d ?? "";

  useEffect(() => {
    if (still) return;
    drawn.set(0);
    drawn.set(withTiming(1, { duration: id ? 1100 : 0, easing: Easing.inOut(Easing.cubic) }));
  }, [id, still, drawn]);
  const draw = useAnimatedProps(() => ({ strokeDashoffset: (1 - drawn.get()) * DASH }));

  return (
    <View aria-hidden>
      <Svg width={width} height={(width * HIGH) / WIDE} viewBox={`0 0 ${WIDE} ${HIGH}`}>
        <Path d={LAKE} fill={colors.lake} />
        <Path d={ROADS} stroke={colors.raised} strokeWidth={4} fill="none" />
        {WAYS.map((one) => (
          <Path key={one.id} d={one.d} stroke={colors.line} strokeWidth={5} fill="none" />
        ))}
        <MovingPath
          d={d}
          animatedProps={draw}
          stroke={colors.pink}
          strokeWidth={10}
          strokeDasharray={[DASH, DASH]}
          strokeLinejoin="round"
          fill="none"
        />
        <Circle
          cx={196}
          cy={262}
          r={12}
          fill={colors.road}
          stroke={colors.asphalt}
          strokeWidth={5}
        />
      </Svg>
    </View>
  );
}
