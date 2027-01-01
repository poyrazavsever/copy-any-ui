import { Check } from "lucide-react-native";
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
import Animated, { FadeIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Guest, MORNING } from "./data";
import { weekday } from "./dates";
import { DRAWINGS, type Drawing, Picture } from "./drawings";
import { Back, Button } from "./parts";
import { colors, fonts, tight } from "./theme";

export type Card = { drawing: Drawing; words: string; ready: boolean };
type Props = {
  guest: Guest;
  card: Card;
  onChange: (card: Card) => void;
  onBack: () => void;
  onDone: () => void;
};

/** One card on a raspberry field. What you type is what arrives. */
export function CardPage({ guest, card, onChange, onBack, onDone }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const ground = DRAWINGS.find((one) => one.id === card.drawing)?.ground;
  const wide = Math.min(width - 40, 420);
  const when = `${weekday(guest.date)} at ${MORNING}`;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={[styles.page, { paddingTop: insets.top }]}
    >
      <View style={styles.bar}>
        <Back color={colors.white} onPress={onBack} />
        <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.title}>
          {`For ${guest.name}`}
        </Text>
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.body}>
        <View style={[styles.card, { width: wide }]}>
          <View style={{ height: Math.min(wide * 0.667, height * 0.3), backgroundColor: ground }}>
            <Animated.View key={card.drawing} entering={FadeIn.duration(240)} style={styles.fill}>
              <Picture drawing={card.drawing} />
            </Animated.View>
          </View>
          <View style={styles.inside}>
            <Text maxFontSizeMultiplier={1.1} style={styles.happy}>
              {`${guest.name}, ${guest.age}!`}
            </Text>
            <TextInput
              aria-label="Your words"
              multiline
              maxLength={140}
              editable={!card.ready}
              value={card.words}
              onChangeText={(words) => onChange({ ...card, words })}
              placeholder="Write something only you would say"
              placeholderTextColor={colors.soft}
              maxFontSizeMultiplier={1.2}
              style={styles.words}
            />
          </View>
        </View>
        {!card.ready && (
          <View role="radiogroup" aria-label="Drawing" style={[styles.picks, { width: wide }]}>
            {DRAWINGS.map((one) => (
              <Pressable
                key={one.id}
                role="radio"
                aria-checked={one.id === card.drawing}
                aria-label={one.name}
                onPress={() => onChange({ ...card, drawing: one.id })}
                style={[
                  styles.pick,
                  { backgroundColor: one.ground },
                  one.id === card.drawing && { borderColor: colors.white },
                ]}
              >
                <Picture drawing={one.id} />
              </Pressable>
            ))}
          </View>
        )}
        {card.ready && (
          <Animated.View entering={FadeIn.duration(240)} style={[styles.sent, { width: wide }]}>
            <Check size={30} strokeWidth={3} color={colors.butter} />
            <Text aria-live="polite" maxFontSizeMultiplier={1.15} style={styles.goes}>
              {`Ready. It goes out on ${when}.`}
            </Text>
          </Animated.View>
        )}
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        {card.ready ? (
          <>
            <Pressable
              role="button"
              onPress={() => onChange({ ...card, ready: false })}
              style={styles.change}
            >
              <Text maxFontSizeMultiplier={1.15} style={styles.changeWord}>
                Change it
              </Text>
            </Pressable>
            <Button word="Back to the year" light onPress={onDone} />
          </>
        ) : (
          <Button
            word={card.words.trim() ? `Send on ${when}` : "Write a few words first"}
            light
            onPress={() => card.words.trim() && onChange({ ...card, ready: true })}
          />
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.raspberry },
  fill: { flex: 1 },
  bar: { flexDirection: "row", alignItems: "center", paddingHorizontal: 8 },
  title: { ...tight, flex: 1, fontFamily: fonts.strong, fontSize: 21, color: colors.white },
  body: { flexGrow: 1, alignItems: "center", justifyContent: "center", gap: 18, paddingBottom: 12 },
  card: { overflow: "hidden", borderRadius: 24, backgroundColor: colors.milk },
  inside: { paddingHorizontal: 22, paddingTop: 18, paddingBottom: 14 },
  happy: {
    ...tight,
    fontFamily: fonts.big,
    fontSize: 32,
    lineHeight: 38,
    color: colors.raspberry,
  },
  words: {
    ...tight,
    minHeight: 92,
    padding: 0,
    paddingTop: 6,
    fontFamily: fonts.body,
    fontSize: 20,
    lineHeight: 27,
    textAlignVertical: "top",
    color: colors.ink,
  },
  picks: { flexDirection: "row", gap: 8 },
  pick: {
    flex: 1,
    height: 60,
    overflow: "hidden",
    borderWidth: 3,
    borderColor: "transparent",
    borderRadius: 18,
  },
  sent: { minHeight: 60, flexDirection: "row", alignItems: "center", gap: 12 },
  goes: {
    ...tight,
    flex: 1,
    fontFamily: fonts.strong,
    fontSize: 20,
    lineHeight: 26,
    color: colors.white,
  },
  foot: { flexDirection: "row", gap: 10, paddingHorizontal: 16, paddingTop: 8 },
  change: { minHeight: 58, justifyContent: "center", paddingHorizontal: 14 },
  changeWord: { ...tight, fontFamily: fonts.strong, fontSize: 18, color: colors.white },
});
