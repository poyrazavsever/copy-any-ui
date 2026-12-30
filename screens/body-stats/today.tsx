import { ChevronRight } from "lucide-react-native";
import { Fragment, type ReactNode } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { HeartLine, NightBands } from "./charts";
import { ASLEEP, DAY, HEART, RESTING, STEPS } from "./data";
import { Sheet } from "./parts";
import { colors, fonts, tight } from "./theme";

export function Today({ onOpen }: { onOpen: (page: "sleep" | "heart") => void }) {
  const { width } = useWindowDimensions();
  const picture = { width: Math.min(width * 0.3, 132), height: 70 };
  const left = STEPS.goal - STEPS.done;
  return (
    <Sheet>
      <Text role="heading" maxFontSizeMultiplier={1.3} style={styles.day}>
        {DAY}
      </Text>
      <Reading
        parts={[
          [`${Math.floor(ASLEEP / 60)}`, "h"],
          [`${ASLEEP % 60}`, "m"],
        ]}
        says="asleep last night"
        onPress={() => onOpen("sleep")}
      >
        <NightBands {...picture} thick={15} />
      </Reading>
      <Reading
        parts={[[`${RESTING}`, "bpm"]]}
        says="resting heart rate"
        onPress={() => onOpen("heart")}
      >
        <HeartLine {...picture} full={HEART.length - 1} stroke={3} room={4} />
      </Reading>
      <Reading
        parts={[[STEPS.done.toLocaleString("en-US"), ""]]}
        says={`steps, ${left.toLocaleString("en-US")} to go`}
      >
        <View style={styles.track}>
          <View style={[styles.walked, { width: `${(STEPS.done / STEPS.goal) * 100}%` }]} />
        </View>
      </Reading>
    </Sheet>
  );
}

type ReadingProps = {
  /** Numbers with their units, big and small. */
  parts: [string, string][];
  says: string;
  onPress?: () => void;
  children: ReactNode;
};

/** One big number, what it is, and its picture. Opens a page when there is more to see. */
function Reading({ parts, says, onPress, children }: ReadingProps) {
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.192, height * 0.11, 82);
  const content = (
    <>
      <View style={styles.words}>
        <View style={styles.figures}>
          {parts.map(([number, unit], index) => (
            <Fragment key={number}>
              <Text
                maxFontSizeMultiplier={1.1}
                style={[
                  styles.number,
                  { fontSize: size, lineHeight: size * 1.08 },
                  index > 0 && { marginLeft: size * 0.14 },
                ]}
              >
                {number}
              </Text>
              {unit !== "" && (
                <Text maxFontSizeMultiplier={1.1} style={[styles.unit, { fontSize: size * 0.36 }]}>
                  {unit}
                </Text>
              )}
            </Fragment>
          ))}
        </View>
        <View style={styles.saysRow}>
          <Text maxFontSizeMultiplier={1.4} style={styles.says}>
            {says}
          </Text>
          {onPress && <ChevronRight size={18} color={colors.muted} />}
        </View>
      </View>
      <View aria-hidden style={{ width: Math.min(width * 0.3, 132) }}>
        {children}
      </View>
    </>
  );
  if (!onPress) return <View style={styles.reading}>{content}</View>;
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.reading, pressed && { opacity: 0.6 }]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  day: {
    ...tight,
    marginHorizontal: 24,
    marginBottom: 8,
    fontFamily: fonts.display,
    fontSize: 28,
    letterSpacing: -0.6,
    color: colors.text,
  },
  reading: {
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: 24,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  words: { flex: 1 },
  number: {
    ...tight,
    fontFamily: fonts.medium,
    fontVariant: ["tabular-nums"],
    letterSpacing: -3,
    color: colors.text,
  },
  figures: { flexDirection: "row", alignItems: "baseline" },
  unit: { ...tight, marginLeft: 4, fontFamily: fonts.medium, color: colors.muted },
  saysRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 2 },
  says: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 23, color: colors.muted },
  track: { height: 12, backgroundColor: colors.iceFaint, borderRadius: 6 },
  walked: { height: 12, backgroundColor: colors.ice, borderRadius: 6 },
});
