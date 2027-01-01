import { StyleSheet, Text, View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import { scheduleOnRN } from "react-native-worklets";
import { clock } from "./sky";
import { fonts, tight, useLook } from "./theme";

type Props = {
  /** Cloud in percent, one number an hour. */
  cloud: number[];
  now: number;
  width: number;
  height: number;
  first: number;
  onPick: (index: number) => void;
};

/** Cloud hangs down from the top, what stays open below is sky. Tap or drag to another hour. */
export function Clouds({ cloud, now, width, height, first, onPick }: Props) {
  const look = useLook();
  const last = cloud.length - 1;
  const hour = (index: number) => clock(first + index * 60);
  const reach = (x: number) => {
    "worklet";
    return Math.min(last, Math.max(0, Math.floor((x / width) * (last + 1))));
  };
  const pan = usePanGesture({
    activeOffsetX: [-5, 5],
    failOffsetY: [-14, 14],
    onUpdate: (event) => {
      "worklet";
      scheduleOnRN(onPick, reach(event.x));
    },
  });
  const tap = useTapGesture({
    onActivate: (event) => {
      "worklet";
      scheduleOnRN(onPick, reach(event.x));
    },
  });
  const gesture = useExclusiveGestures(pan, tap);

  return (
    <View style={{ width }}>
      <GestureDetector gesture={gesture} touchAction="pan-y">
        <View
          role="slider"
          accessible
          tabIndex={0}
          aria-label="Cloud by hour"
          aria-valuemin={0}
          aria-valuemax={last}
          aria-valuenow={now}
          aria-valuetext={`${hour(now)}, ${cloud[now]} percent cloud`}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(event) => {
            const by = event.nativeEvent.actionName === "increment" ? 1 : -1;
            onPick(Math.min(last, Math.max(0, now + by)));
          }}
          style={[styles.hours, { height }]}
        >
          {cloud.map((percent, index) => (
            <View key={hour(index)} style={[styles.hour, { backgroundColor: look.disc }]}>
              <View
                style={{
                  height: `${percent}%`,
                  backgroundColor: index === now ? look.ice : look.line,
                }}
              />
              {index === now && <View style={[styles.now, { backgroundColor: look.red }]} />}
            </View>
          ))}
        </View>
      </GestureDetector>
      <View aria-hidden style={styles.labels}>
        {cloud.map((_, index) =>
          index % 3 === 0 ? (
            <Text
              key={hour(index)}
              maxFontSizeMultiplier={1}
              style={[styles.label, { color: look.muted }]}
            >
              {hour(index)}
            </Text>
          ) : null,
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hours: { flexDirection: "row", gap: 2 },
  hour: { flex: 1 },
  now: { position: "absolute", left: 0, right: 0, bottom: 0, height: 4 },
  labels: { flexDirection: "row", justifyContent: "space-between", marginTop: 8 },
  label: { ...tight, fontFamily: fonts.body, fontSize: 14 },
});
