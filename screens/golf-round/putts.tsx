import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Head } from "./clubs";
import { Button } from "./parts";
import { colors, fonts, tight } from "./theme";

const CHOICES = [0, 1, 2, 3, 4];

type Props = { strokes: number; onUndo: () => void; onFinish: (putts: number) => void };

/** On the green: how many putts, then the hole goes on the card. */
export function Putts({ strokes, onUndo, onFinish }: Props) {
  const insets = useSafeAreaInsets();
  const [putts, setPutts] = useState(2);
  return (
    <View style={[styles.panel, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <Head title={`On the green in ${strokes}. Putts?`} onUndo={onUndo} />
      <View role="radiogroup" aria-label="Putts" style={styles.row}>
        {CHOICES.map((count) => {
          const on = count === putts;
          return (
            <Pressable
              key={count}
              role="radio"
              aria-checked={on}
              aria-label={`${count} ${count === 1 ? "putt" : "putts"}`}
              onPress={() => setPutts(count)}
              style={[styles.choice, on && { backgroundColor: colors.ink }]}
            >
              <Text
                maxFontSizeMultiplier={1.3}
                style={[styles.count, on && { color: colors.white }]}
              >
                {count}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.action}>
        <Button word={`Write down ${strokes + putts}`} onPress={() => onFinish(putts)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { paddingTop: 4, backgroundColor: colors.paper },
  row: { flexDirection: "row", paddingHorizontal: 20 },
  choice: {
    flex: 1,
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
  },
  count: { ...tight, fontFamily: fonts.heavy, fontSize: 28, lineHeight: 34, color: colors.ink },
  action: { paddingHorizontal: 20, paddingTop: 12 },
});
