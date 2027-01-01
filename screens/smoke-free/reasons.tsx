import { ArrowLeft, X } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Slip } from "./data";
import { Link, Main } from "./parts";
import { SlipNote } from "./slip";
import { colors, fonts, tight } from "./theme";

type Props = {
  day: number;
  slips: Slip[];
  reasons: string[];
  onReasons: (reasons: string[]) => void;
  onSlip: (why: string) => void;
  onBack: () => void;
};

/** Your own words, large. And a place to write down a slip without starting over. */
export function Reasons({ day, slips, reasons, onReasons, onSlip, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const [writing, setWriting] = useState(false);
  const [text, setText] = useState("");

  const add = () => {
    onReasons([...reasons, text.trim()]);
    setText("");
    setWriting(false);
  };

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      style={styles.page}
      contentContainerStyle={{
        paddingTop: insets.top + 8,
        paddingBottom: Math.max(insets.bottom, 16) + 12,
      }}
    >
      <Pressable
        role="button"
        aria-label="Back"
        onPress={onBack}
        style={({ pressed }) => [styles.back, pressed && { opacity: 0.6 }]}
      >
        <ArrowLeft size={28} strokeWidth={1.75} color={colors.ink} />
      </Pressable>

      <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
        Why I stopped
      </Text>
      {reasons.map((reason) => (
        <View key={reason} style={styles.reason}>
          <Text maxFontSizeMultiplier={1.2} style={styles.words}>
            {reason}
          </Text>
          <Pressable
            role="button"
            aria-label={`Remove: ${reason}`}
            onPress={() => onReasons(reasons.filter((one) => one !== reason))}
            style={({ pressed }) => [styles.remove, pressed && { opacity: 0.5 }]}
          >
            <X size={20} strokeWidth={1.75} color={colors.muted} />
          </Pressable>
        </View>
      ))}

      <View style={styles.side}>
        {writing ? (
          <>
            <TextInput
              aria-label="A new reason"
              value={text}
              onChangeText={setText}
              autoFocus
              multiline
              placeholder="In your own words"
              placeholderTextColor={colors.muted}
              maxFontSizeMultiplier={1.2}
              style={styles.input}
            />
            <Main
              dark
              text="Keep this reason"
              off={!text.trim() || reasons.includes(text.trim())}
              onPress={add}
            />
          </>
        ) : (
          <Link text="Write another reason" onPress={() => setWriting(true)} />
        )}
      </View>

      <SlipNote day={day} slips={slips} onSlip={onSlip} />

      <Text style={styles.help}>
        Stopping is hard to do alone. A doctor or pharmacist can help, also with patches or other
        medicine.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { backgroundColor: colors.paper },
  back: {
    width: 48,
    height: 48,
    marginLeft: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    ...tight,
    marginTop: 8,
    paddingHorizontal: 24,
    fontFamily: fonts.body,
    fontSize: 19,
    lineHeight: 26,
    color: colors.muted,
  },
  reason: { flexDirection: "row", alignItems: "flex-start", paddingLeft: 24, paddingTop: 20 },
  words: {
    ...tight,
    flex: 1,
    fontFamily: fonts.light,
    fontSize: 32,
    lineHeight: 41,
    color: colors.ink,
  },
  remove: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  side: { paddingHorizontal: 24, paddingTop: 18 },
  input: {
    ...tight,
    minHeight: 96,
    marginBottom: 14,
    paddingVertical: 8,
    textAlignVertical: "top",
    fontFamily: fonts.light,
    fontSize: 32,
    lineHeight: 41,
    borderBottomWidth: 1,
    borderColor: colors.ink,
    color: colors.ink,
  },
  help: {
    ...tight,
    paddingHorizontal: 24,
    paddingTop: 24,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 24,
    color: colors.muted,
  },
});
