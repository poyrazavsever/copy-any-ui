import { Image } from "expo-image";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { dayWords, PET, SITTER } from "./data";
import { Days } from "./days";
import { Back, Foot } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  picked: number[];
  note: string;
  asked: boolean;
  onPick: (day: number) => void;
  onNote: (note: string) => void;
  onAsk: () => void;
  onWalk: () => void;
  onBack: () => void;
};

export function Sitter(props: Props) {
  const { picked, note, asked, onPick, onNote, onAsk, onWalk, onBack } = props;
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const face = Math.min(width * 0.6, height * 0.34, 290);
  const name = Math.min(width * 0.15, 66);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.page}
    >
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
        <View style={[styles.sky, { paddingTop: insets.top + 6 }]}>
          <View style={styles.who}>
            <Text
              role="heading"
              maxFontSizeMultiplier={1}
              style={[styles.name, { fontSize: name, lineHeight: name * 1.08 }]}
            >
              {SITTER.name}
            </Text>
            <Text maxFontSizeMultiplier={1.1} style={styles.price}>
              {`€${SITTER.price} a day`}
            </Text>
          </View>
          <Image
            source={require("./pictures/ana.webp")}
            alt={`${SITTER.name}, smiling`}
            contentFit="contain"
            contentPosition="bottom"
            // Turned around, so the shoulder that is cut off meets the edge of the phone.
            style={{ width: face, height: face * 0.98, transform: [{ scaleX: -1 }] }}
          />
          <View style={[styles.back, { top: insets.top + 6 }]}>
            <Back onPress={onBack} />
          </View>
        </View>
        <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.words}>
          {asked ? SITTER.yes : SITTER.words}
        </Text>
        <Days picked={picked} off={asked} onPick={onPick} />
        <TextInput
          aria-label={`A note for ${SITTER.name}`}
          value={note}
          onChangeText={onNote}
          readOnly={asked}
          multiline
          placeholder={`Anything ${SITTER.name} should know?`}
          placeholderTextColor={colors.muted}
          maxFontSizeMultiplier={1.3}
          selectionColor={colors.chestnut}
          style={styles.note}
        />
      </ScrollView>
      {asked ? (
        <Foot word={`See ${PET.name}'s walk`} onPress={onWalk} />
      ) : (
        <Foot
          word={
            picked.length > 0
              ? `Ask for ${dayWords(picked.length)}, €${picked.length * SITTER.price}`
              : "Pick a day"
          }
          off={picked.length === 0}
          onPress={onAsk}
        />
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  scroll: { paddingBottom: 8 },
  sky: { flexDirection: "row", backgroundColor: colors.sky, overflow: "hidden" },
  who: { flex: 1, justifyContent: "flex-end", paddingLeft: 20, paddingBottom: 20 },
  back: { position: "absolute", left: 16 },
  name: { ...tight, fontFamily: fonts.big, letterSpacing: -2, color: colors.chestnut },
  price: { ...tight, fontFamily: fonts.strong, fontSize: 19, color: colors.chestnut },
  words: {
    ...tight,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 22,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 26,
    color: colors.chestnut,
  },
  note: {
    ...tight,
    minHeight: 60,
    marginTop: 22,
    marginHorizontal: 20,
    paddingHorizontal: 18,
    paddingTop: 17,
    paddingBottom: 17,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: colors.chestnut,
    backgroundColor: colors.skyPale,
    borderRadius: 22,
  },
});
