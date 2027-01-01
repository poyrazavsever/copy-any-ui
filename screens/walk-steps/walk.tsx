import { ArrowLeft, Pause, Play } from "lucide-react-native";
import { useState } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, count, METRES_A_SECOND, STEPS_A_SECOND } from "./data";
import { HoldToStop } from "./hold";
import { WalkMap } from "./map";
import { Button, IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  seconds: number;
  running: boolean;
  onRunning: (running: boolean) => void;
  onStop: () => void;
  onBack: () => void;
};

/** The walk you are on: where you have been, how long, how far. */
export function Walk({ seconds, running, onRunning, onStop, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [tall, setTall] = useState(0);
  const size = Math.min(width * 0.25, height * 0.13, 104);

  return (
    <View style={styles.page}>
      <View style={styles.map} onLayout={(event) => setTall(event.nativeEvent.layout.height)}>
        {tall > 0 && <WalkMap width={width} height={tall} seconds={seconds} running={running} />}
        <View style={[styles.back, { top: insets.top + 8 }]}>
          <IconButton icon={ArrowLeft} label="Back to the day" onPress={onBack} />
        </View>
      </View>
      <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) + 4 }]}>
        <Text
          role="timer"
          maxFontSizeMultiplier={1}
          style={[styles.time, { fontSize: size, lineHeight: size * 1.06 }]}
        >
          {clock(seconds)}
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.far}>
          {((seconds * METRES_A_SECOND) / 1000).toFixed(2)} km,{" "}
          {count(Math.round(seconds * STEPS_A_SECOND))} steps
        </Text>
        <View style={styles.buttons}>
          <View style={styles.half}>
            <Button
              dark
              icon={running ? Pause : Play}
              label={running ? "Pause" : "Go on"}
              onPress={() => onRunning(!running)}
            />
          </View>
          <View style={styles.half}>
            <HoldToStop tap={!running} onDone={onStop} />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  map: { flex: 1 },
  back: { position: "absolute", left: 20 },
  sheet: { paddingHorizontal: 20, paddingTop: 18, backgroundColor: colors.sand },
  time: {
    ...tight,
    fontFamily: fonts.bold,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  far: { ...tight, fontFamily: fonts.body, fontSize: 21, lineHeight: 28, color: colors.ink },
  buttons: { flexDirection: "row", gap: 10, marginTop: 20 },
  half: { flex: 1 },
});
