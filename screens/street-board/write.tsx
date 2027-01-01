import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Draft, KINDS, kindOf, REACHES } from "./data";
import { Back, Foot } from "./parts";
import { ReachRow } from "./reach-row";
import { colors, fonts, tight } from "./theme";

type Props = {
  draft: Draft;
  onDraft: (draft: Draft) => void;
  onPost: () => void;
  onBack: () => void;
};

export function Write({ draft, onDraft, onPost, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.078, 32);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.page}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top, paddingBottom: 6 }}
      >
        <View style={styles.side}>
          <Back color={colors.ink} onPress={onBack} />
          <View role="radiogroup" aria-label="Kind of note" style={styles.kinds}>
            {KINDS.map(({ id, name, icon: Icon }) => {
              const on = id === draft.kind;
              const color = on ? colors.paper : colors.ink;
              return (
                <Pressable
                  key={id}
                  role="radio"
                  aria-checked={on}
                  onPress={() => onDraft({ ...draft, kind: id })}
                  style={[styles.kind, on && { backgroundColor: colors.grass }]}
                >
                  <Icon size={24} strokeWidth={2.2} color={color} />
                  <Text
                    numberOfLines={1}
                    maxFontSizeMultiplier={1.05}
                    style={[styles.kindWord, { color }]}
                  >
                    {name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <TextInput
            aria-label="Your note"
            multiline
            value={draft.text}
            onChangeText={(text) => onDraft({ ...draft, text })}
            placeholder={kindOf(draft.kind)?.ask}
            placeholderTextColor={colors.muted}
            maxFontSizeMultiplier={1.2}
            maxLength={140}
            selectionColor={colors.brick}
            style={[
              styles.text,
              { fontSize: size, lineHeight: size * 1.25, minHeight: Math.max(96, height * 0.19) },
            ]}
          />
        </View>
        <View style={styles.reach}>
          <ReachRow
            width={width}
            reach={draft.reach}
            onReach={(reach) => onDraft({ ...draft, reach })}
          />
        </View>
      </ScrollView>
      <Foot
        word={`Send to ${REACHES[draft.reach]?.homes} homes`}
        off={!draft.text.trim()}
        onPress={onPost}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  side: { paddingHorizontal: 20 },
  kinds: { flexDirection: "row", gap: 6, paddingTop: 4 },
  kind: {
    flex: 1,
    minHeight: 72,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    backgroundColor: colors.sky,
    borderRadius: 8,
  },
  kindWord: { ...tight, fontFamily: fonts.strong, fontSize: 14 },
  text: {
    ...tight,
    marginTop: 18,
    paddingVertical: 0,
    fontFamily: fonts.strong,
    textAlignVertical: "top",
    color: colors.ink,
  },
  reach: { flex: 1, justifyContent: "flex-end", paddingTop: 12 },
});
