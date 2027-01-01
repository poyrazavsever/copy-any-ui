import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { G, Path } from "react-native-svg";
import { ROUTE, ROUTE_SECONDS } from "./data";
import { colors } from "./theme";

const Line = Animated.createAnimatedComponent(Path);

/** The map is drawn on a square of this size. */
const SIDE = 400;
/** How far along the route each corner lies. */
const AT = ROUTE.reduce<number[]>((all, [x, y], index) => {
  const [px, py] = ROUTE[index - 1] ?? [x, y];
  all.push((all[index - 1] ?? 0) + Math.hypot(x - px, y - py));
  return all;
}, []);
const LONG = AT[AT.length - 1] ?? 1;
const WAY = `M${ROUTE.map(([x, y]) => `${x} ${y}`).join("L")}`;

/** Streets the route runs along, and a few it does not. */
const STREETS =
  "M96 -60V460M176 -60V460M-8 270L176 210L250 186L408 134M-8 154L250 96L408 44M250 96L304 140L294 250L229 274L-8 352M294 250L408 290M229 274V460M304 140L408 190";

type Props = { width: number; height: number; seconds: number; running: boolean };

/** A plain map of the neighbourhood. Your line grows along the streets as you walk. */
export function WalkMap({ width, height, seconds, running }: Props) {
  const still = useReducedMotion();
  const goal = Math.min(seconds / ROUTE_SECONDS, 1) * LONG;
  const at = useSharedValue(still ? goal : 0);
  const opened = useSharedValue(false);

  useEffect(() => {
    // On opening the line draws itself up to where you are, then it goes on second by second.
    const first = !opened.get();
    opened.set(true);
    at.set(
      still
        ? goal
        : withTiming(goal, {
            duration: first ? 900 : 1000,
            easing: first ? Easing.out(Easing.cubic) : Easing.linear,
          }),
    );
  }, [goal, still, at, opened]);

  const line = useAnimatedProps(() => ({ strokeDashoffset: LONG - at.get() }));
  // The square always covers the whole window; the route stays inside its middle.
  const side = Math.max(width, height) * 1.02;
  const scale = side / SIDE;
  const head = useAnimatedStyle(() => {
    const far = Math.min(Math.max(at.get(), 0), LONG);
    let to = 1;
    while (to < AT.length - 1 && AT[to] < far) to += 1;
    const part = (far - AT[to - 1]) / (AT[to] - AT[to - 1]);
    const x = ROUTE[to - 1][0] + (ROUTE[to][0] - ROUTE[to - 1][0]) * part;
    const y = ROUTE[to - 1][1] + (ROUTE[to][1] - ROUTE[to - 1][1]) * part;
    return { transform: [{ translateX: x * scale }, { translateY: y * scale }] };
  });

  return (
    <View aria-hidden style={[styles.window, { width, height }]}>
      <View
        style={{ width: side, height: side, left: (width - side) / 2, top: (height - side) / 2 }}
      >
        <Svg width={side} height={side} viewBox={`0 0 ${SIDE} ${SIDE}`}>
          <Path d="M182 -10L243 -10V90L182 104Z" fill={colors.park} />
          <Path
            d="M182 216L250 194L294 179L287 244L229 264L182 280ZM182 298L222 284V410H182Z"
            fill={colors.park}
          />
          <Path
            d="M211 224C221 212 240 208 251 212C264 216 267 230 258 238C245 248 227 246 218 242C210 238 206 230 211 224Z"
            fill={colors.pond}
          />
          <G fill="none" strokeLinecap="round" strokeLinejoin="round">
            <Path d={STREETS} stroke={colors.path} strokeWidth={13} />
            <Line
              d={WAY}
              stroke={colors.tangerine}
              strokeWidth={8}
              strokeDasharray={[LONG, LONG]}
              animatedProps={line}
            />
          </G>
        </Svg>
        <Animated.View style={[styles.head, !running && styles.resting, head]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  window: { overflow: "hidden", backgroundColor: colors.land },
  head: {
    position: "absolute",
    top: -14,
    left: -14,
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 5,
    borderColor: colors.path,
    backgroundColor: colors.tangerine,
    boxShadow: "0 2px 6px rgba(24,58,43,0.35)",
  },
  resting: { backgroundColor: colors.ink },
});
