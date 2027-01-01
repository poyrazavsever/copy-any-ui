import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { Candle, FLAT, TALL } from "./candle";
import type { Guest } from "./data";
import { angleOf, dateText, MONTHS, weekday } from "./dates";
import { colors, fonts, tight } from "./theme";

const CLOTH = 46;
const starts = MONTHS.map((_, index) => angleOf({ year: 2027, month: index + 1, day: 1 }));

const point = (angle: number, radius: number, middle: number) => {
  const turn = (angle * Math.PI) / 180;
  return `${middle + Math.sin(turn) * radius} ${middle + Math.cos(turn) * radius}`;
};

type Props = {
  guests: Guest[];
  front: number;
  width: number;
  height: number;
  onFront: (index: number) => void;
};

/** The year as a round table. Turn it with your finger; the nearest candle comes to the front. */
export function Table({ guests, front, width, height, onFront }: Props) {
  const still = useReducedMotion();
  // The table is a little wider than the phone, the candles all stand inside it.
  const size = Math.min(1, height / 400);
  const cloth = CLOTH * size;
  const high = height - TALL * size * 0.62 - cloth - 12;
  const disc = Math.min(width / 2 + 24, 300, high / (2 * FLAT));
  const ring = Math.min(disc * 0.68, width / 2 - 42);
  const middle = height - cloth - disc * FLAT - 4;
  const angles = guests.map((guest) => angleOf(guest.date));
  const goal = angles[front] ?? 0;
  const turn = useSharedValue(goal);
  const from = useSharedValue(goal);

  const settle = (to: number) => {
    "worklet";
    const now = turn.get();
    // The short way round, also from December to January.
    const way = ((((to - now) % 360) + 540) % 360) - 180;
    turn.set(still ? to : withSpring(now + way, { stiffness: 70, damping: 15 }));
  };
  // biome-ignore lint/correctness/useExhaustiveDependencies: only a new front turns the table.
  useEffect(() => settle(goal), [goal]);

  const pan = usePanGesture({
    activeOffsetX: [-6, 6],
    failOffsetY: [-20, 20],
    onActivate: () => {
      "worklet";
      from.set(turn.get());
    },
    onUpdate: (event) => {
      "worklet";
      turn.set(from.get() - (event.translationX / ring) * 57);
    },
    onDeactivate: (event) => {
      "worklet";
      const end = turn.get() - (event.velocityX / ring) * 9;
      let best = 0;
      let least = 999;
      for (let index = 0; index < angles.length; index++) {
        const away = Math.abs((((((angles[index] ?? 0) - end) % 360) + 540) % 360) - 180);
        if (away < least) {
          least = away;
          best = index;
        }
      }
      settle(angles[best] ?? 0);
      scheduleOnRN(onFront, best);
    },
  });
  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get()}deg` }] }));

  const across = disc * 2;
  return (
    <GestureDetector gesture={pan}>
      <View style={{ width, height }}>
        <View style={{ position: "absolute", left: width / 2 - disc, top: middle - disc * FLAT }}>
          <Svg width={across} height={disc * 2 * FLAT + cloth}>
            <Path
              d={`M0 ${disc * FLAT}v${cloth}a${disc} ${disc * FLAT} 0 0 0 ${across} 0v-${cloth}Z`}
              fill={colors.cloth}
            />
          </Svg>
        </View>
        <View
          style={{
            position: "absolute",
            left: width / 2 - disc,
            top: middle - disc,
            transform: [{ scaleY: FLAT }],
          }}
        >
          <Animated.View aria-hidden style={[{ width: across, height: across }, spin]}>
            <Svg width={across} height={across}>
              {starts.map((start, index) => (
                <Path
                  key={start}
                  d={`M${disc} ${disc}L${point(start, disc, disc)}A${disc} ${disc} 0 0 0 ${point(starts[index + 1] ?? 360, disc, disc)}Z`}
                  fill={index % 2 ? colors.butter : colors.cream}
                />
              ))}
            </Svg>
            {MONTHS.map((month, index) => {
              const angle = ((starts[index] ?? 0) + (starts[index + 1] ?? 360)) / 2;
              const turned = (angle * Math.PI) / 180;
              return (
                <View
                  key={month}
                  style={[
                    styles.month,
                    {
                      left: disc + Math.sin(turned) * disc * 0.86 - 35,
                      top: disc + Math.cos(turned) * disc * 0.86 - 20,
                      transform: [{ rotate: `${-angle}deg` }],
                    },
                  ]}
                >
                  <Text
                    maxFontSizeMultiplier={1}
                    style={[styles.monthName, { fontSize: 27 * size }]}
                  >
                    {month.slice(0, 3)}
                  </Text>
                </View>
              );
            })}
          </Animated.View>
        </View>
        <View style={[styles.middle, { left: width / 2, top: middle }]}>
          {guests.map((guest, index) => (
            <Candle
              key={guest.id}
              name={guest.name}
              label={`${guest.name}, ${weekday(guest.date)} ${dateText(guest.date)}, turns ${guest.age}`}
              angle={angles[index] ?? 0}
              turn={turn}
              radius={ring}
              size={size}
              on={index === front}
              named={[1, guests.length - 1].includes(Math.abs(index - front))}
              striped={index % 2 === 0}
              onPress={() => onFront(index)}
            />
          ))}
        </View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  month: { position: "absolute", width: 70, height: 40, alignItems: "center" },
  monthName: {
    ...tight,
    fontFamily: fonts.strong,
    lineHeight: 40,
    color: colors.ink,
  },
  middle: { position: "absolute", width: 0, height: 0 },
});
