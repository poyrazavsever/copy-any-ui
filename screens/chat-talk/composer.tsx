import { ArrowUp, X } from "lucide-react-native";
import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  bottom: number;
  reply: { name: string; words: string } | null;
  onDrop: () => void;
  onSend: (text: string) => void;
};

/** Where you write. What you are answering stands above it until you send or drop it. */
export function Composer({ bottom, reply, onDrop, onSend }: Props) {
  const [text, setText] = useState("");
  const words = text.trim();
  const send = () => {
    if (!words) return;
    onSend(words);
    setText("");
  };

  return (
    <View style={[styles.box, { paddingBottom: Math.max(bottom, 12) }]}>
      {reply && (
        <View style={styles.reply}>
          <View style={styles.quote}>
            <Text style={styles.name}>{reply.name}</Text>
            <Text numberOfLines={1} style={styles.words}>
              {reply.words}
            </Text>
          </View>
          <IconButton icon={X} label="Do not reply to this" onPress={onDrop} />
        </View>
      )}
      <View style={styles.row}>
        <TextInput
          aria-label="Message"
          value={text}
          onChangeText={setText}
          onSubmitEditing={send}
          submitBehavior="submit"
          returnKeyType="send"
          placeholder="Write something"
          placeholderTextColor={colors.muted}
          maxFontSizeMultiplier={1.4}
          style={styles.input}
        />
        <IconButton
          icon={ArrowUp}
          label="Send"
          off={!words}
          onPress={send}
          ground={words ? colors.tangerine : colors.sand}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { paddingHorizontal: 12, paddingTop: 6, backgroundColor: colors.paper },
  reply: { flexDirection: "row", alignItems: "center", paddingLeft: 10, paddingBottom: 6 },
  quote: { flex: 1, paddingLeft: 10, borderLeftWidth: 3, borderLeftColor: colors.tangerine },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 14, lineHeight: 20, color: colors.teal },
  words: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.muted },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    padding: 5,
    borderRadius: 30,
    backgroundColor: colors.white,
  },
  input: {
    ...tight,
    flex: 1,
    minWidth: 0,
    minHeight: 48,
    paddingLeft: 16,
    paddingVertical: 8,
    borderRadius: 24,
    fontFamily: fonts.body,
    fontSize: 17,
    color: colors.teal,
  },
});
