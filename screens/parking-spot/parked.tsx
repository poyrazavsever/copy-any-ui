import { List } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { bayName, clock, costOf, LONGEST, PARKED, type Park, type Spot, STEP } from "./data";
import { BigButton, IconButton } from "./parts";
import { Ring } from "./ring";
import { colors, fonts, tight } from "./theme";

type Props = {
  park: Park;
  spot: Spot;
  /** Seconds. */
  left: number;
  /** Minutes paid for. */
  booked: number;
  onStep: (steps: number) => void;
  onFind: () => void;
  onEnd: () => void;
  onList: () => void;
};

export function Parked({ park, spot, left, booked, onStep, onFind, onEnd, onList }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const ring = Math.max(236, Math.min(width - 56, height * 0.42, 360));
  const size = Math.min(width * 0.128, 54);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 8 }]}>
        <View style={styles.head}>
          <View style={styles.titles}>
            <Text
              role="heading"
              maxFontSizeMultiplier={1.1}
              style={[styles.title, { fontSize: size, lineHeight: size * 1.08 }]}
            >
              Parked in {bayName(spot.bay ?? 0)}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.place}>
              {park.name}, level {spot.level + 1}
            </Text>
          </View>
          <IconButton icon={List} label="All car parks" ground={colors.white} onPress={onList} />
        </View>

        <View style={styles.ring}>
          <Ring size={ring} left={left} onStep={onStep} />
        </View>

        <View style={styles.paid}>
          <Quarter
            word="−15"
            label="15 minutes less"
            off={left < STEP * 60}
            onPress={() => onStep(-1)}
          />
          <View aria-live="polite" style={styles.until}>
            <Text maxFontSizeMultiplier={1.1} style={styles.time}>
              Until {clock(PARKED.from + booked)}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.cost}>
              {costOf(park, booked)} from {clock(PARKED.from)}
            </Text>
          </View>
          <Quarter
            word="+15"
            label="15 minutes more"
            off={left > (LONGEST - STEP) * 60}
            onPress={() => onStep(1)}
          />
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <BigButton word="End parking" look="line" onPress={onEnd} />
        <BigButton word="Find my car" look="ink" onPress={onFind} />
      </View>
    </View>
  );
}

type QuarterProps = { word: string; label: string; off: boolean; onPress: () => void };

function Quarter({ word, label, off, onPress }: QuarterProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.quarter,
        off && { opacity: 0.4 },
        pressed && { opacity: 0.7 },
      ]}
    >
      <Text maxFontSizeMultiplier={1.1} style={styles.quarterWord}>
        {word}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.yellow },
  content: { flexGrow: 1, paddingBottom: 12 },
  head: { flexDirection: "row", alignItems: "flex-start", gap: 12, paddingHorizontal: 20 },
  titles: { flex: 1 },
  title: { ...tight, fontFamily: fonts.road, letterSpacing: -0.5, color: colors.ink },
  place: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 24, color: colors.ink },
  ring: { flexGrow: 1, alignItems: "center", justifyContent: "center", paddingVertical: 16 },
  paid: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  until: { flex: 1, alignItems: "center" },
  time: { ...tight, fontFamily: fonts.road, fontSize: 32, lineHeight: 37, color: colors.ink },
  cost: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 23, color: colors.ink },
  quarter: {
    width: 64,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
    borderRadius: 8,
  },
  quarterWord: { ...tight, fontFamily: fonts.road, fontSize: 26, color: colors.ink },
  foot: { flexDirection: "row", gap: 10, paddingTop: 12, paddingHorizontal: 20 },
});
