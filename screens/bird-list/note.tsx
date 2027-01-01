import { Minus, Plus } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BirdShape } from "./bird-shape";
import { BIRDS, type BirdId, birdOf, type Note, PLACES, SHAPES, TODAY } from "./data";
import { Back, Button } from "./parts";
import { colors, fonts, tight } from "./theme";

type Made = Pick<Note, "heard" | "count" | "place">;
type Props = {
  bird: BirdId;
  onBird: (id: BirdId) => void;
  onSave: (note: Made) => void;
  onBack: () => void;
};

export function NotePage({ bird, onBird, onSave, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [heard, setHeard] = useState(false);
  const [count, setCount] = useState(1);
  const [place, setPlace] = useState("Lake");
  const shape = SHAPES[bird];
  const room = Math.max(120, height * 0.22);
  const tall = Math.min(room, ((width - 80) * shape.foot) / shape.size[0]);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 4, paddingBottom: 20 }}>
        <View style={styles.top}>
          <Back onPress={onBack} />
          <Text maxFontSizeMultiplier={1.2} style={styles.date}>
            {TODAY.text}
          </Text>
        </View>
        <View aria-hidden style={[styles.big, { height: room }]}>
          <BirdShape id={bird} tall={tall} />
        </View>
        <Text role="heading" aria-live="polite" maxFontSizeMultiplier={1.1} style={styles.name}>
          {birdOf(bird).name}
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.birds}
          role="radiogroup"
          aria-label="Which bird"
        >
          {[...BIRDS]
            // The one you came with stands first.
            .sort((a, b) => Number(b.id === "kingfisher") - Number(a.id === "kingfisher"))
            .map((one) => (
              <Pressable
                key={one.id}
                role="radio"
                aria-checked={one.id === bird}
                aria-label={one.name}
                onPress={() => onBird(one.id)}
                style={[styles.pick, one.id === bird && styles.picked]}
              >
                <BirdShape id={one.id} tall={one.id === "heron" ? 50 : one.wire * 1.15} />
              </Pressable>
            ))}
        </ScrollView>
        <View style={styles.form}>
          <Row name="I">
            <Choice word="Saw it" on={!heard} onPress={() => setHeard(false)} />
            <Choice word="Heard it" on={heard} onPress={() => setHeard(true)} />
          </Row>
          <View style={styles.count}>
            <Text maxFontSizeMultiplier={1.2} style={styles.label}>
              How many
            </Text>
            <Step label="One less" off={count < 2} onPress={() => setCount(count - 1)}>
              <Minus size={22} color={colors.green} />
            </Step>
            <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.number}>
              {count}
            </Text>
            <Step label="One more" off={count > 98} onPress={() => setCount(count + 1)}>
              <Plus size={22} color={colors.green} />
            </Step>
          </View>
          <Row name="Where">
            {PLACES.map((one) => (
              <Choice key={one} word={one} on={one === place} onPress={() => setPlace(one)} />
            ))}
          </Row>
          <Text maxFontSizeMultiplier={1.3} style={styles.nest}>
            Found a nest? Keep the place to yourself.
          </Text>
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Button word="Put it on the wire" onPress={() => onSave({ heard, count, place })} />
      </View>
    </View>
  );
}

function Row({ name, children }: { name: string; children: ReactNode }) {
  return (
    <View role="radiogroup" aria-label={name} style={styles.row}>
      {children}
    </View>
  );
}

function Choice({ word, on, onPress }: { word: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      role="radio"
      aria-checked={on}
      onPress={onPress}
      style={[styles.choice, on && { backgroundColor: colors.green }]}
    >
      <Text maxFontSizeMultiplier={1.15} style={[styles.choiceWord, on && { color: colors.white }]}>
        {word}
      </Text>
    </Pressable>
  );
}

type StepProps = { label: string; off: boolean; onPress: () => void; children: ReactNode };

function Step({ label, off, onPress, children }: StepProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.step, (off || pressed) && { opacity: 0.4 }]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.sky },
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  date: { ...tight, fontFamily: fonts.body, fontSize: 17, color: colors.green },
  big: { alignItems: "center", justifyContent: "flex-end" },
  name: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 40,
    lineHeight: 46,
    letterSpacing: -1.2,
    textAlign: "center",
    marginTop: 12,
    color: colors.green,
  },
  birds: { paddingHorizontal: 12, marginTop: 10 },
  pick: {
    minWidth: 62,
    height: 66,
    alignItems: "center",
    justifyContent: "flex-end",
    paddingHorizontal: 9,
    paddingBottom: 8,
    borderBottomWidth: 2.5,
    borderColor: colors.green,
  },
  picked: { borderBottomWidth: 7, paddingBottom: 3.5, borderColor: colors.berry },
  form: { gap: 10, paddingTop: 22, paddingHorizontal: 20 },
  row: { flexDirection: "row", gap: 8 },
  choice: {
    flexGrow: 1,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
    backgroundColor: colors.white,
    borderRadius: 24,
  },
  choiceWord: { ...tight, fontFamily: fonts.body, fontSize: 17, color: colors.green },
  count: { flexDirection: "row", alignItems: "center", paddingLeft: 4 },
  label: { ...tight, flex: 1, fontFamily: fonts.body, fontSize: 18, color: colors.green },
  number: {
    ...tight,
    minWidth: 48,
    fontFamily: fonts.strong,
    fontSize: 24,
    textAlign: "center",
    color: colors.green,
  },
  step: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
    borderRadius: 24,
  },
  nest: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.greenSoft },
  foot: { paddingTop: 8, paddingHorizontal: 20 },
});
