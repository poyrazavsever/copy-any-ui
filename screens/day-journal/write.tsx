import { Image } from "expo-image";
import { ArrowLeft, ImagePlus, RefreshCw, Trash2, X } from "lucide-react-native";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Draft, type Entry, PHOTO, QUESTIONS } from "./data";
import { Button, IconButton } from "./parts";
import { SIGNS, SignMark } from "./signs";
import { useSky, Weather } from "./sky";
import { colors, fonts, tight } from "./theme";

type Props = {
  first: Draft;
  /** The day is in the journal already, so it can also be taken out. */
  old: boolean;
  onSave: (entry: Entry) => void;
  onRemove: () => void;
  onBack: () => void;
};

/** One day: a question if you need one, your words, a photo, and the weather it had. */
export function Write({ first, old, onSave, onRemove, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [draft, setDraft] = useState(first);
  const [question, setQuestion] = useState(0);
  const [tall, setTall] = useState(0);
  const sky = useSky(draft.sign);
  const { day, sign, photo } = draft;
  const text = draft.text.trim();
  const small = height < 640;
  const change = (part: Partial<Draft>) => setDraft({ ...draft, ...part });

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.page}>
      <Animated.View style={[styles.sky, sky, { paddingTop: insets.top + 4 }]}>
        <View style={styles.top}>
          <IconButton icon={ArrowLeft} label="Back" onPress={onBack} />
          <View style={styles.tools}>
            {old && <IconButton icon={Trash2} label="Delete this day" onPress={onRemove} />}
            <Button
              label="Save"
              off={!sign || !text}
              onPress={() => sign && onSave({ day, sign, text, photo })}
            />
          </View>
        </View>
        <View style={styles.date}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.1}
            style={[styles.number, small && styles.numberSmall]}
          >
            {day}
          </Text>
          <Weather sign={sign} size={small ? 76 : 116} />
        </View>
      </Animated.View>

      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
        {!old && (
          <View style={styles.ask}>
            <Text aria-live="polite" style={styles.question}>
              {QUESTIONS[question]}
            </Text>
            <IconButton
              icon={RefreshCw}
              label="Another question"
              onPress={() => setQuestion((question + 1) % QUESTIONS.length)}
            />
          </View>
        )}
        <TextInput
          aria-label="Your day"
          value={draft.text}
          onChangeText={(next) => change({ text: next })}
          multiline
          scrollEnabled={false}
          // Grows with what you write; the page scrolls, not the field.
          onContentSizeChange={(event) => setTall(event.nativeEvent.contentSize.height)}
          placeholder="Start anywhere"
          placeholderTextColor={colors.muted}
          style={[styles.text, { minHeight: Math.max(tall, 120) }]}
        />
        {photo ? (
          <View>
            <Image
              source={photo.source}
              alt={photo.about}
              contentFit="cover"
              style={styles.photo}
            />
            <View style={styles.drop}>
              <IconButton
                icon={X}
                label="Remove photo"
                ground={colors.chalk}
                onPress={() => change({ photo: undefined })}
              />
            </View>
          </View>
        ) : (
          <Pressable
            role="button"
            onPress={() => change({ photo: PHOTO })}
            style={({ pressed }) => [styles.add, pressed && { opacity: 0.5 }]}
          >
            <ImagePlus size={22} strokeWidth={1.9} color={colors.moss} />
            <Text style={styles.addWord}>Add a photo</Text>
          </Pressable>
        )}
      </ScrollView>

      <View
        role="radiogroup"
        aria-label="The weather of this day"
        style={[styles.signs, { paddingBottom: Math.max(insets.bottom - 4, 10) }]}
      >
        {SIGNS.map((one) => (
          <Pressable
            key={one.id}
            role="radio"
            aria-checked={one.id === sign}
            onPress={() => change({ sign: one.id })}
            style={[styles.sign, one.id === sign && { backgroundColor: one.sky }]}
          >
            <SignMark sign={one.id} size={36} />
            <Text
              maxFontSizeMultiplier={1}
              style={[styles.signWord, one.id === sign && { color: colors.ink }]}
            >
              {one.word}
            </Text>
          </Pressable>
        ))}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.chalk },
  sky: { paddingHorizontal: 12 },
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  tools: { flexDirection: "row", alignItems: "center", gap: 4 },
  date: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: 10,
  },
  number: {
    ...tight,
    fontFamily: fonts.page,
    fontSize: 110,
    lineHeight: 122,
    letterSpacing: -4,
    color: colors.ink,
  },
  numberSmall: { fontSize: 72, lineHeight: 80, letterSpacing: -3 },
  scroll: { flexGrow: 1, paddingHorizontal: 22, paddingTop: 14, paddingBottom: 20 },
  ask: { flexDirection: "row", alignItems: "center", gap: 8, marginRight: -12 },
  question: {
    ...tight,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.moss,
  },
  text: {
    ...tight,
    paddingTop: 8,
    paddingBottom: 14,
    fontFamily: fonts.page,
    fontSize: 22,
    lineHeight: 32,
    textAlignVertical: "top",
    color: colors.ink,
  },
  photo: { height: 180, borderRadius: 6 },
  drop: { position: "absolute", top: 8, right: 8 },
  add: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 48 },
  addWord: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.moss },
  signs: {
    flexDirection: "row",
    gap: 2,
    paddingHorizontal: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  sign: { flex: 1, alignItems: "center", gap: 3, paddingVertical: 8, borderRadius: 14 },
  signWord: { ...tight, fontFamily: fonts.body, fontSize: 14, color: colors.muted },
});
