import { Manrope_500Medium } from "@expo-google-fonts/manrope/500Medium";
import { Manrope_700Bold } from "@expo-google-fonts/manrope/700Bold";
import { Manrope_800ExtraBold } from "@expo-google-fonts/manrope/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { type LayoutChangeEvent, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { FadeIn, FadeOut, useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BankCard } from "./bank-card";
import { CARDS, euros } from "./cards";
import { Details } from "./details";
import { colors, fonts, tight } from "./theme";

const TOTAL = CARDS.reduce((sum, card) => sum + card.cents, 0);
/** How much of a tucked-away card still shows: its name, and enough to tap. */
const PEEK = 50;

export default function CardWallet() {
  const [ready] = useFonts({ Manrope_500Medium, Manrope_700Bold, Manrope_800ExtraBold });
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const still = useReducedMotion();
  const [box, setBox] = useState({ width: window.width, height: window.height });
  const [openId, setOpenId] = useState<string | null>(null);
  const [frozen, setFrozen] = useState<string[]>([]);

  if (!ready) return <View style={styles.screen} />;

  const { width, height } = box;
  const top = insets.top + 12;
  const foot = Math.max(insets.bottom, 12);
  const cardWidth = width - 32;
  const cardHeight = Math.min(cardWidth / 1.586, height * 0.262);
  const open = CARDS.find((card) => card.id === openId);

  // Stacked: the cards share the room under the total. Open: one on top, the others at the foot.
  const total = Math.min(width * 0.17, height * 0.1, 78);
  const first = top + total * 1.1 + 24 + Math.min(44, height * 0.04);
  const step = (height - foot - cardHeight - first) / (CARDS.length - 1);
  const pile = height - foot - PEEK * (CARDS.length - 1);

  const placeOf = (index: number) => {
    if (!open) return first + step * index;
    const chosen = CARDS.indexOf(open);
    if (index === chosen) return top;
    return pile + PEEK * (index > chosen ? index - 1 : index);
  };
  const freeze = (id: string) =>
    setFrozen((now) => (now.includes(id) ? now.filter((other) => other !== id) : [...now, id]));

  return (
    <View
      style={styles.screen}
      onLayout={(event: LayoutChangeEvent) => setBox(event.nativeEvent.layout)}
    >
      {!open && (
        <Animated.View
          entering={still ? undefined : FadeIn.delay(120).duration(200)}
          exiting={still ? undefined : FadeOut.duration(100)}
          style={[styles.total, { top }]}
        >
          <Text
            role="heading"
            maxFontSizeMultiplier={1}
            style={[styles.sum, { fontSize: total, lineHeight: total * 1.1 }]}
          >
            {euros(TOTAL)}
          </Text>
          <Text maxFontSizeMultiplier={1.1} style={styles.note}>
            on four cards
          </Text>
        </Animated.View>
      )}

      {open && (
        <View
          key={open.id}
          style={{
            position: "absolute",
            top: top + cardHeight + Math.min(20, height * 0.014),
            bottom: height - pile,
            width,
          }}
        >
          <Details
            card={open}
            size={Math.min(width * 0.14, height * 0.07, 60)}
            row={Math.max(44, Math.min(60, height * 0.068))}
            frozen={frozen.includes(open.id)}
            onFreeze={() => freeze(open.id)}
            onClose={() => setOpenId(null)}
          />
        </View>
      )}

      {CARDS.map((card, index) => {
        const chosen = card.id === openId;
        const cold = frozen.includes(card.id) ? ", frozen" : "";
        return (
          <BankCard
            key={card.id}
            card={card}
            y={placeOf(index)}
            width={cardWidth}
            height={cardHeight}
            front={chosen}
            frozen={frozen.includes(card.id)}
            wait={chosen ? 0 : index * 22}
            label={
              chosen
                ? `${card.name} card${cold}. Put it back`
                : `${card.name} card ending in ${card.last4}${cold}. Open`
            }
            onPress={() => setOpenId(chosen ? null : card.id)}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.background },
  total: { position: "absolute", left: 22, right: 16 },
  sum: { ...tight, fontFamily: fonts.display, letterSpacing: -3, color: colors.ink },
  note: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 24, color: colors.muted },
});
