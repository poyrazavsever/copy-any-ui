import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, isLow, pots, type Tea } from "./data";
import { colors, fonts, tight } from "./theme";

const LID = 16;

type Props = { teas: Tea[]; onPick: (id: string) => void };

/** Eight low tins in one stack, the coolest water on top. Tap one to brew it. */
export function Shelf({ teas, onPick }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  /** The narrowest phones have no room for it; the cup page says it too. */
  const roomy = width >= 350;
  const top = insets.top + 14;
  const bottom = Math.max(insets.bottom, 14);
  const tin = Math.max(55, Math.min(84, (height - top - bottom - 78) / teas.length));

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={[styles.scroll, { paddingTop: top, paddingBottom: bottom }]}
    >
      <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.title}>
        Which tea?
      </Text>
      <View>
        {teas.map((tea) => (
          <Pressable
            key={tea.id}
            role="button"
            aria-label={`${tea.name}, ${tea.heat} degrees, ${clock(tea.draws[0] ?? 0)}${isLow(tea) ? `, ${pots(tea)} pots left` : ""}`}
            onPress={() => onPick(tea.id)}
            style={({ pressed }) => [
              { height: tin },
              pressed && { transform: [{ translateX: 14 }] },
            ]}
          >
            <View style={[styles.lid, { backgroundColor: tea.color }]} />
            <View style={styles.body}>
              <Text maxFontSizeMultiplier={1.1} style={[styles.name, !roomy && { fontSize: 19 }]}>
                {tea.name}
              </Text>
              {roomy && isLow(tea) && (
                <Text maxFontSizeMultiplier={1.1} style={styles.low}>
                  {pots(tea)} left
                </Text>
              )}
              <Text maxFontSizeMultiplier={1.1} style={[styles.low, styles.time]}>
                {clock(tea.draws[0] ?? 0)}
              </Text>
              <Text maxFontSizeMultiplier={1.1} style={styles.heat}>
                {tea.heat}°
              </Text>
            </View>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  scroll: { flexGrow: 1, justifyContent: "space-between", paddingHorizontal: 20 },
  title: {
    ...tight,
    marginBottom: 20,
    letterSpacing: -1.4,
    fontFamily: fonts.light,
    fontSize: 46,
    lineHeight: 54,
    color: colors.ink,
  },
  lid: { height: LID, borderRadius: 5 },
  /** A little narrower than its lid, as tins are. */
  body: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginHorizontal: 7,
    paddingHorizontal: 13,
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
    backgroundColor: colors.tin,
  },
  name: {
    ...tight,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 21,
    lineHeight: 28,
    color: colors.ink,
  },
  low: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.muted },
  time: { color: colors.ink, fontSize: 18, fontVariant: ["tabular-nums"] },
  heat: {
    ...tight,
    minWidth: 62,
    textAlign: "right",
    fontFamily: fonts.light,
    fontSize: 30,
    lineHeight: 36,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
});
