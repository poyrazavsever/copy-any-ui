import { ArrowLeft, Check, Trash2 } from "lucide-react-native";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Color, MONTH, type Task, weekday } from "./data";
import { IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";

const COLORS: Color[] = ["coral", "sky", "cream"];

type Props = {
  task: Task;
  onChange: (part: Partial<Task>) => void;
  onDone: () => void;
  onRemove: () => void;
  onBack: () => void;
};

/** The block, opened to the whole screen. */
export function Note({ task, onChange, onDone, onRemove, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [step, setStep] = useState("");
  const size = Math.min(width * 0.128, 54);
  const named = task.name.trim().length > 0;

  const addStep = () => {
    if (!step.trim()) return;
    onChange({ steps: [...task.steps, { name: step.trim(), done: false }] });
    setStep("");
  };
  const toggle = (index: number) =>
    onChange({ steps: task.steps.map((s, i) => (i === index ? { ...s, done: !s.done } : s)) });

  return (
    <View
      style={[styles.page, { backgroundColor: colors[task.color], paddingTop: insets.top + 6 }]}
    >
      <View style={styles.bar}>
        <IconButton icon={ArrowLeft} label="Back" color={colors.ink} onPress={onBack} />
        <View role="radiogroup" aria-label="Colour" style={styles.swatches}>
          {COLORS.map((color) => (
            <Pressable
              key={color}
              role="radio"
              aria-checked={color === task.color}
              aria-label={color}
              onPress={() => onChange({ color })}
              style={styles.swatch}
            >
              <View style={[styles.square, { backgroundColor: colors[color] }]}>
                {color === task.color && <Check size={18} strokeWidth={3.2} color={colors.ink} />}
              </View>
            </Pressable>
          ))}
        </View>
        <IconButton icon={Trash2} label="Delete task" color={colors.ink} onPress={onRemove} />
      </View>
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <TextInput
          aria-label="Task"
          multiline
          submitBehavior="blurAndSubmit"
          value={task.name}
          onChangeText={(name) => onChange({ name })}
          placeholder="What needs doing?"
          placeholderTextColor={colors.ink}
          maxLength={48}
          maxFontSizeMultiplier={1.1}
          selectionColor={colors.ink}
          style={[styles.title, { fontSize: size, lineHeight: size * 1.05, minHeight: size * 2.3 }]}
        />
        <Text maxFontSizeMultiplier={1.3} style={styles.when}>
          {weekday(task.day)} {task.day} {MONTH.name}
          {task.time ? `, ${task.time}` : ""}
        </Text>
        <TextInput
          aria-label="Note"
          multiline
          value={task.note}
          onChangeText={(note) => onChange({ note })}
          placeholder="Write a note"
          placeholderTextColor={colors.ink}
          selectionColor={colors.ink}
          style={styles.note}
        />
        <View>
          {task.steps.map((s, index) => (
            <Pressable
              key={s.name}
              role="checkbox"
              aria-checked={s.done}
              onPress={() => toggle(index)}
              style={styles.step}
            >
              <View style={[styles.box, s.done && { backgroundColor: colors.ink }]}>
                {s.done && <Check size={17} strokeWidth={3.2} color={colors[task.color]} />}
              </View>
              <Text style={[styles.stepWord, s.done && styles.struck]}>{s.name}</Text>
            </Pressable>
          ))}
          <TextInput
            aria-label="Add a step"
            value={step}
            onChangeText={setStep}
            onSubmitEditing={addStep}
            onBlur={addStep}
            placeholder="Add a step"
            placeholderTextColor={colors.ink}
            selectionColor={colors.ink}
            style={[styles.step, styles.stepInput]}
          />
        </View>
      </ScrollView>
      <Pressable
        role="button"
        aria-disabled={!named}
        disabled={!named}
        onPress={onDone}
        style={({ pressed }) => [
          styles.done,
          { paddingBottom: Math.max(insets.bottom, 20) },
          pressed && { opacity: 0.85 },
        ]}
      >
        <Text maxFontSizeMultiplier={1.3} style={[styles.doneWord, { color: colors[task.color] }]}>
          {!named ? "Give it a name first" : task.done ? "Not done after all" : "Mark as done"}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  bar: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 6 },
  swatches: { flexDirection: "row" },
  swatch: { width: 44, height: 48, alignItems: "center", justifyContent: "center" },
  square: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.ink,
  },
  content: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 14, paddingBottom: 20 },
  title: {
    ...tight,
    padding: 0,
    textAlignVertical: "top",
    fontFamily: fonts.bold,
    letterSpacing: -2,
    color: colors.ink,
  },
  when: { ...tight, fontFamily: fonts.medium, fontSize: 17, lineHeight: 22, color: colors.ink },
  note: {
    ...tight,
    minHeight: 110,
    marginTop: 22,
    marginBottom: 14,
    padding: 0,
    textAlignVertical: "top",
    fontFamily: fonts.body,
    fontSize: 20,
    lineHeight: 28,
    color: colors.ink,
  },
  step: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderTopWidth: 1.5,
    borderTopColor: colors.ink,
  },
  box: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.ink,
  },
  stepWord: { ...tight, flex: 1, fontFamily: fonts.medium, fontSize: 18, color: colors.ink },
  struck: { textDecorationLine: "line-through" },
  stepInput: { ...tight, padding: 0, fontFamily: fonts.body, fontSize: 18, color: colors.ink },
  done: { minHeight: 68, paddingTop: 22, paddingHorizontal: 20, backgroundColor: colors.black },
  doneWord: { ...tight, fontFamily: fonts.bold, fontSize: 22, lineHeight: 28 },
});
