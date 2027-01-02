import { Minus, Plus } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Board } from "./board";
import {
  type Catch,
  isClosed,
  KINDS,
  type KindId,
  kindOf,
  SHORTEST,
  startLength,
  TODAY,
} from "./data";
import { Back, Foot } from "./parts";
import { Photo } from "./photo";
import { colors, fonts, tight } from "./theme";

type Props = {
  kind: KindId;
  onKind: (id: KindId) => void;
  onSave: (made: Omit<Catch, "id">) => void;
  onBack: () => void;
};

const SIDE = 20;

export function CatchPage({ kind, onKind, onSave, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [cm, setCm] = useState(() => startLength(kind));
  const [keep, setKeep] = useState(false);
  const [photo, setPhoto] = useState(false);
  // The kind you came with stands first, so it is never out of sight.
  const [first] = useState(kind);
  const fish = kindOf(kind);
  const closed = isClosed(fish, TODAY.on);
  const kept = keep && !closed;
  const kinds = [...KINDS].sort((a, b) => Number(b.id === first) - Number(a.id === first));

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={[styles.grow, { paddingTop: insets.top + 4 }]}>
        <View style={styles.top}>
          <Back color={colors.ink} onPress={onBack} />
          <Text maxFontSizeMultiplier={1.2} style={styles.date}>
            {TODAY.text}
          </Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.row}
          contentContainerStyle={styles.kinds}
          role="radiogroup"
          aria-label="Kind of fish"
        >
          {kinds.map(({ id, name }) => (
            <Pressable
              key={id}
              role="radio"
              aria-checked={id === kind}
              onPress={() => {
                onKind(id);
                setCm(startLength(id));
              }}
              style={styles.kind}
            >
              <Text
                maxFontSizeMultiplier={1.1}
                style={[styles.kindName, id === kind && { color: colors.ink }]}
              >
                {name}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
        <Board kind={fish} cm={cm} onCm={setCm} left={SIDE} long={width - SIDE * 2} />
        <View style={styles.form}>
          <View style={styles.length}>
            <Text aria-live="polite" maxFontSizeMultiplier={1.1} style={styles.cm}>
              {cm} cm
            </Text>
            <Step label="One shorter" off={cm <= SHORTEST} onPress={() => setCm(cm - 1)}>
              <Minus size={24} strokeWidth={2.4} color={colors.ink} />
            </Step>
            <Step label="One longer" off={cm >= fish.board} onPress={() => setCm(cm + 1)}>
              <Plus size={24} strokeWidth={2.4} color={colors.ink} />
            </Step>
          </View>
          <View role="radiogroup" aria-label="What happened to it" style={styles.pair}>
            <Choice word="Put back" on={!kept} onPress={() => setKeep(false)} />
            <Choice word="Kept" on={kept} off={closed} onPress={() => setKeep(true)} />
          </View>
          {closed && (
            <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.closed}>
              {fish.name} is closed today, so it goes back.
            </Text>
          )}
          <Photo kind={kind} on={photo} onPress={() => setPhoto(!photo)} />
        </View>
      </ScrollView>
      <Foot word="Save this catch" onPress={() => onSave({ kind, cm, kept })} />
    </View>
  );
}

type ChoiceProps = { word: string; on: boolean; off?: boolean; onPress: () => void };

function Choice({ word, on, off = false, onPress }: ChoiceProps) {
  return (
    <Pressable
      role="radio"
      aria-checked={on}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={[styles.choice, on && styles.chosen, off && { opacity: 0.45 }]}
    >
      <Text maxFontSizeMultiplier={1.2} style={[styles.choiceWord, on && { color: colors.white }]}>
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
  page: { flex: 1, backgroundColor: colors.white },
  grow: { flexGrow: 1, paddingBottom: 6 },
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SIDE,
  },
  date: { ...tight, fontFamily: fonts.body, fontSize: 16, color: colors.ink },
  /** A scroll view takes all the height it gets; this one only needs its words. */
  row: { flexGrow: 0 },
  kinds: { gap: 20, paddingHorizontal: SIDE },
  kind: { minWidth: 44, minHeight: 52, justifyContent: "center" },
  kindName: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 34,
    lineHeight: 42,
    letterSpacing: -0.8,
    color: "#7B8D99",
  },
  form: { flexGrow: 1, gap: 14, paddingTop: 20, paddingHorizontal: SIDE },
  length: { flexDirection: "row", alignItems: "center", gap: 10 },
  cm: {
    ...tight,
    flex: 1,
    fontFamily: fonts.strong,
    fontSize: 54,
    lineHeight: 62,
    letterSpacing: -2,
    color: colors.ink,
  },
  step: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: colors.ink,
    borderRadius: 6,
  },
  pair: { flexDirection: "row", borderWidth: 1.5, borderColor: colors.ink, borderRadius: 6 },
  choice: { flex: 1, minHeight: 50, alignItems: "center", justifyContent: "center" },
  chosen: { backgroundColor: colors.ink, borderRadius: 3 },
  choiceWord: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.ink },
  closed: { ...tight, fontFamily: fonts.body, fontSize: 16, color: colors.ink },
});
