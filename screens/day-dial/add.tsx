import { Trash2, X } from "lucide-react-native";
import { useEffect } from "react";
import { ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from "react-native";
import { useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { type Block, clash, type Draft, type Grip, type Span, STEP, shift, WEEK } from "./data";
import { PillButton } from "./parts";
import { Ring } from "./ring";
import { colors, fonts, tight } from "./theme";
import { IconButton, Time } from "./time";

type Props = {
  day: number;
  blocks: Block[];
  draft: Draft;
  onChange: (draft: Draft) => void;
  onSave: () => void;
  onRemove: () => void;
  onBack: () => void;
};

export function Add({ day, blocks, draft, onChange, onSave, onRemove, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const short = height < 640;
  const size = Math.min(width - 28, (height - insets.top - insets.bottom) * 0.5, 380);
  const live = useSharedValue<Span>({ from: draft.from, to: draft.to });
  const told = useSharedValue<Span>({ from: draft.from, to: draft.to });
  const inWay = clash(blocks, draft);
  const name = WEEK.find((other) => other.date === day)?.name;

  // The arc follows the buttons too. A drag has already put it close to this place.
  useEffect(() => {
    told.set({ from: draft.from, to: draft.to });
  }, [draft.from, draft.to, told]);

  const tell = (span: Span) => onChange({ ...draft, ...span });
  const round = () => {
    "worklet";
    const { from, to } = live.get();
    return { from: Math.round(from / STEP) * STEP, to: Math.round(to / STEP) * STEP };
  };
  const onMove = () => {
    "worklet";
    const next = round();
    const old = told.get();
    if (next.from === old.from && next.to === old.to) return;
    told.set(next);
    scheduleOnRN(tell, next);
  };
  const glide = (span: Span) => {
    "worklet";
    live.set(still ? span : withTiming(span, { duration: 160 }));
  };
  const step = (grip: Grip, by: number) => {
    const next = shift(draft, grip, by);
    glide(next);
    tell(next);
  };

  return (
    <View style={[styles.page, { paddingTop: insets.top + (short ? 0 : 6) }]}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <View style={styles.bar}>
          <IconButton label="Close" onPress={onBack}>
            <X size={26} color={colors.aubergine} />
          </IconButton>
          <Text role="heading" maxFontSizeMultiplier={1.3} style={styles.title}>
            {draft.id ? "Change block" : "New block"}
          </Text>
          {draft.id ? (
            <IconButton label="Delete block" onPress={onRemove}>
              <Trash2 size={23} color={colors.aubergine} />
            </IconButton>
          ) : (
            <View style={styles.icon} />
          )}
        </View>
        <TextInput
          aria-label="Name"
          value={draft.name}
          onChangeText={(text) => onChange({ ...draft, name: text })}
          placeholder="What is it?"
          placeholderTextColor={colors.muted}
          maxLength={28}
          maxFontSizeMultiplier={1.2}
          selectionColor={colors.pink}
          style={[styles.input, short && styles.inputShort]}
        />
        <View style={styles.ring}>
          <Ring
            size={size}
            band={size * 0.135}
            live={live}
            shown={draft}
            busy={blocks.filter((block) => block.id !== draft.id)}
            blocked={!!inWay}
            onMove={onMove}
            onRelease={() => {
              "worklet";
              glide(round());
            }}
            onStep={step}
          />
        </View>
        <View style={styles.times}>
          <Time label="Starts" value={draft.from} onStep={(by) => step("from", by)} />
          <Time label="Ends" value={draft.to} onStep={(by) => step("to", by)} />
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <PillButton
          label={
            inWay
              ? `${inWay.name} is in the way`
              : !draft.name.trim()
                ? "Give it a name first"
                : draft.id
                  ? "Save"
                  : `Add to ${name}`
          }
          off={!!inWay || !draft.name.trim()}
          onPress={onSave}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  content: { flexGrow: 1 },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
  },
  icon: { width: 44, height: 48, alignItems: "center", justifyContent: "center" },
  title: { ...tight, fontFamily: fonts.medium, fontSize: 18, color: colors.aubergine },
  input: {
    ...tight,
    minHeight: 68,
    paddingHorizontal: 20,
    paddingVertical: 8,
    textAlign: "center",
    fontFamily: fonts.bold,
    fontSize: 38,
    letterSpacing: -0.8,
    color: colors.aubergine,
  },
  inputShort: { minHeight: 48, paddingVertical: 2, fontSize: 28 },
  ring: { flexGrow: 1, alignItems: "center", justifyContent: "center", paddingVertical: 6 },
  times: { flexDirection: "row", gap: 10, paddingHorizontal: 16, paddingTop: 6 },
  foot: { paddingHorizontal: 16, paddingTop: 12 },
});
