import { useEffect, useState } from "react";
import { BackHandler, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SquareCode } from "./code";
import { type Flight, ROUTE } from "./data";
import { Main, TopBar } from "./parts";
import { Route, useSky } from "./route";
import { colors, fonts, lights, tight } from "./theme";

type Props = { flight: Flight; seat: string; onBack: () => void };

export function Pass({ flight, seat, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [atGate, setAtGate] = useState(false);
  const sky = useSky(flight.light);
  const { text, quiet } = lights[flight.light];
  const low = height < 640;
  const code = Math.min(width * 0.5, height * 0.25, 220);
  const words = `${flight.number}${flight.id}${seat}`;

  return (
    <Animated.View style={[styles.page, sky]}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 4 }}
      >
        <TopBar title={ROUTE.day} color={text} onBack={onBack} />
        <View style={[styles.body, { gap: low ? 14 : 24 }]}>
          <View>
            <Text
              role="heading"
              maxFontSizeMultiplier={1.05}
              style={[
                styles.gate,
                { color: text, fontSize: Math.min(width * 0.17, height * 0.1, 76) },
              ]}
            >
              Gate {flight.gate}
            </Text>
            <Text maxFontSizeMultiplier={1.3} style={[styles.boards, { color: quiet }]}>
              Boards {flight.boards}, seat {seat}
            </Text>
          </View>
          <Route
            flight={flight}
            width={width - 48}
            tall={Math.min(height * 0.1, 92)}
            size={34}
            times
          />
          <View style={[styles.code, { padding: low ? 16 : 24 }]}>
            <SquareCode text={words} size={code} />
          </View>
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) + 4 }]}>
        <Main
          light={flight.light === "day"}
          label="Show at the gate"
          onPress={() => setAtGate(true)}
        />
      </View>
      {atGate && (
        <AtGate flight={flight} seat={seat} words={words} onClose={() => setAtGate(false)} />
      )}
    </Animated.View>
  );
}

type GateProps = { flight: Flight; seat: string; words: string; onClose: () => void };

/** Only what the reader and the crew need, on plain white. */
function AtGate({ flight, seat, words, onClose }: GateProps) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const open = useSharedValue(still ? 1 : 0);

  useEffect(() => {
    if (!still) open.set(withSpring(1, { damping: 18, stiffness: 190 }));
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      onClose();
      return true;
    });
    return () => listener.remove();
  }, [still, open, onClose]);

  const sheet = useAnimatedStyle(() => ({ opacity: Math.min(open.get() * 3, 1) }));
  const grow = useAnimatedStyle(() => ({ transform: [{ scale: 0.6 + open.get() * 0.4 }] }));

  return (
    <Animated.View role="dialog" aria-label="Boarding code" style={[styles.white, sheet]}>
      <View style={[styles.middle, { paddingTop: insets.top }]}>
        <Animated.View style={grow}>
          <SquareCode text={words} size={Math.min(width - 56, height * 0.5)} />
        </Animated.View>
        <Text maxFontSizeMultiplier={1.1} style={styles.big}>
          Seat {seat}
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.number}>
          {flight.number}, gate {flight.gate}
        </Text>
      </View>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) + 4 }]}>
        <Main label="Done" onPress={onClose} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  body: { flex: 1, justifyContent: "space-between", paddingHorizontal: 24, paddingBottom: 8 },
  gate: { ...tight, fontFamily: fonts.bold, letterSpacing: -2 },
  boards: { ...tight, fontFamily: fonts.body, fontSize: 19, lineHeight: 26 },
  code: { alignItems: "center", backgroundColor: colors.white, borderRadius: 28 },
  foot: { paddingHorizontal: 24, paddingTop: 12 },
  white: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.white,
  },
  middle: { flex: 1, alignItems: "center", justifyContent: "center" },
  big: {
    ...tight,
    marginTop: 28,
    fontFamily: fonts.bold,
    fontSize: 44,
    lineHeight: 52,
    letterSpacing: -1,
    color: colors.ink,
  },
  number: { ...tight, fontFamily: fonts.body, fontSize: 19, lineHeight: 26, color: colors.muted },
});
