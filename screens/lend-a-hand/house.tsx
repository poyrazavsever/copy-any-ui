import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path, Rect } from "react-native-svg";
import type { HouseLook, Kind } from "./data";
import { colors, fonts, tight } from "./theme";
import { Thing } from "./things";

const ROOFS = {
  round: "M0 51V50A50 50 0 0 1 100 50V51Z",
  gable: "M0 51V46L50 4L100 46V51Z",
  flat: "M0 51V30H100V51Z",
  bell: "M0 51V45H13C20 45 23 40 23 32V29A27 23 0 0 1 77 29V32C77 40 80 45 87 45H100V51Z",
};
/** The window, for a house 100 wide. Its shutters are half as wide, so they fit beside it. */
const WINDOW = { y: 62, width: 44, height: 60 };
const ARCH = "M0 60V22A22 22 0 0 1 44 22V60Z";
const LEFT = "M0 60V22A22 22 0 0 1 22 0V60Z";
const RIGHT = "M22 60V22A22 22 0 0 0 0 0V60Z";

type Props = {
  look: HouseLook;
  width: number;
  /** A light and open shutters: somebody here needs a hand. */
  lit: boolean;
  /** What is needed; it comes up in the window while this house is picked. */
  kind?: Kind;
  shows: boolean;
  /** Just lit: you see its shutters open when the street comes in. */
  fresh?: boolean;
};

export function House({ look, width, lit, kind, shows, fresh }: Props) {
  const still = useReducedMotion();
  const open = useSharedValue(lit && !fresh ? 1 : 0);
  const up = useSharedValue(shows && !fresh ? 1 : 0);

  useEffect(() => {
    const to = Number(lit);
    open.set(still ? to : withTiming(to, { duration: 560, easing: Easing.inOut(Easing.cubic) }));
  }, [lit, still, open]);
  useEffect(() => {
    const to = Number(shows);
    up.set(still ? to : withSpring(to, { mass: 1, damping: 15, stiffness: 170 }));
  }, [shows, still, up]);

  const unit = width / 100;
  const half = Math.round((WINDOW.width / 2) * unit);
  const box = {
    left: width / 2 - half,
    top: WINDOW.y * unit,
    width: half * 2,
    height: WINDOW.height * unit,
  };
  // From 1 to -1 a shutter turns around its hinge and lands on the wall beside the window.
  const swing = useAnimatedStyle(() => ({ transform: [{ scaleX: 1 - 2 * open.get() }] }));
  // The light goes out just before the shutters meet.
  const light = useAnimatedStyle(() => ({ opacity: Math.min(1, open.get() * 6) }));
  const rise = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - up.get()) * 46 * unit }],
  }));

  const { high, roof, wall, top, shutter, door, number } = look;
  return (
    <View aria-hidden style={{ width, height: high * unit }}>
      <Svg width={width} height={high * unit} viewBox={`0 0 100 ${high}`}>
        <Path d={ROOFS[roof]} fill={top} />
        <Rect y={50} width={100} height={high - 50} fill={wall} />
        <Path d={`M33 ${high}V${high - 50}A17 17 0 0 1 67 ${high - 50}V${high}Z`} fill={door} />
      </Svg>
      <View style={[styles.window, box]}>
        <Animated.View style={[styles.pane, light]}>
          <Svg width={box.width} height={box.height} viewBox="0 0 44 60" preserveAspectRatio="none">
            <Path d={ARCH} fill={colors.sun} />
          </Svg>
        </Animated.View>
        {/* The thing waits below the sill, out of sight. */}
        <Animated.View style={rise}>{kind && <Thing kind={kind} size={38 * unit} />}</Animated.View>
      </View>
      <Animated.View style={[styles.shutter, { ...box, width: half }, styles.hingeLeft, swing]}>
        <Shutter shape={LEFT} color={shutter} box={box} />
      </Animated.View>
      <Animated.View
        style={[styles.shutter, { ...box, width: half, left: width / 2 }, styles.hingeRight, swing]}
      >
        <Shutter shape={RIGHT} color={shutter} box={box} />
      </Animated.View>
      <Text
        allowFontScaling={false}
        style={[styles.number, { bottom: 24 * unit, fontSize: 13 * unit }]}
      >
        {number}
      </Text>
    </View>
  );
}

type Box = { left: number; top: number; width: number; height: number };

function Shutter({ shape, color, box }: { shape: string; color: string; box: Box }) {
  return (
    <Svg width={box.width / 2} height={box.height} viewBox="0 0 22 60" preserveAspectRatio="none">
      <Path d={shape} fill={color} />
      <Path
        d="M6 28H16M6 36H16M6 44H16M6 52H16"
        stroke={colors.ink}
        strokeOpacity={0.22}
        strokeWidth={2}
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  window: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  pane: { position: "absolute", left: 0, top: 0 },
  shutter: { position: "absolute" },
  hingeLeft: { transformOrigin: "left center" },
  hingeRight: { transformOrigin: "right center" },
  number: {
    ...tight,
    position: "absolute",
    left: 0,
    right: 0,
    textAlign: "center",
    fontFamily: fonts.head,
    color: colors.white,
  },
});
