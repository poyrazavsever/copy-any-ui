import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import type { House } from "./data";
import { Bar, Button, Foot } from "./parts";
import { Photos } from "./photos";
import { colors, EDGE, fonts, tight } from "./theme";

type Props = {
  houses: House[];
  index: number;
  onIndex: (index: number) => void;
  onBack: () => void;
  onVisit: () => void;
};

export function Project({ houses, index, onIndex, onBack, onVisit }: Props) {
  const { width } = useWindowDimensions();
  const house = houses[index];
  const name = Math.min(width * 0.145, 60);
  const facts = [
    ["Finished", String(house.year)],
    ["Floor area", house.area],
    ["Walls", house.walls],
    ["Time on site", house.took],
  ];

  const step = (label: string, to: number, Icon: typeof ChevronRight) => {
    const off = to < 0 || to >= houses.length;
    return (
      <Pressable
        role="button"
        aria-label={label}
        aria-disabled={off}
        disabled={off}
        onPress={() => onIndex(to)}
        style={({ pressed }) => [styles.step, (off || pressed) && { opacity: 0.35 }]}
      >
        <Icon size={28} strokeWidth={1.5} color={colors.ink} />
      </Pressable>
    );
  };

  return (
    <View style={styles.page}>
      <Bar back="Houses" onBack={onBack}>
        <View style={styles.steps}>
          {step("Previous house", index - 1, ChevronLeft)}
          {step("Next house", index + 1, ChevronRight)}
        </View>
      </Bar>
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
        <Photos houses={houses} index={index} onIndex={onIndex} />
        <View style={styles.words} aria-live="polite">
          <Text
            role="heading"
            maxFontSizeMultiplier={1.15}
            style={[styles.name, { fontSize: name, lineHeight: name * 1.06 }]}
          >
            {house.name}
          </Text>
          <Text maxFontSizeMultiplier={1.5} style={styles.text}>
            {house.text}
          </Text>
          <View>
            {facts.map(([label, value]) => (
              <View key={label} style={styles.fact}>
                <Text style={styles.label}>{label}</Text>
                <Text style={styles.value}>{value}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
      <Foot>
        <Button label={`Visit ${house.name}`} onPress={onVisit} />
      </Foot>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  steps: { flexDirection: "row", marginRight: -12 },
  step: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  words: { gap: 16, paddingTop: 22, paddingHorizontal: EDGE },
  name: { ...tight, fontFamily: fonts.light, letterSpacing: -1.6, color: colors.ink },
  text: { ...tight, fontFamily: fonts.body, fontSize: 20, lineHeight: 29, color: colors.ink },
  fact: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 16,
    paddingVertical: 13,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  label: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 24, color: colors.muted },
  value: {
    ...tight,
    flexShrink: 1,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 24,
    textAlign: "right",
    color: colors.ink,
  },
});
