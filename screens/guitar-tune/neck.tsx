import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import Svg, { Line, Rect } from "react-native-svg";
import { type Chord, GAUGES } from "./data";
import { colors, fonts, tight } from "./theme";

const FRETS = 4;
const HEAD = 34;

/** The chord in words, for people who listen to the screen. */
const said = (chord: Chord) =>
  chord.frets
    .map((fret, index) => {
      const name = `string ${6 - index}`;
      if (fret === null) return `${name} not played`;
      return fret === 0 ? `${name} open` : `${name} fret ${fret} finger ${chord.fingers[index]}`;
    })
    .join(", ");

type Props = { chord: Chord; width: number; height: number };

/** The neck from the front: the thick string is on the left, the nut is at the top. */
export function Neck({ chord, width, height }: Props) {
  const dot = Math.min(width / 6.6, (height - HEAD) / 4.9, 52);
  const side = dot / 2 + 4;
  const gap = (width - side * 2) / 5;
  const fret = (height - HEAD - 8) / FRETS;
  const x = (string: number) => side + string * gap;

  return (
    <View role="img" aria-label={`${chord.name}: ${said(chord)}`} style={{ width, height }}>
      <Svg width={width} height={height} style={styles.neck}>
        <Rect x={side} y={HEAD} width={gap * 5} height={height - HEAD} fill={colors.moss} />
        <Rect x={side - 4} y={HEAD} width={gap * 5 + 8} height={8} fill={colors.bone} />
        {[1, 2, 3].map((line) => (
          <Line
            key={line}
            x1={side}
            x2={width - side}
            y1={HEAD + 8 + line * fret}
            y2={HEAD + 8 + line * fret}
            stroke={colors.line}
            strokeWidth={3}
          />
        ))}
        {GAUGES.map((thick, string) => (
          <Line
            key={thick}
            x1={x(string)}
            x2={x(string)}
            y1={HEAD + 8}
            y2={height}
            stroke={chord.frets[string] === null ? colors.line : colors.muted}
            strokeWidth={thick * 0.7}
          />
        ))}
      </Svg>
      {chord.frets.map((at, string) => (
        <Text
          // biome-ignore lint/suspicious/noArrayIndexKey: a string is its place.
          key={string}
          maxFontSizeMultiplier={1}
          style={[styles.open, { left: x(string) - 16 }]}
        >
          {at === null ? "×" : at === 0 ? "o" : ""}
        </Text>
      ))}
      {[1, 2, 3, 4].map((finger) => {
        const string = chord.fingers.indexOf(finger);
        const at = string < 0 ? 0 : (chord.frets[string] ?? 0);
        return (
          <Finger
            key={finger}
            finger={finger}
            on={string >= 0}
            x={string < 0 ? null : x(string)}
            y={HEAD + 8 + (at - 0.5) * fret}
            size={dot}
          />
        );
      })}
    </View>
  );
}

type FingerProps = { finger: number; on: boolean; x: number | null; y: number; size: number };

/** A finger walks to its next place. One that is not needed lifts off where it stood. */
function Finger({ finger, on, x, y, size }: FingerProps) {
  const still = useReducedMotion();
  const left = useSharedValue(x ?? 0);
  const top = useSharedValue(y);
  const down = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    const spring = { stiffness: 210, damping: 21 };
    if (x !== null) {
      // From the air it comes down on its place instead of flying in.
      const jump = still || down.get() === 0;
      left.set(jump ? x : withSpring(x, spring));
      top.set(jump ? y : withSpring(y, spring));
    }
    down.set(still ? Number(on) : withSpring(on ? 1 : 0, { ...spring, overshootClamping: !on }));
  }, [x, y, on, still, left, top, down]);
  const style = useAnimatedStyle(() => ({
    opacity: Math.min(1, down.get() * 2),
    transform: [
      { translateX: left.get() - size / 2 },
      { translateY: top.get() - size / 2 },
      { scale: 0.4 + down.get() * 0.6 },
    ],
  }));
  return (
    <Animated.View
      aria-hidden
      style={[styles.finger, { width: size, height: size, borderRadius: size / 2 }, style]}
    >
      <Text maxFontSizeMultiplier={1} style={[styles.number, { fontSize: size * 0.46 }]}>
        {finger}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  neck: { position: "absolute", left: 0, top: 0 },
  open: {
    ...tight,
    position: "absolute",
    top: 0,
    width: 32,
    textAlign: "center",
    fontFamily: fonts.strong,
    fontSize: 18,
    lineHeight: 26,
    color: colors.bone,
  },
  finger: {
    position: "absolute",
    left: 0,
    top: 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.orange,
  },
  number: { ...tight, fontFamily: fonts.strong, color: colors.onBright },
});
