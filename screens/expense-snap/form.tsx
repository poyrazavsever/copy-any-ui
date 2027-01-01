import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import Animated, { FadeInDown, useReducedMotion } from "react-native-reanimated";
import { KINDS, type Receipt, rate, TRIP, taxIn } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = {
  receipt: Receipt;
  /** Comes in once the paper has been read. */
  late: boolean;
  onChange: (receipt: Receipt) => void;
};

/** What was read from the paper. Everything can be put right by hand. */
export function Form({ receipt, late, onChange }: Props) {
  const still = useReducedMotion();
  return (
    <Animated.View
      entering={still || !late ? undefined : FadeInDown.delay(950).duration(320)}
      style={styles.form}
    >
      <View style={styles.pair}>
        <Money
          name="Amount"
          cents={receipt.cents}
          // A new amount brings its own tax; the tax can still be typed over.
          onCents={(cents) =>
            onChange({ ...receipt, cents, tax: taxIn(cents, rate(receipt.kind)) })
          }
        />
        <Money
          name="Tax in it"
          quiet
          cents={receipt.tax}
          onCents={(tax) => onChange({ ...receipt, tax: Math.min(tax, receipt.cents) })}
        />
      </View>
      <Choice
        label="Day"
        words={TRIP.days.map((day) => `${day.short} ${day.date}`)}
        at={receipt.day}
        onPick={(day) => onChange({ ...receipt, day })}
      />
      <Choice
        label="Kind"
        words={KINDS.map((kind) => kind.name)}
        at={KINDS.findIndex((kind) => kind.id === receipt.kind)}
        onPick={(at) => {
          const kind = KINDS[at]?.id ?? "other";
          onChange({ ...receipt, kind, tax: taxIn(receipt.cents, rate(kind)) });
        }}
      />
      <Choice
        label="Paid with"
        words={["Company card", "My own money"]}
        at={receipt.own ? 1 : 0}
        onPick={(at) => onChange({ ...receipt, own: at === 1 })}
      />
    </Animated.View>
  );
}

type MoneyProps = {
  name: string;
  cents: number;
  quiet?: boolean;
  onCents: (cents: number) => void;
};

function Money({ name, cents, quiet, onCents }: MoneyProps) {
  // Kept as typed while the finger is in the field, so a half written "12." stays.
  const [typed, setTyped] = useState<string | null>(null);
  return (
    <View style={{ flex: quiet ? 2 : 3 }}>
      <Text aria-hidden maxFontSizeMultiplier={1.2} style={styles.name}>
        {name}
      </Text>
      <View style={styles.line}>
        <Text aria-hidden maxFontSizeMultiplier={1.05} style={[styles.money, quiet && styles.less]}>
          €
        </Text>
        <TextInput
          aria-label={`${name}, in euros`}
          value={typed ?? (cents / 100).toFixed(2)}
          onChangeText={(text) => {
            const clean = text
              .replace(",", ".")
              .replace(/[^0-9.]/g, "")
              .slice(0, 7);
            setTyped(clean);
            onCents(Math.round((Number.parseFloat(clean) || 0) * 100));
          }}
          onBlur={() => setTyped(null)}
          selectTextOnFocus
          inputMode="decimal"
          maxFontSizeMultiplier={1.05}
          selectionColor={colors.violet}
          style={[styles.money, styles.input, quiet && styles.less]}
        />
      </View>
    </View>
  );
}

type ChoiceProps = { label: string; words: string[]; at: number; onPick: (at: number) => void };

function Choice({ label, words, at, onPick }: ChoiceProps) {
  return (
    <View role="radiogroup" aria-label={label} style={styles.choice}>
      {words.map((word, index) => (
        <Pressable
          key={word}
          role="radio"
          aria-checked={index === at}
          onPress={() => onPick(index)}
          style={[styles.option, index === at && { backgroundColor: colors.violet }]}
        >
          <Text
            maxFontSizeMultiplier={1.1}
            style={[styles.word, index === at && { color: colors.white }]}
          >
            {word}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 12, paddingTop: 18, paddingBottom: 12, paddingHorizontal: 20 },
  pair: { flexDirection: "row", gap: 20 },
  name: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
  line: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 2,
    borderColor: colors.violet,
  },
  money: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 32,
    letterSpacing: -0.8,
    color: colors.ink,
  },
  less: { fontSize: 24 },
  input: { flex: 1, minWidth: 0, height: 52, padding: 0 },
  choice: { flexDirection: "row", backgroundColor: colors.pale, borderRadius: 4 },
  option: {
    flex: 1,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 4,
  },
  word: { ...tight, fontFamily: fonts.medium, fontSize: 15, color: colors.ink },
});
