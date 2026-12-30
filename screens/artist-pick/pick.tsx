import { ArrowRight, Check } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ARTISTS, artist, FULL } from "./data";
import { Lineup, type Spot } from "./lineup";
import { Portrait } from "./portrait";
import { colors, fonts, tight } from "./theme";

const SIDE = 20;
const GAP = 12;

type Props = {
  picked: string[];
  /** These three are the mix that is already playing. */
  same: boolean;
  onPick: (ids: string[]) => void;
  onDone: () => void;
};

/** Six portraits on top; the ones you pick line up on the lemon stage below. */
export function Pick({ picked, same, onPick, onDone }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [spots, setSpots] = useState<Record<string, Spot>>({});
  const [grid, setGrid] = useState(0);
  const [stage, setStage] = useState(0);

  const cell = (width - SIDE * 2 - GAP * 2) / 3;
  const face = Math.min(cell, height * 0.15);
  const left = FULL - picked.length;
  const full = left === 0;

  const toggle = (id: string) => {
    if (picked.includes(id)) onPick(picked.filter((one) => one !== id));
    else if (!full) onPick([...picked, id]);
  };

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 12 }]}>
        <View style={styles.head}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.2}
            style={[styles.title, { fontSize: Math.min(38, width * 0.092) }]}
          >
            Pick three artists
          </Text>
          <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.hint}>
            {full
              ? "That is three. Tap one to swap."
              : left === FULL
                ? "Their songs become your mix."
                : `${left === 1 ? "One" : "Two"} more to go.`}
          </Text>
        </View>

        <View style={styles.grid} onLayout={(event) => setGrid(event.nativeEvent.layout.y)}>
          {ARTISTS.map((one) => {
            const on = picked.includes(one.id);
            return (
              <Pressable
                key={one.id}
                role="checkbox"
                aria-checked={on}
                aria-disabled={full && !on}
                aria-label={one.name}
                onPress={() => toggle(one.id)}
                onLayout={(event) => {
                  const { x, y } = event.nativeEvent.layout;
                  setSpots((all) => ({ ...all, [one.id]: { x: x + cell / 2, y: y + face / 2 } }));
                }}
                style={({ pressed }) => [
                  styles.cell,
                  { width: cell },
                  pressed && (on || !full) && styles.pressed,
                ]}
              >
                <View style={full && !on && styles.waiting}>
                  <Portrait artist={one} width={face} height={face} on={on} />
                </View>
                {on && (
                  <View style={[styles.tick, { left: cell / 2 + face / 2 - 26 }]}>
                    <Check size={16} strokeWidth={3} color={colors.lemon} />
                  </View>
                )}
                <Text
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.2}
                  style={[styles.name, { fontSize: Math.min(15, width * 0.041) }]}
                >
                  {one.name}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.stage} onLayout={(event) => setStage(event.nativeEvent.layout.y)}>
          {/* Waits for the layout, so everybody knows where they come from. */}
          {stage > 0 && (
            <Lineup
              people={picked.flatMap((id) => artist(id) ?? [])}
              face={face}
              from={(id) => {
                const spot = spots[id];
                return spot && { x: spot.x, y: spot.y + grid - stage };
              }}
            />
          )}
        </View>
      </ScrollView>

      <Pressable
        role="button"
        aria-disabled={!full}
        disabled={!full}
        onPress={onDone}
        style={({ pressed }) => [
          styles.button,
          { paddingBottom: insets.bottom + 20 },
          pressed && styles.pressed,
        ]}
      >
        <Text
          maxFontSizeMultiplier={1.3}
          style={[styles.buttonText, !full && { color: colors.onInkMuted }]}
        >
          {same && full ? "Back to my mix" : "Make my mix"}
        </Text>
        <ArrowRight size={24} color={full ? colors.white : colors.onInkMuted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.mist },
  scroll: { flexGrow: 1 },
  head: { paddingHorizontal: SIDE, gap: 4 },
  title: { ...tight, fontFamily: fonts.bold, letterSpacing: -1.2, color: colors.ink },
  hint: { ...tight, fontFamily: fonts.body, fontSize: 17, color: colors.muted },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    columnGap: GAP,
    rowGap: 12,
    paddingHorizontal: SIDE,
    paddingTop: 18,
    paddingBottom: 18,
  },
  cell: { alignItems: "center", gap: 6 },
  waiting: { opacity: 0.45 },
  tick: {
    position: "absolute",
    top: -2,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.ink,
  },
  name: { ...tight, fontFamily: fonts.bold, color: colors.ink },
  // The stage is the floor of the page: whoever is picked stands on the button.
  stage: { flexGrow: 1, minHeight: 150, backgroundColor: colors.lemon },
  button: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SIDE,
    paddingTop: 20,
    backgroundColor: colors.ink,
  },
  buttonText: { ...tight, fontFamily: fonts.bold, fontSize: 20, color: colors.white },
  pressed: { opacity: 0.7 },
});
