import { Image } from "expo-image";
import { Minus, Plus } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { DAYS, type House, type Visit } from "./data";
import { Bar, Button, Foot } from "./parts";
import { colors, EDGE, fonts, tight } from "./theme";

type Props = {
  house: House;
  visit: Visit;
  sent: boolean;
  back: string;
  onVisit: (visit: Visit) => void;
  onSent: (sent: boolean) => void;
  onBack: () => void;
};

export function Contact({ house, visit, sent, back, onVisit, onSent, onBack }: Props) {
  const [missing, setMissing] = useState(false);
  const day = DAYS.find((option) => option.id === visit.day) ?? DAYS[0];
  const complete = visit.name.trim() !== "" && /\S+@\S+\.\S+/.test(visit.email);

  const change = (part: Partial<Visit>) => {
    onVisit({ ...visit, ...part });
    onSent(false);
    setMissing(false);
  };
  const guests = (label: string, to: number, Icon: typeof Plus) => {
    const off = to < 1 || to > 4;
    return (
      <Pressable
        role="button"
        aria-label={label}
        aria-disabled={off}
        disabled={off}
        onPress={() => change({ guests: to })}
        style={({ pressed }) => [styles.step, (off || pressed) && { opacity: 0.35 }]}
      >
        <Icon size={22} strokeWidth={1.5} color={colors.ink} />
      </Pressable>
    );
  };

  return (
    <View style={styles.page}>
      <Bar back={back} onBack={onBack} />
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.body}
      >
        <View style={styles.top}>
          <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
            {`Visit\n${house.name}`}
          </Text>
          <Image alt="" source={house.photo} style={styles.photo} />
        </View>

        <View role="radiogroup" aria-label="Day of the visit">
          {DAYS.map((option) => {
            const chosen = option.id === day.id;
            return (
              <Pressable
                key={option.id}
                role="radio"
                aria-checked={chosen}
                aria-label={`${option.day} at ${option.time}`}
                onPress={() => change({ day: option.id })}
                style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
              >
                <View style={[styles.ring, chosen && styles.ringOn]} />
                <Text style={[styles.rowWord, { flex: 1 }]}>{option.day}</Text>
                <Text style={styles.rowWord}>{option.time}</Text>
              </Pressable>
            );
          })}
          <View style={[styles.row, styles.last]}>
            <Text aria-live="polite" style={[styles.rowWord, { flex: 1 }]}>
              {visit.guests === 1 ? "Just me" : `${visit.guests} people`}
            </Text>
            {guests("One person fewer", visit.guests - 1, Minus)}
            {guests("One person more", visit.guests + 1, Plus)}
          </View>
        </View>

        <View style={styles.fields}>
          <Field label="Name" value={visit.name} onChange={(name) => change({ name })} />
          <Field label="Email" value={visit.email} onChange={(email) => change({ email })} email />
        </View>
      </ScrollView>

      <Foot>
        {(sent || missing) && (
          <Text
            aria-live="polite"
            maxFontSizeMultiplier={1.3}
            style={[styles.note, missing && { color: colors.error }]}
          >
            {missing
              ? "Add your name and a full email address."
              : "Sent. We confirm by email within a day."}
          </Text>
        )}
        <Button
          label={sent ? "Done" : "Send request"}
          onPress={() => {
            if (sent) onBack();
            else if (complete) onSent(true);
            else setMissing(true);
          }}
        />
      </Foot>
    </View>
  );
}

type FieldProps = {
  label: string;
  value: string;
  email?: boolean;
  onChange: (value: string) => void;
};

function Field({ label, value, email = false, onChange }: FieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        aria-label={label}
        value={value}
        onChangeText={onChange}
        autoCapitalize={email ? "none" : "words"}
        autoComplete={email ? "email" : "name"}
        keyboardType={email ? "email-address" : "default"}
        selectionColor={colors.ink}
        style={styles.input}
      />
    </View>
  );
}

const word = { ...tight, fontFamily: fonts.body, fontSize: 20, color: colors.ink };

const styles = StyleSheet.create({
  page: { flex: 1 },
  body: { gap: 24, paddingTop: 8, paddingBottom: 20, paddingHorizontal: EDGE },
  top: { flexDirection: "row", justifyContent: "space-between", gap: 16 },
  title: {
    ...tight,
    flex: 1,
    fontFamily: fonts.light,
    fontSize: 42,
    lineHeight: 47,
    letterSpacing: -1.2,
    color: colors.ink,
  },
  photo: { width: 104, height: 130 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 58,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  last: { borderBottomWidth: 1, borderBottomColor: colors.line, gap: 0 },
  rowWord: { ...word, lineHeight: 26 },
  ring: { width: 20, height: 20, borderWidth: 1.5, borderColor: colors.ink, borderRadius: 10 },
  ringOn: { borderWidth: 6 },
  step: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  fields: { gap: 18 },
  field: { borderBottomWidth: 1, borderBottomColor: colors.ink },
  label: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 20, color: colors.muted },
  input: { ...word, minHeight: 46, padding: 0 },
  note: { ...word, fontSize: 18, lineHeight: 24, paddingBottom: 12 },
});
