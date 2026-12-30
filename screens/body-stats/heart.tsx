import { useMemo } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { HeartLine, heartHeights } from "./charts";
import { clock, DAY_STEPS, HEART, HIGHEST, LATEST, LOWEST, RESTING } from "./data";
import { Sheet } from "./parts";
import { Scrub } from "./scrub";
import { colors, fonts, tight } from "./theme";

const MOMENTS = [
  { name: "Lowest", at: LOWEST },
  { name: "Highest", at: HIGHEST },
  { name: "Latest", at: LATEST },
];
const HOURS = [6, 12, 18];
const ROOM = 16;

type Props = { moment: number; onMoment: (moment: number) => void };

export function Heart({ moment, onMoment }: Props) {
  const { width, height } = useWindowDimensions();
  const chart = Math.min(340, Math.max(130, height * 0.36 - 44));
  const dots = useMemo(() => heartHeights(chart, ROOM), [chart]);
  const beat = Math.round(HEART[moment] ?? 0);
  const size = Math.min(width * 0.36, height * 0.18, 150);

  return (
    <Sheet>
      <View style={styles.top}>
        <View style={styles.figure}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.05}
            style={[styles.beat, { fontSize: size, lineHeight: size * 1.02 }]}
          >
            {beat}
          </Text>
          <Text maxFontSizeMultiplier={1.05} style={[styles.unit, { fontSize: size * 0.24 }]}>
            bpm
          </Text>
        </View>
        <Text maxFontSizeMultiplier={1.4} style={styles.text}>
          <Text style={styles.time}>{clock(moment * 10)}</Text>
          {"   "}Resting rate {RESTING}
        </Text>
      </View>

      <View style={styles.chart}>
        <Scrub
          width={width}
          height={chart}
          last={LATEST}
          full={DAY_STEPS}
          value={moment}
          step={3}
          dots={dots}
          label="Time of day"
          says={`${clock(moment * 10)}, ${beat} beats a minute`}
          onChange={onMoment}
        >
          <HeartLine width={width} height={chart} stroke={4} room={ROOM} />
        </Scrub>
        <View aria-hidden style={styles.hours}>
          {HOURS.map((hour) => (
            <Text
              key={hour}
              maxFontSizeMultiplier={1.2}
              style={[styles.hour, { left: (hour / 24) * width - 30 }]}
            >
              {clock(hour * 60)}
            </Text>
          ))}
        </View>
      </View>

      <View style={styles.moments}>
        {MOMENTS.map(({ name, at }) => {
          const value = Math.round(HEART[at]);
          const on = at === moment;
          return (
            <Pressable
              key={name}
              role="button"
              aria-label={`${name}, ${value} at ${clock(at * 10)}`}
              onPress={() => onMoment(at)}
              style={({ pressed }) => [
                styles.moment,
                on && { borderTopColor: colors.apricot },
                pressed && { opacity: 0.6 },
              ]}
            >
              <Text maxFontSizeMultiplier={1.2} style={styles.value}>
                {value}
              </Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.name}>
                {name}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: 24 },
  beat: {
    ...tight,
    marginLeft: -4,
    fontFamily: fonts.medium,
    fontVariant: ["tabular-nums"],
    letterSpacing: -7,
    color: colors.text,
  },
  figure: { flexDirection: "row", alignItems: "baseline", gap: 12 },
  unit: { ...tight, fontFamily: fonts.medium, color: colors.muted },
  text: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.muted },
  time: { fontFamily: fonts.medium, fontVariant: ["tabular-nums"], color: colors.apricot },
  chart: { flexGrow: 1, justifyContent: "center", paddingVertical: 16 },
  hours: { height: 22, marginTop: 8 },
  hour: {
    ...tight,
    position: "absolute",
    width: 60,
    textAlign: "center",
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.muted,
  },
  moments: { flexDirection: "row", gap: 14, paddingHorizontal: 24 },
  moment: { flex: 1, paddingTop: 12, borderTopWidth: 2, borderTopColor: colors.line },
  value: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -1,
    color: colors.text,
  },
  name: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.muted },
});
