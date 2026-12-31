import { Pause, Play } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { colors, fonts, tight } from "./theme";

const TICK = 100;
const LOUD = [5, 9, 16, 24, 14, 20, 28, 22, 10, 6, 14, 26, 30, 18, 24, 12, 7, 16, 22, 27, 8];
const WIDTH = LOUD.length * 6 - 3;
const BARS = LOUD.map((loud, i) => `M${i * 6 + 1.5} ${16 - loud / 2}V${16 + loud / 2}`).join("");

type Props = { seconds: number; name: string; onMenu: () => void };

/** A voice note. Only the time runs here: start and pause your own sound where `playing` changes. */
export function Voice({ seconds, name, onMenu }: Props) {
  const [playing, setPlaying] = useState(false);
  const [heard, setHeard] = useState(0);
  const at = useSharedValue(0);
  const length = seconds * 1000;

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setHeard((now) => now + TICK), TICK);
    return () => clearInterval(timer);
  }, [playing]);

  useEffect(() => {
    if (heard >= length) {
      setPlaying(false);
      setHeard(0);
    }
    at.set(
      heard === 0 || heard >= length
        ? 0
        : withTiming(heard / length, { duration: TICK, easing: Easing.linear }),
    );
  }, [heard, length, at]);

  const played = useAnimatedStyle(() => ({ width: WIDTH * at.get() }));
  const left = Math.ceil((length - heard) / 1000);
  const Icon = playing ? Pause : Play;

  return (
    <View style={styles.row}>
      <Pressable
        role="button"
        aria-label={
          playing ? "Pause voice note" : `Play voice note from ${name}, ${seconds} seconds`
        }
        onPress={() => setPlaying(!playing)}
        style={({ pressed }) => [styles.play, pressed && { opacity: 0.7 }]}
      >
        <Icon size={20} strokeWidth={2.4} color={colors.teal} fill={colors.teal} />
      </Pressable>
      <Pressable role="button" aria-label="Voice note options" onPress={onMenu} style={styles.wave}>
        <View style={{ width: WIDTH }}>
          <Bars color="#B9C7C7" />
          <Animated.View style={[styles.played, played]}>
            <Bars color={colors.teal} />
          </Animated.View>
        </View>
        <Text maxFontSizeMultiplier={1.2} style={styles.time}>
          0:{String(left).padStart(2, "0")}
        </Text>
      </Pressable>
    </View>
  );
}

function Bars({ color }: { color: string }) {
  return (
    <Svg width={WIDTH} height={32} aria-hidden>
      <Path d={BARS} stroke={color} strokeWidth={3} strokeLinecap="round" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10, marginLeft: -6, marginRight: -4 },
  play: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.tangerine,
  },
  wave: { flexShrink: 1, flexDirection: "row", alignItems: "center", gap: 8, minHeight: 44 },
  played: { position: "absolute", left: 0, top: 0, overflow: "hidden" },
  time: { ...tight, width: 34, fontFamily: fonts.bold, fontSize: 14, color: colors.muted },
});
