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
import { type Draft, inLine, KINDS, LONG, STREET, UNTIL } from "./data";
import { Back, Button } from "./parts";
import { colors, fonts, tight } from "./theme";
import { Pane } from "./things";

type Props = {
  draft: Draft;
  onDraft: (draft: Draft) => void;
  onPost: () => void;
  onBack: () => void;
};

export function Ask({ draft, onDraft, onPost, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.095, height * 0.046, 42);
  const pane = Math.min((width - 44 - 36) / 4, 92);

  // The headline asks for what is missing, then reads the whole request back.
  const kind = KINDS.find((one) => one.id === draft.kind);
  const title = !kind
    ? "What do you need?"
    : !draft.until
      ? "By when?"
      : !draft.long
        ? "How long will it take?"
        : // Hard spaces keep "6 pm" and "20 min" on one line.
          `${kind.ask} by ${inLine(draft.until).replace(" ", "\u00a0")}, ${draft.long.replace(" ", "\u00a0")}`;
  const ready = Boolean(kind && draft.until && draft.long);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.page}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 8 }]}
      >
        <Back color={colors.white} onPress={onBack} />
        <Text
          role="heading"
          aria-live="polite"
          maxFontSizeMultiplier={1.15}
          style={[styles.title, { fontSize: size, lineHeight: size * 1.1, minHeight: size * 2.2 }]}
        >
          {title}
        </Text>

        <View role="radiogroup" aria-label="What" style={styles.panes}>
          {KINDS.map((one) => {
            const on = one.id === draft.kind;
            return (
              <Pressable
                key={one.id}
                role="radio"
                aria-checked={on}
                aria-label={one.name}
                onPress={() => onDraft({ ...draft, kind: one.id })}
                style={({ pressed }) => [{ width: pane }, pressed && { opacity: 0.8 }]}
              >
                <Pane kind={one.id} width={pane} color={on ? colors.sun : colors.sky} />
                <Text
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.1}
                  style={[
                    styles.name,
                    { fontSize: Math.min(15, pane * 0.22) },
                    on && styles.nameOn,
                  ]}
                >
                  {one.name}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Choice
          name="By when"
          options={UNTIL}
          value={draft.until}
          onValue={(until) => onDraft({ ...draft, until })}
        />
        <Choice
          name="How long"
          options={LONG}
          value={draft.long}
          onValue={(long) => onDraft({ ...draft, long })}
        />
        <TextInput
          aria-label="A line about it, if you like"
          placeholder="Add a line if you like"
          placeholderTextColor={colors.onBrick}
          selectionColor={colors.sun}
          maxLength={60}
          value={draft.note}
          onChangeText={(note) => onDraft({ ...draft, note })}
          style={styles.input}
        />
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) + 2 }]}>
        <Button wide look="white" word={`Ask ${STREET}`} off={!ready} onPress={onPost} />
      </View>
    </KeyboardAvoidingView>
  );
}

type ChoiceProps = {
  name: string;
  options: string[];
  value?: string;
  onValue: (value: string) => void;
};

function Choice({ name, options, value, onValue }: ChoiceProps) {
  return (
    <View style={styles.choice}>
      <Text style={styles.label}>{name}</Text>
      <View role="radiogroup" aria-label={name} style={styles.track}>
        {options.map((option) => {
          const on = option === value;
          return (
            <Pressable
              key={option}
              role="radio"
              aria-checked={on}
              onPress={() => onValue(option)}
              style={({ pressed }) => [
                styles.option,
                on && { backgroundColor: colors.sun },
                pressed && { opacity: 0.8 },
              ]}
            >
              <Text
                maxFontSizeMultiplier={1.1}
                style={[styles.optionWord, on && { color: colors.ink }]}
              >
                {option}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.brick },
  content: { flexGrow: 1, paddingHorizontal: 22, paddingBottom: 16 },
  title: {
    ...tight,
    marginTop: 6,
    fontFamily: fonts.head,
    letterSpacing: -0.5,
    color: colors.white,
  },
  panes: { flexDirection: "row", justifyContent: "space-between", marginTop: 26 },
  name: {
    ...tight,
    marginTop: 8,
    fontFamily: fonts.body,
    lineHeight: 20,
    textAlign: "center",
    color: colors.onBrick,
  },
  nameOn: { fontFamily: fonts.strong, color: colors.white },
  choice: { gap: 8, marginTop: 24 },
  label: { ...tight, fontFamily: fonts.strong, fontSize: 17, lineHeight: 22, color: colors.white },
  track: {
    flexDirection: "row",
    padding: 4,
    borderRadius: 28,
    backgroundColor: colors.brickDark,
  },
  option: {
    flexGrow: 1,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
    borderRadius: 24,
  },
  optionWord: { ...tight, fontFamily: fonts.strong, fontSize: 15, color: colors.white },
  input: {
    ...tight,
    minHeight: 54,
    marginTop: 20,
    borderBottomWidth: 2,
    borderBottomColor: colors.onBrick,
    fontFamily: fonts.body,
    fontSize: 18,
    color: colors.white,
  },
  foot: { flexDirection: "row", paddingHorizontal: 16, paddingTop: 10 },
});
