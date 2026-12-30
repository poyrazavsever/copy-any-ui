import { Image } from "expo-image";
import { Check } from "lucide-react-native";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { CLOTHS, DYES, type Dye, LONGEST, SHAPE, WORD_PRICE, WORDS } from "./data";
import { colors, fonts, tight } from "./theme";

/** Eight blocks of colour, edge to edge. */
export function Dyes({ dye, onDye }: { dye: Dye; onDye: (id: string) => void }) {
  return (
    <View role="radiogroup" aria-label="Colour" style={styles.wall}>
      {DYES.map((item) => (
        <Pressable
          key={item.id}
          role="radio"
          aria-checked={item === dye}
          aria-label={item.name}
          onPress={() => onDye(item.id)}
          style={({ pressed }) => [
            styles.dye,
            { backgroundColor: item.cap },
            pressed && { opacity: 0.8 },
          ]}
        >
          {item === dye && <Check size={30} strokeWidth={3} color={item.onCap} />}
        </Pressable>
      ))}
    </View>
  );
}

type ClothsProps = { cloth: string; dye: Dye; onCloth: (id: string) => void };

/** The four cloths from close by, in the colour you chose. */
export function Cloths({ cloth, dye, onCloth }: ClothsProps) {
  return (
    <View role="radiogroup" aria-label="Cloth" style={[styles.wall, styles.gaps]}>
      {CLOTHS.map((item) => (
        <Pressable
          key={item.id}
          role="radio"
          aria-checked={item.id === cloth}
          aria-label={item.extra ? `${item.name}, $${item.extra} more` : item.name}
          onPress={() => onCloth(item.id)}
          style={({ pressed }) => [
            styles.cloth,
            { backgroundColor: dye.cap },
            pressed && { opacity: 0.8 },
          ]}
        >
          <View aria-hidden style={styles.close}>
            <Image source={SHAPE} alt="" tintColor={dye.cap} style={StyleSheet.absoluteFill} />
            <Image source={item.shade} alt="" style={StyleSheet.absoluteFill} />
          </View>
          <Text maxFontSizeMultiplier={1.2} style={[styles.clothName, { color: dye.onCap }]}>
            {item.extra ? `${item.name} +$${item.extra}` : item.name}
          </Text>
          {item.id === cloth && (
            <View>
              <Check size={26} strokeWidth={3} color={dye.onCap} />
            </View>
          )}
        </Pressable>
      ))}
    </View>
  );
}

/** Up to six letters, typed or taken from the examples. */
export function Word({ word, onWord }: { word: string; onWord: (word: string) => void }) {
  return (
    <View style={styles.word}>
      <TextInput
        aria-label="The word on your cap"
        value={word}
        onChangeText={(text) => onWord(text.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
        maxLength={LONGEST}
        autoCapitalize="characters"
        autoCorrect={false}
        returnKeyType="done"
        placeholder="YOUR WORD"
        placeholderTextColor={colors.muted}
        selectionColor={colors.muted}
        maxFontSizeMultiplier={1.1}
        style={styles.input}
      />
      <Text maxFontSizeMultiplier={1.3} style={styles.hint}>
        {`Up to ${LONGEST} letters, $${WORD_PRICE}. Or leave it plain.`}
      </Text>
      <View style={styles.words}>
        {[...WORDS, "Plain"].map((item) => {
          const value = item === "Plain" ? "" : item.toUpperCase();
          return (
            <Pressable
              key={item}
              role="button"
              aria-pressed={value === word}
              onPress={() => onWord(value)}
              style={styles.example}
            >
              <Text
                maxFontSizeMultiplier={1.2}
                style={[styles.exampleText, value === word && { color: colors.ink }]}
              >
                {item}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wall: { flex: 1, flexDirection: "row", flexWrap: "wrap" },
  gaps: { gap: 3 },
  dye: { width: "25%", height: "50%", alignItems: "center", justifyContent: "center" },
  cloth: {
    flexBasis: "49%",
    flexGrow: 1,
    height: "49%",
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    padding: 14,
  },
  // Far larger than the block, so only the front panel is seen.
  close: { position: "absolute", left: "-45%", top: "-150%", width: "300%", aspectRatio: 1.541 },
  clothName: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 26 },
  word: { flex: 1, justifyContent: "center", paddingHorizontal: 20 },
  input: {
    ...tight,
    minHeight: 60,
    padding: 0,
    borderBottomWidth: 3,
    borderColor: colors.ink,
    fontFamily: fonts.heavy,
    fontSize: 40,
    color: colors.ink,
  },
  hint: { ...tight, marginTop: 12, fontFamily: fonts.body, fontSize: 15, color: colors.muted },
  words: { flexDirection: "row", gap: 18, marginTop: 6 },
  example: { minHeight: 48, minWidth: 44, justifyContent: "center" },
  exampleText: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.muted },
});
