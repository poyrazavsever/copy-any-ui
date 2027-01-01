import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { arrival, capital, euros, type Plan, type PotId, pace } from "./data";
import { Jar } from "./jar";
import { Button } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { plan: Plan; onOpen: (id: PotId) => void; onPlan: () => void };

export function Pots({ plan, onOpen, onPlan }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { pots } = plan;
  const big = Math.min(width * 0.2, height * 0.115, 88);

  // A pot for twice the money is twice as large on the shelf.
  const sizes = pots.map((pot) => Math.sqrt(pot.goal));
  const all = sizes.reduce((sum, size) => sum + size, 0);
  const room = Math.min(width - 48 - 16 * (pots.length - 1), height * 0.42);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={[styles.wall, { paddingTop: insets.top + height * 0.025 }]}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.05}
            style={[styles.total, { fontSize: big, lineHeight: big * 1.12 }]}
          >
            {euros(pots.reduce((sum, pot) => sum + pot.saved, 0))}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.under}>
            saved in three pots
          </Text>
          <View style={styles.shelf}>
            {pots.map((pot, index) => (
              <Pressable
                key={pot.id}
                role="button"
                aria-label={`Open ${pot.name}`}
                onPress={() => onOpen(pot.id)}
                style={({ pressed }) => pressed && { transform: [{ scale: 0.97 }] }}
              >
                <Jar
                  width={((sizes[index] ?? 0) / all) * room}
                  level={pot.saved / pot.goal}
                  color={pot.color}
                  pale={pot.pale}
                  tall={height < 620 ? 1.05 : 1.45}
                />
              </Pressable>
            ))}
          </View>
        </View>
        <View style={styles.rows}>
          {pots.map((pot) => (
            <Pressable
              key={pot.id}
              role="button"
              onPress={() => onOpen(pot.id)}
              style={({ pressed }) => [styles.row, pressed && { opacity: 0.55 }]}
            >
              <View style={[styles.mark, { backgroundColor: pot.color }]} />
              <View style={styles.words}>
                <Text maxFontSizeMultiplier={1.2} style={styles.name}>
                  {pot.name}
                </Text>
                <Text maxFontSizeMultiplier={1.2} style={styles.small}>
                  {capital(arrival(pot.goal - pot.saved, pace(plan, pot.id)))}
                </Text>
              </View>
              <Text maxFontSizeMultiplier={1.2} style={styles.small}>
                <Text style={styles.sum}>{euros(pot.saved)}</Text>
                {` of ${euros(pot.goal)}`}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <Button word="Weekly plan" onPress={onPlan} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  wall: { flex: 1, paddingHorizontal: 24, backgroundColor: colors.shelf },
  total: { ...tight, fontFamily: fonts.round, color: colors.ink },
  under: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 24, color: colors.ink },
  shelf: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingTop: 20,
  },
  rows: { paddingHorizontal: 24, paddingTop: 12 },
  row: { minHeight: 64, flexDirection: "row", alignItems: "center", gap: 14 },
  mark: { width: 14, height: 14, borderRadius: 7 },
  words: { flex: 1 },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 18, lineHeight: 24, color: colors.ink },
  small: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.muted },
  sum: { fontFamily: fonts.round, fontSize: 20, color: colors.ink },
});
