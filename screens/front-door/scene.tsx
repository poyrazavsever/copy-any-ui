import { EyeOff } from "lucide-react-native";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg from "react-native-svg";
import type { Rules, Visit } from "./data";
import { Arms, Courier, Parcel, Street } from "./street";
import { colors } from "./theme";

/** The drawn world: 640 wide, its middle at 195, the porch step at the lower edge. */
export const WORLD = { left: -125, width: 640, height: 460, middle: 195 };

/** How large the world is drawn in a frame, and where its left edge then lies. */
export function fit(width: number, height: number, show = 400) {
  const scale = Math.max(height / show, width / WORLD.width);
  return { scale, left: width / 2 - WORLD.middle * scale };
}

type Props = { width: number; height: number; visit?: Visit; seen?: Rules["seen"] };

/** What the door sees. Without `visit` the porch is empty. */
export function Scene({ width, height, visit = "in", seen }: Props) {
  const { scale, left } = fit(width, height);
  const top = height - WORLD.height * scale;
  const frame = {
    left: left + WORLD.left * scale,
    top,
    width: WORLD.width * scale,
    height: WORLD.height * scale,
  };
  const blind = (from: number) => Math.max(0, left + from * scale);

  return (
    <View aria-hidden style={{ width, height, overflow: "hidden" }}>
      <Svg
        style={[styles.part, frame]}
        width={frame.width}
        height={frame.height}
        viewBox={`${WORLD.left} 0 ${WORLD.width} ${WORLD.height}`}
      >
        <Street />
      </Svg>
      {visit !== "in" && <Caller visit={visit} scale={scale} left={left} top={top} />}
      {seen && (
        <>
          <Blind style={{ left: 0, width: blind(seen.left) }} room={blind(seen.left)} />
          <Blind style={{ left: blind(seen.right), right: 0 }} room={width - blind(seen.right)} />
        </>
      )}
    </View>
  );
}

function Blind({ room, style }: { room: number; style: object }) {
  if (room <= 0) return null;
  return (
    <View style={[styles.blind, style]}>
      {room > 40 && <EyeOff size={22} strokeWidth={2} color={colors.muted} />}
    </View>
  );
}

type CallerProps = { visit: Visit; scale: number; left: number; top: number };

/** Courier and parcel. Asked to, the courier puts it on the mat and walks off down the path. */
function Caller({ visit, scale, left, top }: CallerProps) {
  const still = useReducedMotion();
  const goes = visit === "down" || visit === "next";
  // Opened after it happened, the courier is gone already.
  const walk = useSharedValue(goes ? 1 : 0);
  const down = visit === "down";

  useEffect(() => {
    if (!goes) return;
    const duration = down ? 3000 : 2400;
    walk.set(still ? 1 : withTiming(1, { duration, easing: Easing.linear }));
  }, [goes, down, still, walk]);

  // Putting it down takes the first 38 hundredths, leaving the rest.
  const turn = down ? 0.42 : 0.12;
  const person = useAnimatedStyle(() => {
    const at = walk.get();
    const bend = down ? interpolate(at, [0.04, 0.2, 0.32, 0.42], [0, 1, 1, 0], "clamp") : 0;
    const away = interpolate(at, [turn, 1], [0, 1], "clamp");
    const step = away > 0 && away < 1 ? Math.abs(Math.sin(away * 22)) * 5 * (1 - away * 0.6) : 0;
    return {
      opacity: interpolate(away, [0.86, 1], [1, 0], "clamp"),
      transform: [
        { translateX: (down ? away * 10 : -away * 130) * scale },
        { translateY: (bend * 34 - away * 166 - step) * scale },
        { scaleY: 1 - bend * 0.1 },
        { scale: 1 - away * 0.66 },
      ],
    };
  });
  const box = useAnimatedStyle(() => {
    const drop = down ? interpolate(walk.get(), [0.04, 0.2], [0, 1], "clamp") : 0;
    return {
      transform: [
        { translateY: Easing.inOut(Easing.quad)(drop) * 153 * scale },
        { scale: 1 + drop * 0.12 },
      ],
    };
  });
  const holds = useAnimatedStyle(() => ({ opacity: down && walk.get() > 0.22 ? 0 : 1 }));
  const hangs = useAnimatedStyle(() => ({ opacity: down && walk.get() > 0.22 ? 1 : 0 }));

  const body = { width: 130 * scale, height: 280 * scale };
  const parcel = (
    <Animated.View
      style={[
        styles.part,
        { left: left + 156 * scale, top: top + 231 * scale, transformOrigin: "bottom" },
        box,
      ]}
    >
      <Svg width={78 * scale} height={56 * scale} viewBox="0 0 78 56">
        <Parcel />
      </Svg>
    </Animated.View>
  );
  const drawn = (what: "holding" | "free" | "arms") => (
    <Svg {...body} viewBox="0 0 130 280">
      {what === "arms" ? <Arms /> : <Courier holding={what === "holding"} />}
    </Svg>
  );

  return (
    <>
      <Animated.View
        style={[
          styles.part,
          body,
          { left: left + 130 * scale, top: top + 140 * scale, transformOrigin: "bottom" },
          person,
        ]}
      >
        <Animated.View style={[styles.part, hangs]}>{drawn("free")}</Animated.View>
        <Animated.View style={[styles.part, holds]}>{drawn("holding")}</Animated.View>
        {!down && (
          <>
            <View style={[styles.part, { left: 26 * scale, top: 91 * scale }]}>
              <Svg width={78 * scale} height={56 * scale} viewBox="0 0 78 56">
                <Parcel />
              </Svg>
            </View>
            {drawn("arms")}
          </>
        )}
      </Animated.View>
      {down && parcel}
    </>
  );
}

const styles = StyleSheet.create({
  part: { position: "absolute" },
  blind: {
    position: "absolute",
    top: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.raised,
  },
});
