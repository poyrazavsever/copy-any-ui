import { ArrowRight } from "lucide-react-native";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Recipe, say, type Taste } from "./data";
import { Back, Button } from "./parts";
import { Slide } from "./slide";
import { colors, fonts, tight } from "./theme";

type Props = {
  now: Recipe;
  next: Recipe;
  taste: Taste;
  onTaste: (taste: Taste) => void;
  onKeep: () => void;
  onBack: () => void;
};

/** Say how it tasted, and the page says what to do about it. */
export function Notes({ now, next, taste, onTaste, onKeep, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const gap = height < 620 ? 14 : 30;
  const size = Math.min(48, width * 0.122);
  const same = next.grind.name === now.grind.name && next.coffee === now.coffee;

  return (
    <View style={[styles.page, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Back onPress={onBack} />
        <View aria-live="polite" style={{ minHeight: size * 2.1 }}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1}
            style={[styles.title, { fontSize: size, lineHeight: size * 1.05 }]}
          >
            {say(taste)}
          </Text>
        </View>
        <View style={{ gap, marginTop: gap }}>
          <Slide
            name="From sour to bitter"
            low="Sour"
            high="Bitter"
            value={taste.bite}
            onChange={(bite) => onTaste({ ...taste, bite })}
          />
          <Slide
            name="From thin to strong"
            low="Thin"
            high="Strong"
            value={taste.body}
            onChange={(body) => onTaste({ ...taste, body })}
          />
        </View>
        <View style={styles.next}>
          <Text maxFontSizeMultiplier={1.2} style={styles.head}>
            {same ? "Next time the same" : "Next time"}
          </Text>
          <Change from={`${now.coffee} g`} to={`${next.coffee} g`} what="coffee" />
          <Change from={now.grind.name} to={next.grind.name} what="grind" />
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Button word="Keep for next time" onPress={onKeep} />
      </View>
    </View>
  );
}

function Change({ from, to, what }: { from: string; to: string; what: string }) {
  const same = from === to;
  return (
    <View
      accessible
      aria-label={same ? `${what} stays ${to}` : `${what} from ${from} to ${to}`}
      style={styles.change}
    >
      {!same && (
        <>
          <Text maxFontSizeMultiplier={1.2} style={styles.from}>
            {from}
          </Text>
          <ArrowRight size={20} strokeWidth={2.6} color={colors.petrol} />
        </>
      )}
      <Text maxFontSizeMultiplier={1.2} style={[styles.to, !same && { color: colors.copper }]}>
        {same ? `${to} ${what}` : to}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  scroll: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 12 },
  title: {
    ...tight,
    marginTop: 4,
    letterSpacing: -1.2,
    fontFamily: fonts.big,
    color: colors.petrol,
  },

  next: { marginTop: "auto", paddingTop: 14 },
  head: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 25, color: colors.muted },
  change: {
    minHeight: 44,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: 10,
  },
  from: { ...tight, fontFamily: fonts.strong, fontSize: 27, lineHeight: 36, color: colors.petrol },
  to: { ...tight, fontFamily: fonts.big, fontSize: 27, lineHeight: 36, color: colors.petrol },
  foot: { paddingHorizontal: 20, paddingTop: 10 },
});
