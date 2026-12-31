import { Image } from "expo-image";
import { Camera, X } from "lucide-react-native";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Draft, PHOTO, PLACES } from "./data";
import { Main, Round } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { first: Draft; onPost: (draft: Draft) => void; onBack: () => void };

const digits = (text: string) => text.replace(/\D/g, "").replace(/^0+/, "").slice(0, 4);

/** Photo, name, price, where to meet. Nothing else is asked. */
export function Sell({ first, onPost, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState(first);
  const change = (part: Partial<Draft>) => setDraft({ ...draft, ...part });
  const high = Number(draft.lowest) > Number(draft.price);
  const ready = draft.photo && draft.title.trim() !== "" && draft.price !== "" && !high;

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.page}>
      <View style={[styles.top, { paddingTop: insets.top + 4 }]}>
        <Round label="Back" onPress={onBack} />
        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.heading}>
          Sell something
        </Text>
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
        {draft.photo ? (
          <View style={styles.photo}>
            <Image source={PHOTO} alt="Your photo" contentFit="cover" style={styles.fill} />
            <View style={styles.drop}>
              <Round icon={X} label="Remove photo" onPress={() => change({ photo: false })} />
            </View>
          </View>
        ) : (
          <Pressable
            role="button"
            onPress={() => change({ photo: true })}
            style={({ pressed }) => [styles.photo, styles.empty, pressed && { opacity: 0.8 }]}
          >
            <Camera size={34} strokeWidth={2} color={colors.bottle} />
            <Text style={styles.add}>Add a photo</Text>
          </Pressable>
        )}

        <TextInput
          aria-label="What is it"
          value={draft.title}
          onChangeText={(title) => change({ title })}
          placeholder="What is it?"
          placeholderTextColor={colors.muted}
          maxLength={28}
          returnKeyType="done"
          maxFontSizeMultiplier={1.2}
          style={styles.title}
        />

        <View style={styles.prices}>
          <Money label="Price" value={draft.price} onChange={(price) => change({ price })} />
          <Money
            label="Lowest you take"
            value={draft.lowest}
            onChange={(lowest) => change({ lowest })}
          />
        </View>
        {high && <Text style={styles.wrong}>The lowest has to be below the price.</Text>}

        <Text style={styles.label}>Where to meet</Text>
        <View role="radiogroup" aria-label="Where to meet">
          {PLACES.map((place) => (
            <Pressable
              key={place}
              role="radio"
              aria-checked={place === draft.place}
              onPress={() => change({ place })}
              style={styles.place}
            >
              <View style={[styles.ring, place === draft.place && styles.ringOn]} />
              <Text style={styles.placeWord}>{place}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Main label="Put it up" off={!ready} onPress={() => onPost(draft)} />
      </View>
    </KeyboardAvoidingView>
  );
}

type MoneyProps = { label: string; value: string; onChange: (value: string) => void };

function Money({ label, value, onChange }: MoneyProps) {
  return (
    <View style={styles.money}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.amount}>
        <Text maxFontSizeMultiplier={1.1} style={styles.euro}>
          €
        </Text>
        <TextInput
          aria-label={`${label} in euros`}
          value={value}
          onChangeText={(text) => onChange(digits(text))}
          placeholder="0"
          placeholderTextColor={colors.muted}
          keyboardType="number-pad"
          maxFontSizeMultiplier={1.1}
          style={[styles.euro, styles.number]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  top: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingBottom: 10,
  },
  heading: {
    ...tight,
    fontFamily: fonts.heavy,
    fontSize: 25,
    letterSpacing: -0.9,
    color: colors.ink,
  },
  scroll: { flexGrow: 1, paddingHorizontal: 16, paddingBottom: 12 },
  photo: { aspectRatio: 1.45, borderRadius: 16, overflow: "hidden" },
  fill: { flex: 1 },
  drop: { position: "absolute", top: 10, right: 10 },
  empty: { alignItems: "center", justifyContent: "center", gap: 10, backgroundColor: colors.pink },
  add: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.bottle },
  title: {
    ...tight,
    minHeight: 60,
    marginTop: 10,
    paddingVertical: 10,
    borderBottomWidth: 2,
    borderBottomColor: colors.mist,
    fontFamily: fonts.bold,
    fontSize: 24,
    letterSpacing: -0.6,
    color: colors.ink,
  },
  prices: { flexDirection: "row", gap: 16, marginBottom: 18 },
  money: { flex: 1, borderBottomWidth: 2, borderBottomColor: colors.mist },
  amount: { flexDirection: "row", alignItems: "center" },
  euro: {
    ...tight,
    fontFamily: fonts.heavy,
    fontSize: 46,
    letterSpacing: -2.4,
    color: colors.ink,
  },
  number: { flex: 1, minWidth: 0, height: 60, paddingVertical: 0, paddingLeft: 2 },
  label: { ...tight, marginTop: 14, fontFamily: fonts.body, fontSize: 15, color: colors.muted },
  wrong: { ...tight, marginTop: -8, fontFamily: fonts.bold, fontSize: 15, color: "#A3204F" },
  place: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 48 },
  ring: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: colors.muted },
  ringOn: { borderWidth: 8, borderColor: colors.bottle, backgroundColor: colors.white },
  placeWord: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.ink },
  foot: { paddingHorizontal: 16, paddingTop: 8 },
});
