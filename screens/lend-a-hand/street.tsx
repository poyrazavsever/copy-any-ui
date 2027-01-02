import { useEffect, useRef } from "react";
import {
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, { FadeIn, useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HOME, HOUSES, inLine, type Need, STREET } from "./data";
import { House } from "./house";
import { Button } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  needs: Need[];
  /** The picked house. */
  house: number;
  promised: number[];
  done: number[];
  /** Your own window was lit a moment ago. */
  fresh: boolean;
  onHouse: (house: number) => void;
  onPromise: () => void;
  onTakeDown: () => void;
  onAsk: () => void;
  onMine: () => void;
};

export function Street(props: Props) {
  const { needs, house, promised, done, fresh, onHouse, onPromise, onTakeDown, onAsk, onMine } =
    props;
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const size = Math.min(width * 0.103, height * 0.05, 46);
  // Whole pixels, so no sky shows between two houses.
  const wide = Math.round(Math.min(width * 0.42, height * 0.19));

  // The picked house comes to the middle of the street.
  const row = useRef<ScrollViewInstance>(null);
  const middle = (HOUSES.findIndex((one) => one.number === house) + 0.5) * wide - width / 2;
  const first = useRef(middle);
  useEffect(() => {
    row.current?.scrollTo({ x: Math.max(0, middle), animated: !still });
  }, [middle, still]);

  const need = needs.find((one) => one.house === house);
  const name = HOUSES.find((one) => one.number === house)?.name;
  const mine = house === HOME;
  const yes = promised.includes(house);
  const open = promised.filter((one) => !done.includes(one)).length;
  const kept = done.includes(house);
  const when = kept ? "Done today" : need && `By ${inLine(need.until)}, about ${need.long}`;

  const title = yes
    ? kept
      ? `You gave ${name} a hand`
      : `${name} knows you are coming`
    : need?.says;
  const note = yes || mine ? need?.deed : undefined;

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={[styles.sky, { paddingTop: insets.top + 8 }]}>
        <View style={styles.bar}>
          <Text style={styles.street}>{STREET}</Text>
          <Pressable
            role="button"
            aria-label={`My promises, ${open} open`}
            onPress={onMine}
            style={({ pressed }) => [styles.mine, pressed && { opacity: 0.7 }]}
          >
            <Text maxFontSizeMultiplier={1.3} style={styles.mineWord}>
              Mine
            </Text>
            {open > 0 && (
              <Text maxFontSizeMultiplier={1.3} style={styles.count}>
                {open}
              </Text>
            )}
          </Pressable>
        </View>

        <Animated.View
          key={`${house}${yes}`}
          entering={still ? undefined : FadeIn.duration(260)}
          aria-live="polite"
          style={styles.words}
        >
          <Text
            role="heading"
            maxFontSizeMultiplier={1.15}
            style={[styles.title, { fontSize: size, lineHeight: size * 1.08 }]}
          >
            {title}
          </Text>
          {note ? <Text style={styles.when}>{note}</Text> : null}
          <Text style={styles.when}>{when}</Text>
        </Animated.View>

        <ScrollView
          ref={row}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentOffset={{ x: Math.max(0, first.current), y: 0 }}
          style={styles.row}
          contentContainerStyle={styles.houses}
        >
          {HOUSES.map((look) => {
            const asks = needs.find((one) => one.house === look.number);
            const taken = promised.includes(look.number);
            const face = (
              <House
                look={look}
                width={wide}
                kind={asks?.kind}
                lit={Boolean(asks) && !taken}
                fresh={fresh && look.number === HOME}
                shows={look.number === house && Boolean(asks) && !taken}
              />
            );
            // Dark houses need nothing, so there is nothing to tap.
            if (!asks) return <View key={look.number}>{face}</View>;
            return (
              <Pressable
                key={look.number}
                role="button"
                aria-pressed={look.number === house}
                aria-label={`Number ${look.number}. ${asks.says}${taken ? ". You promised" : ""}`}
                onPress={() => onHouse(look.number)}
              >
                {face}
              </Pressable>
            );
          })}
        </ScrollView>
      </ScrollView>

      <View style={[styles.ground, { paddingBottom: Math.max(insets.bottom, 14) + 2 }]}>
        {mine ? (
          <Button wide look="pale" word="Take it down" onPress={onTakeDown} />
        ) : yes ? (
          <Button
            wide
            look="pale"
            word={kept ? "See my promises" : "Take it back"}
            onPress={kept ? onMine : onPromise}
          />
        ) : (
          <Button wide look="brick" word="I will help" onPress={onPromise} />
        )}
        <Button look="pale" word="Ask" onPress={onAsk} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.sky },
  sky: { flexGrow: 1 },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 22,
  },
  street: { ...tight, fontFamily: fonts.strong, fontSize: 18, lineHeight: 24, color: colors.ink },
  mine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 46,
    paddingHorizontal: 18,
    borderRadius: 23,
    backgroundColor: colors.white,
  },
  mineWord: { ...tight, fontFamily: fonts.strong, fontSize: 16, color: colors.ink },
  count: { ...tight, fontFamily: fonts.strong, fontSize: 16, color: colors.brick },
  words: { gap: 6, paddingHorizontal: 22, paddingTop: 16, paddingBottom: 20 },
  title: { ...tight, fontFamily: fonts.head, letterSpacing: -0.6, color: colors.ink },
  when: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 23, color: colors.inkOnSky },
  // Houses stand on the ground, whatever room is left above them.
  row: { flexGrow: 1 },
  houses: { alignItems: "flex-end" },
  ground: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 16,
    borderTopWidth: 10,
    borderTopColor: colors.kerb,
    backgroundColor: colors.white,
  },
});
