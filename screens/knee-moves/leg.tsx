import Animated, {
  type SharedValue,
  useAnimatedProps,
  useDerivedValue,
  useSharedValue,
} from "react-native-reanimated";
import Svg, { Circle, Line, Path, Rect } from "react-native-svg";
import type { Move, Pose } from "./data";
import { colors } from "./theme";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const WIDE = 320;
const THIGH = 92;
const SHIN = 88;
const FOOT = 30;
/** How far the straight leg goes up, in degrees. */
const LIFT = 34;

const HIP: Record<Pose, { x: number; y: number }> = {
  lying: { x: 104, y: 190 },
  raise: { x: 104, y: 190 },
  sitting: { x: 108, y: 112 },
  standing: { x: 168, y: 46 },
};

/** The part of the drawing that each pose needs, from top to bottom. */
const SHOWN: Record<Pose, [number, number]> = {
  lying: [70, 226],
  raise: [36, 226],
  sitting: [14, 246],
  standing: [0, 250],
};

/** Which way thigh and shin point, in degrees: 0 is right, 90 is down. */
function aim(move: Move, at: number) {
  "worklet";
  const bend = move.from + (move.to - move.from) * at;
  if (move.pose === "lying") return { thigh: -bend / 2, shin: bend / 2 };
  if (move.pose === "raise") return { thigh: -LIFT * at, shin: -LIFT * at };
  if (move.pose === "sitting") return { thigh: 0, shin: bend };
  return { thigh: 90, shin: 90 + bend };
}

type Props = {
  move: Move;
  /** The scale: how wide the 320 units of the drawing get. */
  wide: number;
  /** The width of the page, so the floor runs to both edges. */
  room: number;
  /** 0 is the start, 1 is the end of the movement. Leave it out for a still picture. */
  at?: SharedValue<number>;
  still?: number;
};

/** One leg with a joint. Thigh, shin and foot are three lines; the knee is the coral dot. */
export function Leg({ move, wide, room, at, still = 1 }: Props) {
  const fixed = useSharedValue(still);
  const hip = HIP[move.pose];
  const [top, bottom] = SHOWN[move.pose];

  const joints = useDerivedValue(() => {
    const turn = Math.PI / 180;
    const { thigh, shin } = aim(move, at ? at.get() : fixed.get());
    const knee = {
      x: hip.x + Math.cos(thigh * turn) * THIGH,
      y: hip.y + Math.sin(thigh * turn) * THIGH,
    };
    const ankle = {
      x: knee.x + Math.cos(shin * turn) * SHIN,
      y: knee.y + Math.sin(shin * turn) * SHIN,
    };
    const toe = {
      x: ankle.x + Math.cos((shin - 90) * turn) * FOOT,
      y: ankle.y + Math.sin((shin - 90) * turn) * FOOT,
    };
    return { knee, ankle, toe };
  });

  const upper = useAnimatedProps(() => {
    const { knee } = joints.get();
    return { d: `M${hip.x} ${hip.y}L${knee.x} ${knee.y}` };
  });
  const lower = useAnimatedProps(() => {
    const { knee, ankle, toe } = joints.get();
    return { d: `M${knee.x} ${knee.y}L${ankle.x} ${ankle.y}L${toe.x} ${toe.y}` };
  });
  const joint = useAnimatedProps(() => {
    const { knee } = joints.get();
    return { cx: knee.x, cy: knee.y };
  });

  const line = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <Svg
      aria-hidden
      width={room}
      height={((bottom - top) * wide) / WIDE}
      viewBox={`0 ${top} ${(room * WIDE) / wide} ${bottom - top}`}
    >
      <Around pose={move.pose} />
      <AnimatedPath {...line} stroke={colors.blue} strokeWidth={34} animatedProps={lower} />
      <AnimatedPath {...line} stroke={colors.blue} strokeWidth={46} animatedProps={upper} />
      <AnimatedCircle r={13} fill={colors.coral} animatedProps={joint} />
    </Svg>
  );
}

/** The back, and what you lie, sit or stand on. */
function Around({ pose }: { pose: Pose }) {
  const hip = HIP[pose];
  const body = { stroke: colors.lilacDeep, strokeWidth: 58, strokeLinecap: "round" } as const;
  const floor = { stroke: colors.blue, strokeWidth: 3, strokeLinecap: "round" } as const;
  if (pose === "sitting")
    return (
      <>
        <Line x1={hip.x} y1={hip.y - 6} x2={hip.x} y2={-40} {...body} />
        <Rect x={62} y={138} width={112} height={14} rx={7} fill={colors.white} />
        <Rect x={76} y={146} width={12} height={92} rx={6} fill={colors.white} />
        <Rect x={146} y={146} width={12} height={92} rx={6} fill={colors.white} />
        <Line x1={-10} y1={240} x2={900} y2={240} {...floor} />
      </>
    );
  if (pose === "standing")
    return (
      <>
        <Line x1={hip.x} y1={hip.y - 6} x2={hip.x} y2={-40} {...body} />
        <Line x1={-10} y1={244} x2={900} y2={244} {...floor} />
      </>
    );
  return (
    <>
      <Line x1={hip.x - 6} y1={hip.y - 6} x2={-40} y2={hip.y - 6} {...body} />
      <Line x1={-10} y1={216} x2={900} y2={216} {...floor} />
    </>
  );
}
