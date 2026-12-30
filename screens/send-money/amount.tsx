import { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  FadeOutDown,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { group } from "./money";
import { colors, fonts, tight } from "./theme";

const SPRING = { stiffness: 260, damping: 24, mass: 1 };
const DROP = { stiffness: 340, damping: 21, mass: 0.9 };
/** How wide each sign of the display font is, as a part of the font size. */
const WIDTHS: Record<string, number> = {
  "€": 0.777,
  "0": 0.703,
  "1": 0.47,
  "2": 0.665,
  "3": 0.662,
  "4": 0.67,
  "5": 0.686,
  "6": 0.638,
  "7": 0.551,
  "8": 0.684,
  "9": 0.643,
  ",": 0.248,
  ".": 0.248,
};
const SQUEEZE = 0.035;

/** Every sign with a lasting key, so a comma can appear without redrawing the digits around it. */
function signsOf(typed: string) {
  const [whole = "", part] = typed.split(".");
  let digit = 0;
  const signs = [...`€${group(whole || "0")}${part === undefined ? "" : `.${part}`}`].map(
    (sign) => ({ sign, key: sign === "€" || sign === "," ? sign : `${digit++}${sign}` }),
  );
  let x = 0;
  return signs.map((one) => {
    const at = x;
    x += (WIDTHS[one.sign] ?? 0.7) - SQUEEZE;
    return { ...one, at, end: x };
  });
}

type Props = { typed: string; size: number; width: number; faint: boolean; refused: number };

/** The amount as large as the width allows. It is drawn at full size and scaled down, so it stays sharp. */
export function Amount({ typed, size, width, faint, refused }: Props) {
  const still = useReducedMotion();
  const signs = signsOf(typed);
  const long = (signs.at(-1)?.end ?? 1) * size;
  const fit = Math.min(1, width / long);
  const scale = useSharedValue(fit);
  const nudge = useSharedValue(0);
  // The digits on screen at the start are simply there; only typed ones drop in.
  const [started, setStarted] = useState(false);
  const nudged = useRef(refused);

  useEffect(() => setStarted(true), []);
  useEffect(() => {
    scale.set(still ? fit : withSpring(fit, SPRING));
  }, [fit, still, scale]);
  useEffect(() => {
    if (nudged.current === refused) return;
    nudged.current = refused;
    if (!still) nudge.set(withSequence(withTiming(9, { duration: 60 }), withSpring(0, DROP)));
  }, [refused, still, nudge]);

  const row = useAnimatedStyle(() => ({
    transform: [{ translateX: nudge.get() }, { scale: scale.get() }],
  }));

  return (
    <Animated.View style={[styles.row, { height: size, width: long }, row]}>
      {signs.map(({ sign, key, at }) => (
        <Sign key={key} sign={sign} x={at * size} size={size} drops={started} faint={faint} />
      ))}
    </Animated.View>
  );
}

type SignProps = { sign: string; x: number; size: number; drops: boolean; faint: boolean };

function Sign({ sign, x, size, drops, faint }: SignProps) {
  const still = useReducedMotion();
  const left = useSharedValue(x);
  const fall = useSharedValue(drops && !still ? 1 : 0);

  useEffect(() => {
    left.set(still ? x : withSpring(x, SPRING));
  }, [x, still, left]);
  useEffect(() => {
    fall.set(still ? 0 : withSpring(0, DROP));
  }, [still, fall]);

  const place = useAnimatedStyle(() => ({
    opacity: 1 - Math.min(1, Math.max(0, fall.get())),
    transform: [{ translateX: left.get() }, { translateY: -fall.get() * size * 0.7 }],
  }));

  return (
    <Animated.View
      exiting={still ? undefined : FadeOutDown.duration(130)}
      style={StyleSheet.absoluteFill}
    >
      <Animated.View style={place}>
        <View style={{ width: size }}>
          <Animated.Text
            allowFontScaling={false}
            style={[
              styles.sign,
              { fontSize: size, lineHeight: size },
              faint && { color: colors.soft },
            ]}
          >
            {sign}
          </Animated.Text>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  /** Shrinks towards the foot of the digits, so the line below keeps its distance. */
  row: { transformOrigin: "0% 86%" },
  sign: { ...tight, fontFamily: fonts.display, color: colors.ink },
});
