import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Match, NAMES, pointsOf } from "./data";
import { TennisBall } from "./parts";
import { play, type Side } from "./score";
import { colors, fonts, tight } from "./theme";

type Props = {
  /** Newest first. The one being played counts as soon as it is won. */
  matches: Match[];
  onOpen: (id: string) => void;
};

const COUNT = ["level", "one match", "two matches", "three matches", "four matches"];

/** All matches between two friends. Each ball lies on the side of whoever won. */
export function SeasonPage({ matches, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const rows = matches.map((match) => ({ match, score: play(pointsOf(match), match.first) }));
  const wins = (side: Side) => rows.filter(({ score }) => score.winner === side).length;
  const won = { a: wins("a"), b: wins("b") };
  const gap = won.a - won.b;
  const size = Math.min(width * 0.36, height * 0.19, 150);
  const title =
    gap === 0
      ? `Level at ${won.a} all`
      : `${NAMES[gap > 0 ? "a" : "b"]} is ${COUNT[Math.abs(gap)] ?? `${Math.abs(gap)} matches`} ahead`;
  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 14 }}
    >
      <Text
        role="heading"
        maxFontSizeMultiplier={1.25}
        style={[styles.title, { fontSize: Math.min(28, width * 0.068) }]}
      >
        {title}
      </Text>
      <View style={styles.court}>
        <View aria-hidden style={styles.net} />
        <View style={styles.sides}>
          {(["a", "b"] as const).map((side) => (
            <View
              key={side}
              role="img"
              aria-label={`${NAMES[side]} won ${won[side]}`}
              style={[styles.side, side === "b" && styles.onRight]}
            >
              <Text maxFontSizeMultiplier={1.2} style={styles.name}>
                {NAMES[side]}
              </Text>
              <Text
                maxFontSizeMultiplier={1}
                style={[styles.wins, { fontSize: size, lineHeight: size }]}
              >
                {won[side]}
              </Text>
            </View>
          ))}
        </View>

        {rows.map(({ match, score }) => {
          const sets = score.sets.map((set) => `${set.a}–${set.b}`).join(width < 350 ? " " : "  ");
          const who = score.winner ? `${NAMES[score.winner]} won` : "still playing";
          const right = score.winner === "b";
          return (
            <Pressable
              key={match.id}
              role="button"
              aria-label={`${match.day}, ${who}, ${sets}`}
              onPress={() => onOpen(match.id)}
              style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.deep }]}
            >
              {score.winner ? (
                <View style={[styles.won, right ? styles.wonRight : styles.wonLeft]}>
                  <TennisBall size={26} />
                  <View style={right && { alignItems: "flex-end" }}>
                    <Text maxFontSizeMultiplier={1.15} style={styles.sets}>
                      {sets}
                    </Text>
                    <Text maxFontSizeMultiplier={1.15} style={styles.day}>
                      {match.day}
                    </Text>
                  </View>
                </View>
              ) : (
                <>
                  <View style={styles.live}>
                    <Text maxFontSizeMultiplier={1.15} style={styles.sets}>
                      Playing now
                    </Text>
                  </View>
                  <TennisBall size={26} />
                  <View style={[styles.live, { alignItems: "flex-end" }]}>
                    <Text maxFontSizeMultiplier={1.15} style={styles.sets}>
                      {sets}
                    </Text>
                  </View>
                </>
              )}
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.green },
  title: {
    ...tight,
    paddingHorizontal: 24,
    paddingBottom: 18,
    fontFamily: fonts.heavy,
    lineHeight: 34,
    letterSpacing: -0.5,
    color: colors.white,
  },
  court: { flexGrow: 1, paddingBottom: 20 },
  net: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: "50%",
    width: 3,
    marginLeft: -1.5,
    backgroundColor: colors.white,
  },
  sides: { flexDirection: "row", paddingHorizontal: 24, paddingBottom: 14 },
  side: { flex: 1 },
  onRight: { alignItems: "flex-end" },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 18, lineHeight: 24, color: colors.white },
  wins: { ...tight, fontFamily: fonts.heavy, letterSpacing: -4, color: colors.white },
  row: { flexDirection: "row", alignItems: "center", minHeight: 64, paddingHorizontal: 24 },
  won: { width: "50%", alignItems: "center", gap: 9 },
  wonLeft: { flexDirection: "row", marginRight: "auto" },
  wonRight: { flexDirection: "row-reverse", marginLeft: "auto" },
  live: { flex: 1 },
  sets: { ...tight, fontFamily: fonts.strong, fontSize: 16, lineHeight: 22, color: colors.white },
  day: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 19,
    color: colors.onGreenMuted,
  },
});
