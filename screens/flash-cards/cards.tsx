import { Check, ChevronLeft, RotateCcw, Undo2 } from "lucide-react-native";
import { useCallback, useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Deck } from "./data";
import { Button, IconButton } from "./parts";
import { Pile, STEP } from "./pile";
import { SwipeCard } from "./swipe-card";
import { colors, fonts, tight } from "./theme";

type Props = {
  deck: Deck;
  said: boolean[];
  onSay: (said: boolean[]) => void;
  onBack: () => void;
};

/** One pile, card by card. It gets thinner with every answer. */
export function Cards({ deck, said, onSay, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [thrown, setThrown] = useState<-1 | 0 | 1>(0);
  const at = said.length;
  const card = deck.cards[at];
  const next = deck.cards[at + 1];
  const left = deck.cards.length - at;

  const answer = useCallback(
    (known: boolean) => {
      setThrown(0);
      onSay([...said, known]);
    },
    [said, onSay],
  );

  return (
    <ScrollView
      contentContainerStyle={[
        styles.scroll,
        { paddingTop: insets.top + 4, paddingBottom: insets.bottom + 16 },
      ]}
    >
      <View style={styles.bar}>
        <IconButton icon={ChevronLeft} label="Back to the piles" onPress={onBack} />
        <Text role="heading" aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.left}>
          {left} left
        </Text>
        <IconButton
          icon={Undo2}
          label="Take back the last answer"
          off={at === 0}
          onPress={() => onSay(said.slice(0, -1))}
        />
      </View>

      {/* The room below keeps the size of the whole pile, so the card on top never jumps. */}
      <View
        style={[styles.table, { minHeight: Math.min(360, height * 0.5), paddingBottom: at * STEP }]}
      >
        <Pile tone="white" count={left} fill>
          <View style={styles.top}>
            {card && (
              <SwipeCard key={at} card={card} next={next} thrown={thrown} onAnswer={answer} />
            )}
          </View>
        </Pile>
      </View>

      <View style={styles.foot}>
        <Button label="Again" icon={RotateCcw} quiet onPress={() => setThrown(-1)} />
        <Button label="Known" icon={Check} onPress={() => setThrown(1)} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, paddingHorizontal: 20 },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: -12,
  },
  left: { ...tight, fontFamily: fonts.bold, fontSize: 19, color: colors.ink },
  table: { flex: 1, marginTop: 10 },
  top: { flex: 1 },
  foot: { flexDirection: "row", gap: 12, marginTop: 22 },
});
