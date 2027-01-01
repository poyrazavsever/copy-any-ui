import { ArrowLeft, Check } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { euros, type Front, PEOPLE, PRICE } from "./data";
import { Days } from "./days";
import { Letterbox } from "./letterbox";
import { Button, IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  front: Front;
  to: string[];
  sent: boolean;
  onTo: (to: string[]) => void;
  onSend: () => void;
  onAgain: () => void;
  onBack: () => void;
};

/** Who gets the card, what it costs, and after sending the days of its way. */
export function Way({ front, to, sent, onTo, onSend, onAgain, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const count = to.length;
  const cards = `${count} ${count === 1 ? "card" : "cards"}`;
  // The box takes all the room that the list leaves.
  const [high, setHigh] = useState(0);
  const box = Math.min(width * 0.54, high * 0.86, 300);

  return (
    <View style={[styles.page, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.body}>
        <View
          style={[styles.hero, { minHeight: Math.max(190, height * 0.34) }]}
          onLayout={(event) => setHigh(event.nativeEvent.layout.height)}
        >
          <View style={styles.words}>
            <IconButton label="Back" onPress={onBack}>
              <ArrowLeft size={26} strokeWidth={2.2} color={colors.ink} />
            </IconButton>
            <View aria-live="polite" style={styles.sum}>
              <Text
                role="heading"
                maxFontSizeMultiplier={1}
                style={[styles.cards, { fontSize: Math.min(44, width * 0.104) }]}
              >
                {sent ? "Sent" : cards}
              </Text>
              <Text maxFontSizeMultiplier={1.1} style={styles.price}>
                {sent ? `${cards}, ${euros(count * PRICE)}` : `${euros(PRICE)} each, with postage`}
              </Text>
            </View>
          </View>
          <View style={styles.box}>
            {high > 0 && <Letterbox front={front} sent={sent} width={box} height={high} />}
          </View>
        </View>
        <View style={styles.list}>{sent ? <Days to={to} /> : <People to={to} onTo={onTo} />}</View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        {sent ? (
          <Button word="Make another card" onPress={onAgain} />
        ) : (
          <Button
            word={count ? `Send ${cards} for ${euros(count * PRICE)}` : "Pick somebody first"}
            off={count === 0}
            onPress={onSend}
          />
        )}
      </View>
    </View>
  );
}

function People({ to, onTo }: { to: string[]; onTo: (to: string[]) => void }) {
  return (
    <>
      {PEOPLE.map((person) => {
        const on = to.includes(person.id);
        return (
          <Pressable
            key={person.id}
            role="checkbox"
            aria-checked={on}
            aria-label={`${person.name}, ${person.town}, there on ${person.arrives}`}
            onPress={() => onTo(on ? to.filter((id) => id !== person.id) : [...to, person.id])}
            style={styles.row}
          >
            <View style={styles.who}>
              <Text maxFontSizeMultiplier={1.2} style={styles.name}>
                {person.name}
              </Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.small}>
                {`${person.town}, there on ${person.arrives}`}
              </Text>
            </View>
            <View style={[styles.check, on && { backgroundColor: colors.sea }]}>
              {on && <Check size={20} strokeWidth={3} color={colors.card} />}
            </View>
          </Pressable>
        );
      })}
    </>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.sky },
  body: { flexGrow: 1 },
  hero: { flexGrow: 1, flexDirection: "row", paddingRight: 20 },
  words: { flex: 1, justifyContent: "space-between", paddingLeft: 6, paddingBottom: 22 },
  sum: { paddingLeft: 10 },
  cards: {
    ...tight,
    fontFamily: fonts.fat,
    lineHeight: 48,
    letterSpacing: -1.4,
    color: colors.ink,
  },
  price: {
    ...tight,
    paddingTop: 4,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 22,
    color: colors.muted,
  },
  box: { justifyContent: "flex-end" },
  // As high as the four days, so the box stands still when the card drops in.
  list: {
    minHeight: 256,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 8,
    backgroundColor: colors.card,
  },
  row: { flexGrow: 1, minHeight: 68, flexDirection: "row", alignItems: "center", gap: 12 },
  who: { flex: 1, gap: 2 },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 19, lineHeight: 25, color: colors.ink },
  small: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
  check: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.sea,
    borderRadius: 4,
  },
  foot: { paddingHorizontal: 16, paddingTop: 8, backgroundColor: colors.card },
});
