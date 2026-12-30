import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { NightBands, STAGE_COLOR } from "./charts";
import {
  ASLEEP,
  BED,
  BLOCKS,
  clock,
  length,
  NIGHT_LENGTH,
  STAGES,
  type Stage,
  stageAt,
  totalOf,
} from "./data";
import { Sheet } from "./parts";
import { Scrub } from "./scrub";
import { colors, fonts, tight } from "./theme";

type Props = { minute: number; onMinute: (minute: number) => void };

export function Sleep({ minute, onMinute }: Props) {
  const { width, height } = useWindowDimensions();
  const now = stageAt(minute);
  const name = STAGES.find((stage) => stage.id === now)?.name ?? "";
  const chart = Math.min(300, Math.max(150, height * 0.3));

  /** The middle of the next block of this stage, around the end back to the first. */
  const visit = (stage: Stage) => {
    const same = BLOCKS.filter((block) => block.stage === stage);
    const next = same.find((block) => block.from > minute) ?? same[0];
    onMinute(Math.round(next.from + next.minutes / 2));
  };

  return (
    <Sheet>
      <View style={styles.top}>
        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
          {length(ASLEEP)} asleep
        </Text>
        <Text maxFontSizeMultiplier={1.4} style={styles.text}>
          {clock(BED)} to {clock(BED + NIGHT_LENGTH)}
        </Text>
      </View>

      <View style={styles.chart}>
        <Scrub
          width={width - 48}
          height={chart}
          last={NIGHT_LENGTH - 1}
          full={NIGHT_LENGTH}
          value={minute}
          step={10}
          label="Time of night"
          says={`${clock(BED + minute)}, ${name}`}
          onChange={onMinute}
        >
          <NightBands width={width - 48} height={chart} thick={chart * 0.17} />
        </Scrub>
      </View>

      <View style={styles.readout}>
        <Text maxFontSizeMultiplier={1.2} style={[styles.time, { color: colors.apricot }]}>
          {clock(BED + minute)}
        </Text>
        <Text maxFontSizeMultiplier={1.2} style={styles.time}>
          {name}
        </Text>
      </View>

      <View style={styles.list}>
        {STAGES.map(({ id, name: label }) => (
          <Pressable
            key={id}
            role="button"
            aria-label={`${label}, ${length(totalOf(id))}. Show on the chart`}
            onPress={() => visit(id)}
            style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
          >
            <View style={[styles.swatch, { backgroundColor: STAGE_COLOR[id] }]} />
            <Text
              maxFontSizeMultiplier={1.4}
              style={[styles.stage, id === now && { color: colors.text }]}
            >
              {label}
            </Text>
            <Text
              maxFontSizeMultiplier={1.4}
              style={[styles.total, id === now && { color: colors.text }]}
            >
              {length(totalOf(id))}
            </Text>
          </Pressable>
        ))}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  top: { gap: 4, paddingHorizontal: 24 },
  title: {
    ...tight,
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -1,
    color: colors.text,
  },
  text: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 23, color: colors.muted },
  chart: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 24, paddingVertical: 22 },
  readout: { flexDirection: "row", gap: 12, paddingHorizontal: 24, paddingBottom: 12 },
  time: {
    ...tight,
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 38,
    fontVariant: ["tabular-nums"],
    letterSpacing: -1,
    color: colors.text,
  },
  list: { paddingHorizontal: 24 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 50,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  swatch: { width: 22, height: 10, borderRadius: 5 },
  stage: { ...tight, flex: 1, fontFamily: fonts.medium, fontSize: 17, color: colors.muted },
  total: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 17,
    fontVariant: ["tabular-nums"],
    color: colors.muted,
  },
});
