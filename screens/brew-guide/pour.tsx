import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Cone } from "./cone";
import { clock, inJug, plan, type Recipe } from "./data";
import { Back, Button } from "./parts";
import { colors, fonts, tight } from "./theme";
import { useBrew } from "./use-brew";

type Props = { recipe: Recipe; from: number; onDone: () => void; onBack: () => void };

/** The clock, what to do now, and the cone doing it. */
export function PourPage({ recipe, from, onDone, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { pours, over } = plan(recipe.cups);
  const { at, second, running, run, pause, jump } = useBrew(from, over);
  const [room, setRoom] = useState(0);

  const now = pours.reduce((last, one, index) => (second >= one.start ? index : last), 0);
  const pour = pours[now];
  const next = pours[now + 1];
  const pouring = pour !== undefined && second < pour.end;
  const last = !next && !pouring;

  const words = () => {
    if (second >= over) return ["Ready", `About ${inJug(recipe)} g in the jug`];
    if (pouring && now === 0) return [`Pour to ${pour.to} g`, "Just wet all the coffee"];
    if (pouring) return [`Pour to ${pour.to} g`, "Circle slowly"];
    return [
      "Wait",
      next ? `Next pour at ${clock(next.start)}` : `It runs through by ${clock(over)}`,
    ];
  };
  const [what, how] = words();

  return (
    <View style={[styles.page, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.top}>
          <Back onPress={onBack} />
          <Text role="timer" allowFontScaling={false} style={styles.time}>
            {clock(second)}
          </Text>
        </View>
        <View aria-live="polite" style={styles.words}>
          <Text maxFontSizeMultiplier={1.1} style={styles.what}>
            {what}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.how}>
            {how}
          </Text>
        </View>
        <View style={styles.cone} onLayout={(event) => setRoom(event.nativeEvent.layout.height)}>
          {room > 0 && <Cone at={at} pours={pours} over={over} size={Math.min(room, 460)} />}
        </View>
      </ScrollView>
      <View style={styles.pours}>
        {pours.map((one, index) => (
          <Pressable
            key={one.to}
            role="button"
            aria-label={`Go to pour ${index + 1}, to ${one.to} grams`}
            aria-current={index === now ? "step" : undefined}
            onPress={() => jump(one.start)}
            style={({ pressed }) => [styles.pour, pressed && { opacity: 0.5 }]}
          >
            <View style={[styles.line, index <= now && { backgroundColor: colors.copper }]} />
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.to, index === now && { color: colors.petrol, fontFamily: fonts.big }]}
            >
              {one.to} g
            </Text>
          </Pressable>
        ))}
      </View>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        {last ? (
          <Button word="It has run through" onPress={onDone} />
        ) : (
          <Button
            quiet={running}
            word={running ? "Pause" : second === 0 ? "Start the clock" : "Go on"}
            onPress={running ? pause : run}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  scroll: { flexGrow: 1, paddingHorizontal: 20 },
  top: { flexDirection: "row", justifyContent: "space-between" },
  time: {
    ...tight,
    letterSpacing: -3,
    fontFamily: fonts.big,
    fontSize: 84,
    lineHeight: 92,
    fontVariant: ["tabular-nums"],
    color: colors.petrol,
  },
  words: { alignItems: "flex-end" },
  what: { ...tight, fontFamily: fonts.big, fontSize: 28, lineHeight: 34, color: colors.copper },
  how: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 25, color: colors.muted },
  cone: { flex: 1, minHeight: 210, marginTop: 14, marginBottom: 10, alignItems: "center" },
  pours: { flexDirection: "row", gap: 8, paddingHorizontal: 20 },
  pour: { flex: 1, minHeight: 48, justifyContent: "center", gap: 7 },
  line: { height: 8, borderRadius: 4, backgroundColor: colors.mist },
  to: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 21,
    color: colors.muted,
  },
  foot: { paddingHorizontal: 20, paddingTop: 10 },
});
