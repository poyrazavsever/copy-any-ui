import * as Haptics from "expo-haptics";
import { Platform, StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { clock, DRIFT, HOURS, UP } from "./data";
import { Hand } from "./hand";
import { colors, fonts, tight } from "./theme";
import { angleOf, clamp, turned, wedge } from "./turn";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const NUMBERS = Array.from({ length: 12 }, (_, i) => i + 1);
const QUICK = { stiffness: 500, damping: 38 };
/** A little softer, so the evening hand comes after the morning hand. */
const AFTER = { stiffness: 210, damping: 19 };
/** Within 25 minutes of a hand the finger holds it; further away the hand comes to the finger. */
const NEAR = 25;

export type Plan = { up: number; hours: number };
type Props = { size: number; plan: Plan; onPlan: (plan: Plan) => void };

/** A clock with an evening hand, which moves by whole hours of sleep, and a morning hand. */
export function Dial({ size, plan, onPlan }: Props) {
  const still = useReducedMotion();
  const centre = size / 2;
  const reach = centre - 42;
  const up = useSharedValue(plan.up);
  const bed = useSharedValue(plan.up - plan.hours * 60 - DRIFT);
  /** What the words say: the hands on their way to these. */
  const said = useSharedValue(plan);
  const grip = useSharedValue<"up" | "bed" | null>(null);
  const from = useSharedValue(0);
  const last = useSharedValue(0);
  const moved = useSharedValue(0);
  const jumps = useSharedValue(false);

  const tell = (next: Plan) => {
    onPlan(next);
    if (Platform.OS !== "web") Haptics.selectionAsync();
  };

  const say = (next: Plan) => {
    "worklet";
    const now = said.get();
    if (next.up === now.up && next.hours === now.hours) return;
    said.set(next);
    scheduleOnRN(tell, next);
  };

  /** Brings both hands to a plan; the evening hand swings in after. */
  const rest = (next: Plan) => {
    "worklet";
    const lie = next.up - next.hours * 60 - DRIFT;
    up.set(still ? next.up : withSpring(next.up, QUICK));
    bed.set(still ? lie : withSpring(lie, AFTER));
  };

  const follow = () => {
    "worklet";
    const at = from.get() + moved.get();
    const now = said.get();
    if (grip.get() === "up") {
      const wake = clamp(at, UP.first, UP.last);
      const lie = wake - now.hours * 60 - DRIFT;
      up.set(jumps.get() && !still ? withSpring(wake, QUICK) : wake);
      bed.set(still ? lie : withSpring(lie, AFTER));
      say({ up: Math.round(wake / UP.step) * UP.step, hours: now.hours });
    } else {
      const hours = clamp(Math.round((now.up - DRIFT - at) / 60), HOURS.least, HOURS.most);
      if (hours === now.hours) return;
      say({ up: now.up, hours });
      rest({ up: now.up, hours });
    }
  };

  const pan = usePanGesture({
    minDistance: 0,
    onBegin: (event) => {
      "worklet";
      const angle = Math.atan2(event.x - centre, centre - event.y);
      const toUp = turned(angleOf(up.get()), angle);
      const toBed = turned(angleOf(bed.get()), angle);
      const taken = Math.abs(toUp) < Math.abs(toBed) ? "up" : "bed";
      const gap = taken === "up" ? toUp : toBed;
      grip.set(taken);
      from.set(taken === "up" ? up.get() : bed.get());
      last.set(angle);
      jumps.set(Math.abs(gap) > NEAR);
      moved.set(jumps.get() ? gap : 0);
      if (jumps.get()) follow();
    },
    onUpdate: (event) => {
      "worklet";
      const angle = Math.atan2(event.x - centre, centre - event.y);
      const by = turned(last.get(), angle);
      if (by === 0) return;
      // Adding up small turns lets the finger pass twelve without a jump.
      moved.set(moved.get() + by);
      last.set(angle);
      follow();
    },
    onFinalize: () => {
      "worklet";
      grip.set(null);
      rest(said.get());
    },
  });

  const change = (next: Plan) => {
    said.set(next);
    rest(next);
    tell(next);
  };
  const night = useAnimatedProps(() => ({ d: wedge(centre, reach - 9, bed.get(), up.get()) }));

  return (
    <GestureDetector gesture={pan}>
      <View style={{ width: size, height: size }}>
        <Svg aria-hidden width={size} height={size} style={StyleSheet.absoluteFill}>
          <Circle cx={centre} cy={centre} r={centre} fill={colors.face} />
          <AnimatedPath
            animatedProps={night}
            fill={colors.sleep}
            stroke={colors.sleep}
            strokeWidth={18}
            strokeLinejoin="round"
          />
        </Svg>
        {NUMBERS.map((hour) => (
          <Text
            key={hour}
            aria-hidden
            allowFontScaling={false}
            style={[
              styles.number,
              {
                left: centre + Math.sin(angleOf(hour * 60)) * (centre - 21) - 16,
                top: centre - Math.cos(angleOf(hour * 60)) * (centre - 21) - 12,
              },
            ]}
          >
            {hour}
          </Text>
        ))}
        <Hand
          at={bed}
          reach={reach}
          centre={centre}
          color={colors.moon}
          label="Hours of sleep"
          range={[HOURS.least, plan.hours, HOURS.most]}
          says={`${plan.hours} hours, lie down at ${clock(plan.up - plan.hours * 60 - DRIFT)}`}
          onStep={(by) =>
            change({ ...plan, hours: clamp(plan.hours + by, HOURS.least, HOURS.most) })
          }
        />
        <Hand
          at={up}
          reach={reach}
          centre={centre}
          color={colors.pale}
          label="Get up"
          range={[UP.first, plan.up, UP.last]}
          says={clock(plan.up)}
          onStep={(by) => change({ ...plan, up: clamp(plan.up + by * UP.step, UP.first, UP.last) })}
        />
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  number: {
    ...tight,
    position: "absolute",
    width: 32,
    textAlign: "center",
    fontFamily: fonts.bold,
    fontSize: 17,
    lineHeight: 24,
    color: colors.paleSoft,
  },
});
