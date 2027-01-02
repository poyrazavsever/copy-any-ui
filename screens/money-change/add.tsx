import { X } from "lucide-react-native";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Code, find } from "./data";
import { convert, price, rate } from "./money";
import { Arrive, MainButton } from "./parts";
import { colors, fonts, GROUND, tight } from "./theme";

type AddProps = {
  leg: Code;
  other: Code;
  amount: string;
  onAdd: (what: string, paid: number) => void;
  onClose: () => void;
};

/** Write down a spend in the money you paid with. The other currency follows as you type. */
export function AddSpend({ leg, other, amount, onAdd, onClose }: AddProps) {
  const insets = useSafeAreaInsets();
  const [what, setWhat] = useState("");
  const [text, setText] = useState(amount);
  const [asked, setAsked] = useState(false);
  const { ground, ink } = GROUND[leg];
  const paid = Number(text) || 0;
  const field = [styles.input, { color: ink, borderColor: ink }];

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.cover}
    >
      <Pressable role="button" aria-label="Close" onPress={onClose} style={styles.scrim} />
      <Arrive y={120}>
        <ScrollView
          bounces={false}
          keyboardShouldPersistTaps="handled"
          style={{ backgroundColor: ground }}
          contentContainerStyle={[styles.sheet, { paddingBottom: insets.bottom + 20 }]}
        >
          <View style={styles.head}>
            <Text role="heading" maxFontSizeMultiplier={1.3} style={[styles.title, { color: ink }]}>
              {`Spent in ${find(leg).country}`}
            </Text>
            <Pressable role="button" aria-label="Close" onPress={onClose} style={styles.close}>
              <X size={28} color={ink} strokeWidth={2.4} />
            </Pressable>
          </View>
          <Text style={[styles.label, { color: ink }]}>What for</Text>
          <TextInput
            aria-label="What for"
            value={what}
            onChangeText={setWhat}
            maxLength={40}
            selectionColor={ink}
            style={field}
          />
          <Text style={[styles.label, { color: ink }]}>{`Paid in ${find(leg).symbol}`}</Text>
          <TextInput
            aria-label={`Paid in ${find(leg).name}`}
            inputMode="decimal"
            value={text}
            // Some keyboards only have a comma. Anything that is not a price is left out.
            onChangeText={(next) => {
              const clean = next.replace(",", ".");
              if (/^\d{0,7}(\.\d{0,2})?$/.test(clean)) setText(clean);
            }}
            selectionColor={ink}
            style={[field, styles.big]}
          />
          <Text aria-live="polite" style={[styles.note, { color: ink }]}>
            {asked && !(what.trim() && paid)
              ? "It needs a name and a price."
              : `That is ${price(convert(paid, leg, other), other)} at ${rate(leg, other)}`}
          </Text>
          <View style={styles.action}>
            <MainButton
              word="Add it"
              onPress={() => (what.trim() && paid ? onAdd(what.trim(), paid) : setAsked(true))}
            />
          </View>
        </ScrollView>
      </Arrive>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  cover: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 2,
    justifyContent: "flex-end",
  },
  scrim: { flex: 1, minHeight: 44, backgroundColor: colors.shade },
  sheet: { paddingHorizontal: 20, paddingTop: 14 },
  head: { flexDirection: "row", alignItems: "center", marginRight: -12, marginBottom: 10 },
  title: { ...tight, flex: 1, fontFamily: fonts.bold, fontSize: 26 },
  close: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  label: { ...tight, fontFamily: fonts.body, fontSize: 16 },
  input: {
    ...tight,
    minHeight: 48,
    marginBottom: 18,
    paddingVertical: 6,
    paddingHorizontal: 0,
    borderBottomWidth: 2,
    fontFamily: fonts.bold,
    fontSize: 22,
  },
  big: { fontSize: 48, minHeight: 68, marginBottom: 12, letterSpacing: -1 },
  note: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22 },
  action: { flexDirection: "row", marginTop: 20 },
});
