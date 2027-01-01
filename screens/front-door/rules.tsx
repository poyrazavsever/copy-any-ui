import { Minus, Plus } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Area } from "./area";
import { clock, type Rules, TONES, WHENS } from "./data";
import { Top } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { rules: Rules; onChange: (rules: Rules) => void; onBack: () => void };
const DAY = 24 * 60;

/** What the door may see, who may open it, and when it keeps quiet. */
export function RulesPage({ rules, onChange, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { quiet } = rules;
  const shift = (side: "from" | "to", by: number) =>
    onChange({ ...rules, quiet: { ...quiet, [side]: (quiet[side] + by + DAY) % DAY } });

  return (
    <View style={styles.page}>
      <Top title="Rules" onBack={onBack} />
      <ScrollView contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 28 }]}>
        <Area seen={rules.seen} onChange={(seen) => onChange({ ...rules, seen })} />
        <Text maxFontSizeMultiplier={1.3} style={styles.note}>
          Pull the edges in. What you cut off is never filmed. The rest stays at home for seven
          days.
        </Text>

        <Title words="Who may open" />
        {rules.people.map((person) => (
          <View key={person.name} style={styles.person}>
            <Text maxFontSizeMultiplier={1.2} style={styles.name}>
              {person.name}
            </Text>
            <Choice
              label={`When ${person.name} may open`}
              words={WHENS}
              chosen={person.when}
              onPick={(when) =>
                onChange({
                  ...rules,
                  people: rules.people.map((one) =>
                    one.name === person.name ? { ...one, when } : one,
                  ),
                })
              }
            />
          </View>
        ))}
        <Text maxFontSizeMultiplier={1.3} style={styles.note}>
          Day means from 8:00 to 18:00.
        </Text>

        <Title words="The bell" />
        <Choice
          label="Ring tone"
          words={TONES}
          chosen={rules.tone}
          onPick={(tone) => onChange({ ...rules, tone })}
        />

        <View style={styles.between}>
          <Title words="Quiet hours" />
          <Pressable
            role="switch"
            aria-checked={quiet.on}
            aria-label="Quiet hours"
            onPress={() => onChange({ ...rules, quiet: { ...quiet, on: !quiet.on } })}
            style={styles.touch}
          >
            <View style={[styles.track, quiet.on && styles.trackOn]}>
              <View style={[styles.knob, quiet.on && { backgroundColor: colors.onPorch }]} />
            </View>
          </Pressable>
        </View>
        {quiet.on && (
          <>
            <Hour word="From" at={quiet.from} onShift={(by) => shift("from", by)} />
            <Hour word="Until" at={quiet.to} onShift={(by) => shift("to", by)} />
          </>
        )}
      </ScrollView>
    </View>
  );
}

const Title = ({ words }: { words: string }) => (
  <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
    {words}
  </Text>
);

type ChoiceProps<Word extends string> = {
  label: string;
  words: Word[];
  chosen: string;
  onPick: (word: Word) => void;
};

function Choice<Word extends string>({ label, words, chosen, onPick }: ChoiceProps<Word>) {
  return (
    <View role="radiogroup" aria-label={label} style={styles.choice}>
      {words.map((word) => (
        <Pressable
          key={word}
          role="radio"
          aria-checked={word === chosen}
          aria-label={word}
          onPress={() => onPick(word)}
          style={[styles.option, word === chosen && { backgroundColor: colors.white }]}
        >
          <Text
            maxFontSizeMultiplier={1.1}
            style={[styles.optionWord, word === chosen && { color: colors.onPorch }]}
          >
            {word}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

function Hour({ word, at, onShift }: { word: string; at: number; onShift: (by: number) => void }) {
  return (
    <View style={styles.hour}>
      <Text maxFontSizeMultiplier={1.2} style={styles.word}>
        {word}
      </Text>
      {[-30, 30].map((by) => {
        const Icon = by < 0 ? Minus : Plus;
        return (
          <Pressable
            key={by}
            role="button"
            aria-label={`${word}, half an hour ${by < 0 ? "earlier" : "later"}`}
            onPress={() => onShift(by)}
            style={({ pressed }) => [styles.step, pressed && { opacity: 0.6 }]}
          >
            <Icon size={20} strokeWidth={2.2} color={colors.white} />
          </Pressable>
        );
      })}
      <Text maxFontSizeMultiplier={1.2} style={styles.at}>
        {clock(at)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.dusk },
  scroll: { paddingTop: 16, paddingHorizontal: 20 },
  note: {
    ...tight,
    marginTop: 10,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 23,
    color: colors.muted,
  },
  title: {
    ...tight,
    marginTop: 30,
    marginBottom: 12,
    fontFamily: fonts.strong,
    fontSize: 22,
    color: colors.white,
  },
  person: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  name: { ...tight, width: 72, fontFamily: fonts.strong, fontSize: 18, color: colors.white },
  choice: { flex: 1, flexDirection: "row", backgroundColor: colors.raised, borderRadius: 24 },
  option: {
    flex: 1,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
  },
  optionWord: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.muted },
  between: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" },
  touch: { height: 48, justifyContent: "center" },
  track: { width: 58, height: 34, padding: 4, backgroundColor: colors.edge, borderRadius: 17 },
  trackOn: { alignItems: "flex-end", backgroundColor: colors.porch },
  knob: { width: 26, height: 26, backgroundColor: colors.white, borderRadius: 13 },
  hour: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 56 },
  word: { ...tight, flex: 1, fontFamily: fonts.body, fontSize: 18, color: colors.white },
  step: {
    width: 46,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.raised,
    borderRadius: 23,
  },
  at: {
    ...tight,
    width: 64,
    textAlign: "right",
    fontFamily: fonts.strong,
    fontSize: 20,
    fontVariant: ["tabular-nums"],
    color: colors.white,
  },
});
