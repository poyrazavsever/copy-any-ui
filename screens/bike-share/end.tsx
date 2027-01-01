import { ArrowLeft } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BIKE, euros, km, priceAt } from "./data";
import { LockSlide } from "./lock";
import { colors, fonts, tight } from "./theme";
import { Track } from "./track";

type Props = { minutes: number; from: string; to: string; onBack: () => void; onDone: () => void };

export function End({ minutes, from, to, onBack, onDone }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [locked, setLocked] = useState(false);
  const foot = 176 + Math.max(insets.bottom, 12);
  const price = Math.min(width * 0.2, height * 0.115, 88);
  // The line takes what the words above and below it leave.
  const room = height - foot - insets.top - 56 - price * 1.2 - 110;
  const wide = Math.min(width - 40, Math.max(120, room) * 1.75);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 6 }}>
        <Pressable
          role="button"
          aria-label="Keep riding"
          aria-disabled={locked}
          disabled={locked}
          onPress={onBack}
          style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
        >
          {!locked && <ArrowLeft size={26} strokeWidth={2.6} color={colors.ink} />}
        </Pressable>
        <View style={styles.side}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1}
            style={[styles.price, { fontSize: price, lineHeight: price * 1.2 }]}
          >
            {euros(priceAt(minutes))}
          </Text>
          <Text maxFontSizeMultiplier={1.15} style={styles.detail}>
            {`${minutes} min, ${km(minutes)}`}
          </Text>
        </View>
        <View style={styles.way}>
          <View>
            <Text maxFontSizeMultiplier={1.1} style={[styles.place, styles.to]}>
              {to}
            </Text>
            <Track width={wide} height={wide / 1.75} />
            <Text maxFontSizeMultiplier={1.1} style={styles.place}>
              {from}
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.card, { marginBottom: Math.max(insets.bottom, 12) }]}>
        <View aria-live="polite" style={styles.line}>
          <Text maxFontSizeMultiplier={1.15} style={styles.question}>
            {locked ? "Thank you" : "In the dock?"}
          </Text>
          {locked ? (
            <Pressable
              role="button"
              onPress={onDone}
              style={({ pressed }) => [styles.done, pressed && { opacity: 0.6 }]}
            >
              <Text maxFontSizeMultiplier={1.15} style={styles.doneWord}>
                Done
              </Text>
            </Pressable>
          ) : (
            <Text maxFontSizeMultiplier={1.15} style={styles.bike}>
              {BIKE}
            </Text>
          )}
        </View>
        <LockSlide locked={locked} onLock={() => setLocked(true)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.pink },
  back: { width: 48, height: 48, alignItems: "center", justifyContent: "center", marginLeft: 8 },
  side: { paddingHorizontal: 20 },
  price: { ...tight, fontFamily: fonts.heavy, color: colors.ink },
  detail: { ...tight, fontFamily: fonts.strong, fontSize: 18, lineHeight: 26, color: colors.ink },
  way: { flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 6 },
  place: { ...tight, fontFamily: fonts.strong, fontSize: 16, lineHeight: 24, color: colors.ink },
  to: { textAlign: "right" },
  card: {
    marginHorizontal: 12,
    padding: 14,
    backgroundColor: colors.white,
    borderRadius: 32,
  },
  line: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
    paddingHorizontal: 8,
  },
  question: { ...tight, fontFamily: fonts.heavy, fontSize: 22, color: colors.ink },
  bike: { ...tight, fontFamily: fonts.body, fontSize: 15, color: colors.petrol },
  done: {
    minWidth: 88,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    marginRight: -4,
    backgroundColor: colors.mint,
    borderRadius: 18,
  },
  doneWord: { ...tight, fontFamily: fonts.heavy, fontSize: 16, color: colors.ink },
});
