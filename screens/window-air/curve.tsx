import { StyleSheet, Text, View } from "react-native";
import {
  GestureDetector,
  usePanGesture,
  useSimultaneousGestures,
  useTapGesture,
} from "react-native-gesture-handler";
import Svg, { Circle, ClipPath, Defs, G, Line, Path, Rect } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { clock, ppmAt, STUFFY, show } from "./air";
import type { Room } from "./data";
import { colors, fonts, tight } from "./theme";

const DAY = 24 * 60;
const LOW = 300;
/** Room under the curve for the hours somebody was in. */
const LANE = 30;
const STEP = 5;

type Props = {
  room: Room;
  now: number;
  at: number;
  width: number;
  height: number;
  onAt: (at: number) => void;
};

/** The day from edge to edge. What rises above the line of good air is orange. */
export function Curve({ room, now, at, width, height, onAt }: Props) {
  const high = Math.max(1600, ...room.log.map(([, ppm]) => ppm + 150));
  const x = (time: number) => (time / DAY) * width;
  const y = (ppm: number) => height * (1 - (ppm - LOW) / (high - LOW));
  const points: string[] = [];
  for (let time = 0; time < now; time += STEP)
    points.push(`${x(time).toFixed(1)} ${y(ppmAt(room.log, time)).toFixed(1)}`);
  points.push(`${x(now).toFixed(1)} ${y(ppmAt(room.log, now)).toFixed(1)}`);
  const area = `M0 ${height} L${points.join(" L")} V${height} Z`;
  const limit = y(STUFFY);

  const pick = (to: number) => onAt(Math.round(Math.min(now, Math.max(0, to)) / 5) * 5);
  const point = (left: number) => pick((left / width) * DAY);
  const pan = usePanGesture({
    activeOffsetX: [-6, 6],
    failOffsetY: [-14, 14],
    onUpdate: (event) => {
      "worklet";
      scheduleOnRN(point, event.x);
    },
  });
  const tap = useTapGesture({
    onDeactivate: (event) => {
      "worklet";
      scheduleOnRN(point, event.x);
    },
  });
  const both = useSimultaneousGestures(pan, tap);

  return (
    <View>
      <GestureDetector gesture={both} touchAction="pan-y">
        <View
          accessible
          role="slider"
          aria-label="Time of day"
          aria-valuenow={at}
          accessibilityValue={{
            min: 0,
            max: now,
            now: at,
            text: `${clock(at)}, ${show(ppmAt(room.log, at))} ppm`,
          }}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={({ nativeEvent }) =>
            pick(at + (nativeEvent.actionName === "increment" ? 30 : -30))
          }
        >
          <Svg width={width} height={height + LANE}>
            <Defs>
              <ClipPath id="window-air-stuffy">
                <Rect x={0} y={0} width={width} height={limit} />
              </ClipPath>
            </Defs>
            <Path d={area} fill={colors.curve} />
            <G clipPath="url(#window-air-stuffy)">
              <Path d={area} fill={colors.bad} />
            </G>
            <Line x1={0} x2={width} y1={limit} y2={limit} stroke={colors.ink} strokeWidth={1.5} />
            {room.stays.map(([from, to]) => (
              <Rect
                key={from}
                x={x(from)}
                y={height + 10}
                width={x(to - from)}
                height={12}
                rx={6}
                fill={colors.ink}
              />
            ))}
            <Line x1={x(at)} x2={x(at)} y1={0} y2={height} stroke={colors.ink} strokeWidth={1.5} />
            <Circle
              cx={x(at)}
              cy={y(ppmAt(room.log, at))}
              r={9}
              fill={colors.frame}
              stroke={colors.ink}
              strokeWidth={4}
            />
          </Svg>
          <Text maxFontSizeMultiplier={1.1} style={[styles.limit, { top: limit - 24 }]}>
            1,000
          </Text>
        </View>
      </GestureDetector>
      <View aria-hidden style={styles.hours}>
        {[6, 12, 18].map((hour) => (
          <Text
            key={hour}
            maxFontSizeMultiplier={1.1}
            style={[styles.hour, { left: x(hour * 60) - 30 }]}
          >
            {clock(hour * 60)}
          </Text>
        ))}
      </View>
      <View style={styles.key}>
        <View style={styles.dash} />
        <Text maxFontSizeMultiplier={1.3} style={styles.keyWord}>
          Somebody in
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  limit: {
    ...tight,
    position: "absolute",
    right: 22,
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.ink,
  },
  hours: { height: 24 },
  hour: {
    ...tight,
    position: "absolute",
    width: 60,
    textAlign: "center",
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.muted,
  },
  key: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 22, paddingTop: 8 },
  dash: { width: 26, height: 12, borderRadius: 6, backgroundColor: colors.ink },
  keyWord: { ...tight, fontFamily: fonts.body, fontSize: 16, color: colors.muted },
});
