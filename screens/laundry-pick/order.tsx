import { X } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Counts, dayName, euros, HOURS, PIECES, sum, type Times } from "./data";
import { Drum, type Stage } from "./drum";
import { colors, fonts, tight } from "./theme";

const STAGES: { id: Stage; name: string; title: string }[] = [
  { id: "wash", name: "Wash", title: "In the wash" },
  { id: "dry", name: "Dry", title: "Then it dries" },
  { id: "iron", name: "Iron", title: "Ironed, folded" },
  { id: "home", name: "Home", title: "On the way" },
];

type Props = { counts: Counts; times: Times; onChange: () => void; onClose: () => void };

export function Order({ counts, times, onChange, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  // Comes from the laundry. Until you tap another step the page shows this one.
  const now: Stage = "wash";
  const [shown, setShown] = useState<Stage>(now);
  const stage = STAGES.find((one) => one.id === shown);
  const pieces = PIECES.reduce((all, piece) => all + counts[piece.id], 0);
  const hours = HOURS[times.backHour];
  const when: Record<Stage, string> = {
    wash: `${dayName(times.out + 1)}, done at 14:30`,
    dry: `${dayName(times.out + 1)} until 16:00`,
    iron: times.back - times.out > 2 ? `${dayName(times.back - 1)} afternoon` : "The same evening",
    home: `${dayName(times.back)}, ${hours}`,
  };
  const size = Math.min(width * 0.84, height - insets.top - insets.bottom - 350, 380);
  const title = Math.min(width * 0.115, 48);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 12 }}>
        <View style={styles.head}>
          <View aria-live="polite" style={styles.words}>
            <Text
              role="heading"
              maxFontSizeMultiplier={1.1}
              style={[styles.title, { fontSize: title, lineHeight: title * 1.14 }]}
            >
              {stage?.title}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.when}>
              {when[shown]}
            </Text>
          </View>
          <Pressable
            role="button"
            aria-label="Close the order"
            onPress={onClose}
            style={({ pressed }) => [styles.close, pressed && { opacity: 0.6 }]}
          >
            <X size={24} strokeWidth={2.8} color={colors.ink} />
          </Pressable>
        </View>

        <View style={styles.drum}>
          <Drum stage={shown} counts={counts} size={Math.max(170, size)} />
        </View>

        <View role="tablist" aria-label="Steps" style={styles.stages}>
          {STAGES.map((one) => {
            const on = one.id === shown;
            return (
              <Pressable
                key={one.id}
                role="tab"
                aria-selected={on}
                onPress={() => setShown(one.id)}
                style={[styles.stage, on && { backgroundColor: colors.denim }]}
              >
                <Text
                  maxFontSizeMultiplier={1.1}
                  style={[styles.stageWord, on && { color: colors.white }]}
                >
                  {one.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <View style={styles.line}>
          <Text maxFontSizeMultiplier={1.2} style={styles.strong}>
            {`Back ${dayName(times.back)}, ${hours}`}
          </Text>
          <Pressable
            role="button"
            aria-label="Change the day"
            onPress={onChange}
            style={({ pressed }) => [styles.change, pressed && { opacity: 0.6 }]}
          >
            <Text maxFontSizeMultiplier={1.2} style={styles.strong}>
              Change
            </Text>
          </Pressable>
        </View>
        <View style={styles.line}>
          <Text maxFontSizeMultiplier={1.2} style={styles.plain}>
            {pieces === 1 ? "1 piece" : `${pieces} pieces`}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.strong}>
            {euros(sum(counts, "price"))}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.pink },
  head: { flexDirection: "row", paddingLeft: 20, paddingRight: 8 },
  words: { flex: 1 },
  title: { ...tight, fontFamily: fonts.strong, letterSpacing: -1, color: colors.ink },
  when: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 24, color: colors.ink },
  close: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  drum: { flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 10 },
  stages: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 4,
    backgroundColor: colors.pinkPale,
    borderRadius: 30,
  },
  stage: {
    flex: 1,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
  },
  stageWord: { ...tight, fontFamily: fonts.strong, fontSize: 16, color: colors.ink },
  foot: { paddingTop: 10, paddingHorizontal: 20, backgroundColor: colors.white },
  line: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  strong: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.ink },
  plain: { ...tight, fontFamily: fonts.body, fontSize: 17, color: colors.muted },
  change: {
    minHeight: 44,
    justifyContent: "center",
    marginRight: -4,
    paddingHorizontal: 16,
    backgroundColor: colors.cloud,
    borderRadius: 22,
  },
});
