import { Minus, Plus, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { euros, type Line } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = {
  line: Line;
  open: boolean;
  onOpen: () => void;
  onChange: (part: Partial<Line>) => void;
  onRemove: () => void;
};

/** A line of the invoice. Touched, it turns into its own small form and stays in its place. */
export function LineRow({ line, open, onOpen, onChange, onRemove }: Props) {
  if (open) return <Form line={line} onChange={onChange} onRemove={onRemove} />;
  return (
    <Pressable
      role="button"
      aria-label={`Change ${line.name || "this line"}, ${euros(line.count * line.price)}`}
      onPress={onOpen}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.5 }]}
    >
      <View style={styles.words}>
        <Text maxFontSizeMultiplier={1.3} style={styles.name}>
          {line.name || "What did you do?"}
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.each}>
          {`${line.count} × ${euros(line.price, true)}`}
        </Text>
      </View>
      <Text maxFontSizeMultiplier={1.2} style={styles.sum}>
        {euros(line.count * line.price)}
      </Text>
    </Pressable>
  );
}

type FormProps = Pick<Props, "line" | "onChange" | "onRemove">;

function Form({ line, onChange, onRemove }: FormProps) {
  // Kept as typed, so a half written "12." does not jump under the finger.
  const [price, setPrice] = useState(line.price ? euros(line.price, true).slice(1) : "");
  const type = (text: string) => {
    const clean = text.replace(/[^0-9.]/g, "").slice(0, 8);
    setPrice(clean);
    onChange({ price: Math.round((Number.parseFloat(clean) || 0) * 100) });
  };

  return (
    <View style={styles.form}>
      <TextInput
        aria-label="What you did"
        value={line.name}
        onChangeText={(name) => onChange({ name })}
        placeholder="What did you do?"
        placeholderTextColor={colors.muted}
        maxFontSizeMultiplier={1.3}
        selectionColor={colors.greenDeep}
        style={[styles.field, styles.name]}
      />
      <View style={styles.numbers}>
        <Round
          icon="minus"
          label="One less"
          off={line.count < 2}
          onPress={() => onChange({ count: line.count - 1 })}
        />
        <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.count}>
          {line.count}
        </Text>
        <Round
          icon="plus"
          label="One more"
          off={line.count > 98}
          onPress={() => onChange({ count: line.count + 1 })}
        />
        <Text aria-hidden maxFontSizeMultiplier={1.2} style={styles.times}>
          × €
        </Text>
        <TextInput
          aria-label="Price of one, in euros"
          value={price}
          onChangeText={type}
          inputMode="decimal"
          placeholder="0"
          placeholderTextColor={colors.muted}
          maxFontSizeMultiplier={1.2}
          selectionColor={colors.greenDeep}
          style={[styles.field, styles.price]}
        />
        <Round icon="trash" label="Remove this line" onPress={onRemove} />
      </View>
    </View>
  );
}

const ICONS = { minus: Minus, plus: Plus, trash: Trash2 };
type RoundProps = {
  icon: keyof typeof ICONS;
  label: string;
  off?: boolean;
  onPress: () => void;
};

function Round({ icon, label, off, onPress }: RoundProps) {
  const Icon = ICONS[icon];
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.square,
        icon === "trash" && styles.bare,
        (pressed || off) && { opacity: 0.4 },
      ]}
    >
      <Icon size={20} strokeWidth={2.2} color={colors.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 64, flexDirection: "row", alignItems: "center", gap: 12 },
  words: { flex: 1, paddingVertical: 8 },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.ink },
  each: { ...tight, paddingTop: 2, fontFamily: fonts.body, fontSize: 15, color: colors.muted },
  sum: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 17,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  form: {
    gap: 8,
    marginHorizontal: -20,
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: "#F4F2F9",
  },
  field: {
    minHeight: 46,
    paddingVertical: 0,
    borderBottomWidth: 1.5,
    borderColor: colors.owed,
  },
  numbers: { flexDirection: "row", alignItems: "center", paddingTop: 4 },
  square: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.page,
    borderRadius: 3,
  },
  bare: { marginRight: -12, backgroundColor: "transparent" },
  count: {
    ...tight,
    width: 38,
    fontFamily: fonts.strong,
    fontSize: 18,
    textAlign: "center",
    color: colors.ink,
  },
  times: {
    ...tight,
    paddingHorizontal: 10,
    fontFamily: fonts.body,
    fontSize: 17,
    color: colors.ink,
  },
  price: {
    ...tight,
    flex: 1,
    minWidth: 40,
    fontFamily: fonts.strong,
    fontSize: 18,
    color: colors.ink,
  },
});
