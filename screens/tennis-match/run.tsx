import { useEffect, useState } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Line, Polyline } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { story } from "./calls";
import { NAMES } from "./data";
import { TennisBall } from "./parts";
import type { Game } from "./score";
import { colors, fonts, tight } from "./theme";

const EDGE = 24;
const BALL = 22;

type Props = { games: Game[]; picked: number; onPick: (index: number) => void };

/** The match as one line: up when Jonna wins a game, down when Bram does, from the middle again each set. */
export function Run({ games, picked, onPick }: Props) {
  const [width, setWidth] = useState(0);
  const tall = Math.min(230, Math.max(160, useWindowDimensions().height * 0.25));
  const still = useReducedMotion();
  const step = (width - EDGE * 2) / games.length;
  const lead = (game: Game) => game.after.a - game.after.b;
  const most = Math.max(2, ...games.map((game) => Math.abs(lead(game))));
  const yOf = (ahead: number) => tall / 2 - (ahead / most) * (tall / 2 - 42);
  const xOf = (index: number) => EDGE + (index + 1) * step;

  const sets = Array.from({ length: (games[games.length - 1]?.set ?? 0) + 1 }, (_, set) => {
    const begin = games.findIndex((game) => game.set === set);
    const own = games.filter((game) => game.set === set);
    const dots = own.map((game, index) => `${xOf(begin + index)},${yOf(lead(game))}`);
    return { set, x: xOf(begin - 1), line: [`${xOf(begin - 1)},${yOf(0)}`, ...dots].join(" ") };
  });

  const game = games[picked];
  const ballX = xOf(picked);
  const ballY = yOf(game ? lead(game) : 0);
  const x = useSharedValue(ballX);
  const y = useSharedValue(ballY);
  const placed = useSharedValue(false);
  useEffect(() => {
    if (!width) return;
    // The first time it is simply there.
    const jump = still || !placed.get();
    x.set(jump ? ballX : withTiming(ballX, { duration: 140 }));
    y.set(jump ? ballY : withTiming(ballY, { duration: 140 }));
    placed.set(true);
  }, [width, ballX, ballY, still, x, y, placed]);
  const ball = useAnimatedStyle(() => ({
    opacity: placed.get() ? 1 : 0,
    transform: [{ translateX: x.get() - BALL / 2 }, { translateY: y.get() - BALL / 2 }],
  }));

  const pick = (at: number) => {
    const index = Math.round((at - EDGE) / step) - 1;
    onPick(Math.min(games.length - 1, Math.max(0, index)));
  };
  // Sideways only, so the page still scrolls under your thumb.
  const pan = usePanGesture({
    activeOffsetX: [-6, 6],
    failOffsetY: [-14, 14],
    onUpdate: (event) => {
      "worklet";
      scheduleOnRN(pick, event.x);
    },
  });
  const tap = useTapGesture({
    onActivate: (event) => {
      "worklet";
      scheduleOnRN(pick, event.x);
    },
  });
  const gesture = useExclusiveGestures(pan, tap);

  return (
    <GestureDetector gesture={gesture} touchAction="pan-y">
      <View
        role="slider"
        tabIndex={0}
        aria-label="Games of the match"
        aria-valuemin={1}
        aria-valuemax={games.length}
        aria-valuenow={picked + 1}
        aria-valuetext={game && `Game ${picked + 1}, ${story(game)}`}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={({ nativeEvent }) => {
          const next = picked + (nativeEvent.actionName === "increment" ? 1 : -1);
          onPick(Math.min(games.length - 1, Math.max(0, next)));
        }}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={[styles.court, { height: tall }]}
      >
        {width > 0 && (
          <Svg aria-hidden width={width} height={tall} style={StyleSheet.absoluteFill}>
            <Line
              x1={0}
              y1={tall / 2}
              x2={width}
              y2={tall / 2}
              stroke={colors.white}
              strokeWidth={3}
            />
            {sets.slice(1).map(({ set, x: at }) => (
              <Line
                key={set}
                x1={at}
                y1={0}
                x2={at}
                y2={tall}
                stroke={colors.white}
                strokeWidth={3}
              />
            ))}
            {sets.map(({ set, line }) => (
              <Polyline
                key={set}
                points={line}
                fill="none"
                stroke={colors.ball}
                strokeWidth={4}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ))}
          </Svg>
        )}
        <Text maxFontSizeMultiplier={1.2} style={[styles.ahead, { top: 10 }]}>
          {NAMES.a} ahead
        </Text>
        <Text maxFontSizeMultiplier={1.2} style={[styles.ahead, { bottom: 10 }]}>
          {NAMES.b} ahead
        </Text>
        <Animated.View style={[styles.ball, ball]}>
          <TennisBall size={BALL} />
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  court: { overflow: "hidden", backgroundColor: colors.clay },
  ahead: {
    ...tight,
    position: "absolute",
    left: EDGE,
    fontFamily: fonts.strong,
    fontSize: 14,
    lineHeight: 19,
    color: colors.white,
  },
  ball: { position: "absolute", left: 0, top: 0, pointerEvents: "none" },
});
