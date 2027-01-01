import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";
import { PITCHES, type Pitch, type Want } from "./data";
import { LAKE, MAP, METRE, SHADOW, SHORE, suits, TAPS, TRACKS, TREES } from "./plan";
import { colors, fonts, tight } from "./theme";

const MovingPath = Animated.createAnimatedComponent(Path);
const SLOW = { duration: 520, easing: Easing.out(Easing.cubic) };

type Props = { width: number; wants: Want[]; picked: number; onPick: (number: number) => void };

/** The site from above. Everything that can be switched on lies in this one drawing. */
export function SiteMap({ width, wants, picked, onPick }: Props) {
  const scale = width / MAP.wide;
  return (
    <View style={{ width, height: MAP.high * scale }}>
      <Svg
        width={width}
        height={MAP.high * scale}
        viewBox={`0 ${-MAP.top} ${MAP.wide} ${MAP.high}`}
      >
        <Path
          d={TRACKS}
          stroke={colors.track}
          strokeWidth={15}
          strokeLinejoin="round"
          fill="none"
        />
        <Path d={LAKE} fill={colors.lake} />
        <Shore on={wants.includes("lake")} />
        {/* The jetty and the hut. */}
        <Path d="M283 322V372" stroke={colors.track} strokeWidth={8} />
        <Rect x={10} y={22} width={58} height={56} rx={3} fill={colors.pine} />
        {TREES.map(([x, y, r]) => (
          <Shade key={x} x={x} y={y} r={r} on={wants.includes("shade")} />
        ))}
        <G>
          {TREES.map(([x, y, r]) => (
            <Circle key={x} cx={x} cy={y} r={r} fill={colors.tree} />
          ))}
        </G>
      </Svg>
      <Text
        maxFontSizeMultiplier={1}
        style={[
          styles.hut,
          { left: 10 * scale, top: (52 + MAP.top) * scale - 11, width: 58 * scale },
        ]}
      >
        Hut
      </Text>
      <View role="radiogroup" aria-label="Pitches" style={StyleSheet.absoluteFill}>
        {PITCHES.map((pitch) => (
          <Plot
            key={pitch.number}
            pitch={pitch}
            scale={scale}
            fits={suits(pitch, wants)}
            picked={pitch.number === picked}
            onPick={() => onPick(pitch.number)}
          />
        ))}
      </View>
      <Taps scale={scale} on={wants.includes("tap")} />
    </View>
  );
}

/** One number that runs to 1 when something is switched on, and back. */
function useOn(on: boolean) {
  const still = useReducedMotion();
  const at = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    at.set(still ? Number(on) : withTiming(Number(on), SLOW));
  }, [on, still, at]);
  return at;
}

function Shade({ x, y, r, on }: { x: number; y: number; r: number; on: boolean }) {
  const at = useOn(on);
  const grow = useAnimatedProps(() => ({
    d: `M${x} ${y}L${x + SHADOW.x * r * at.get()} ${y + SHADOW.y * r * at.get()}`,
  }));
  return (
    <MovingPath
      animatedProps={grow}
      stroke={colors.pine}
      strokeOpacity={0.3}
      strokeWidth={r * 2}
      strokeLinecap="round"
    />
  );
}

function Shore({ on }: { on: boolean }) {
  const at = useOn(on);
  const grow = useAnimatedProps(() => ({ strokeWidth: at.get() * 11 }));
  return <MovingPath d={SHORE} animatedProps={grow} stroke={colors.paper} fill="none" />;
}

function Taps({ scale, on }: { scale: number; on: boolean }) {
  const at = useOn(on);
  const pop = useAnimatedStyle(() => ({
    opacity: at.get(),
    transform: [{ scale: 0.4 + at.get() * 0.6 }],
  }));
  return (
    <View aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill}>
      {TAPS.map(([x, y]) => (
        <Animated.View
          key={x}
          style={[styles.tap, { left: x * scale - 15, top: (y + MAP.top) * scale - 15 }, pop]}
        >
          <Svg width={14} height={18} viewBox="0 0 14 18">
            <Path d="M7 0Q14 8 14 11.500A7 6.500 0 0 1 0 11.500Q0 8 7 0Z" fill={colors.paper} />
          </Svg>
        </Animated.View>
      ))}
    </View>
  );
}

type PlotProps = {
  pitch: Pitch;
  scale: number;
  fits: boolean;
  picked: boolean;
  onPick: () => void;
};

function Plot({ pitch, scale, fits, picked, onPick }: PlotProps) {
  const at = useOn(fits);
  const free = !pitch.guest;
  // On small phones the plots stay big enough for a finger; the map gives way a little.
  const wide = Math.max(44, pitch.size[0] * METRE * scale);
  const high = Math.max(44, pitch.size[1] * METRE * scale);
  const look = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(at.get(), [0, 1], [colors.faded, colors.orange]),
    transform: [{ scale: 0.84 + at.get() * 0.16 }],
  }));
  const place = { left: pitch.x * scale - wide / 2, top: (pitch.y + MAP.top) * scale - high / 2 };

  if (!free) {
    return (
      <View style={[styles.plot, place, { width: wide, height: high }]}>
        <View style={[styles.ground, styles.taken]}>
          <Tent />
        </View>
      </View>
    );
  }
  return (
    <Pressable
      role="radio"
      aria-checked={picked}
      aria-label={`Pitch ${pitch.number}, free, €${pitch.price} a night`}
      onPress={onPick}
      style={[styles.plot, place, { width: wide, height: high }]}
    >
      <Animated.View style={[styles.ground, look, picked && styles.picked]}>
        <Text maxFontSizeMultiplier={1} style={styles.number}>
          {pitch.number}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

/** A ridge tent from above: one side in the sun, one not. */
function Tent() {
  return (
    <Svg width="58%" height="58%" viewBox="0 0 30 22">
      <Path d="M2 1H28L30 11H0Z" fill={colors.paper} />
      <Path d="M0 11H30L28 21H2Z" fill="#DCDDC4" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  plot: { position: "absolute", padding: 1.5 },
  ground: { flex: 1, alignItems: "center", justifyContent: "center", borderRadius: 5 },
  taken: { backgroundColor: colors.grassDeep },
  picked: { borderWidth: 4, borderColor: colors.pine },
  number: { ...tight, fontFamily: fonts.strong, fontSize: 21, color: colors.pine },
  hut: {
    ...tight,
    position: "absolute",
    fontFamily: fonts.strong,
    fontSize: 17,
    lineHeight: 22,
    textAlign: "center",
    color: colors.paper,
  },
  tap: {
    position: "absolute",
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1F6F86",
    borderRadius: 15,
  },
});
