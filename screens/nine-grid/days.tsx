import { Check } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Choice } from "./choice";
import {
  clock,
  dayName,
  type Game,
  isSolved,
  keyOf,
  LEVELS,
  MONTH,
  type Pick,
  puzzleOf,
  TODAY,
  WEEK,
} from "./data";
import { Button } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  games: Record<string, Game>;
  pick: Pick;
  timed: boolean;
  checked: boolean;
  onTimed: (on: boolean) => void;
  onChecked: (on: boolean) => void;
  onPlay: (pick: Pick) => void;
};

/** The week is a small board of its own: seven days wide, three levels high. */
export function Days({ games, pick, timed, checked, onTimed, onChecked, onPlay }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [at, setAt] = useState(pick);
  const game = games[keyOf(at)];
  const solved = isSolved(game, at);
  const { given } = puzzleOf(at);
  const empty = (game?.board ?? given).filter((one) => one === 0).length;
  const side = width < 340 ? 4 : 8;
  const cell = Math.min(64, (width - side * 2) / 7);
  const level = LEVELS.find((one) => one.id === at.level)?.name.toLowerCase();

  return (
    <View style={[styles.page, { paddingTop: insets.top + 12 }]}>
      <ScrollView contentContainerStyle={styles.body}>
        <View>
          <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.title}>
            {`${dayName(at.day)}, ${level}`}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.about}>
            {solved
              ? timed && game
                ? `Solved in ${clock(game.seconds)}`
                : "Solved"
              : game
                ? `${empty} fields to go`
                : `${81 - empty} numbers to start with`}
          </Text>
        </View>
        <View style={[styles.week, { paddingHorizontal: side }]}>
          <View aria-hidden style={styles.row}>
            {WEEK.map(({ day, name }) => (
              <View key={day} style={[styles.date, { width: cell }]}>
                <Text maxFontSizeMultiplier={1} style={styles.letter}>
                  {name.slice(0, 2)}
                </Text>
                <Text
                  maxFontSizeMultiplier={1}
                  style={[styles.number, day === TODAY && { fontFamily: fonts.strong }]}
                >
                  {day}
                </Text>
              </View>
            ))}
          </View>
          {LEVELS.map(({ id, name }) => (
            <View key={id}>
              <Text maxFontSizeMultiplier={1.1} style={styles.level}>
                {name}
              </Text>
              <View style={styles.row}>
                {WEEK.map(({ day }) => {
                  const one = { day, level: id };
                  const key = keyOf(one);
                  return (
                    <Day
                      key={key}
                      size={cell}
                      label={`${dayName(day)} ${day} ${MONTH}, ${name}`}
                      on={key === keyOf(at)}
                      state={
                        day > TODAY
                          ? "later"
                          : isSolved(games[key], one)
                            ? "solved"
                            : games[key]
                              ? "begun"
                              : "new"
                      }
                      onPress={() => setAt(one)}
                    />
                  );
                })}
              </View>
            </View>
          ))}
        </View>
        <View>
          <Choice word="Show the time" on={timed} onChange={onTimed} />
          <Choice word="Cross out mistakes" on={checked} onChange={onChecked} />
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Button
          word={solved ? "Look at it" : game ? "Go on" : "Start"}
          onPress={() => onPlay(at)}
        />
      </View>
    </View>
  );
}

type DayProps = {
  size: number;
  label: string;
  on: boolean;
  state: "solved" | "begun" | "new" | "later";
  onPress: () => void;
};
const SAID = { solved: "solved", begun: "begun", new: "not begun", later: "not out yet" };

function Day({ size, label, on, state, onPress }: DayProps) {
  return (
    <Pressable
      role="radio"
      aria-checked={on}
      aria-label={`${label}, ${SAID[state]}`}
      aria-disabled={state === "later"}
      disabled={state === "later"}
      onPress={onPress}
      style={{ width: size, height: Math.max(44, size), padding: 2 }}
    >
      <View
        style={[
          styles.day,
          state === "solved" && { backgroundColor: colors.ink },
          state === "later" && { backgroundColor: "transparent" },
          on && { backgroundColor: colors.coral },
        ]}
      >
        {state === "solved" && (
          <Check size={20} strokeWidth={1.8} color={on ? colors.ink : colors.field} />
        )}
        {state === "begun" && <View style={styles.begun} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  body: { flexGrow: 1, justifyContent: "space-between", gap: 16, paddingBottom: 8 },
  title: {
    ...tight,
    paddingHorizontal: 12,
    fontFamily: fonts.slim,
    fontSize: 38,
    lineHeight: 44,
    letterSpacing: -1,
    color: colors.ink,
  },
  about: {
    ...tight,
    marginTop: 4,
    paddingHorizontal: 12,
    fontFamily: fonts.body,
    fontSize: 18,
    color: colors.soft,
  },
  week: { gap: 6 },
  row: { flexDirection: "row" },
  date: { alignItems: "center", gap: 2, paddingBottom: 4 },
  letter: { ...tight, fontFamily: fonts.body, fontSize: 14, color: colors.soft },
  number: { ...tight, fontFamily: fonts.slim, fontSize: 22, color: colors.ink },
  level: {
    ...tight,
    paddingHorizontal: 4,
    paddingBottom: 3,
    fontFamily: fonts.strong,
    fontSize: 15,
    color: colors.ink,
  },
  day: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    backgroundColor: colors.field,
  },
  begun: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.ink },
  foot: { flexDirection: "row", paddingHorizontal: 12, paddingTop: 8 },
});
