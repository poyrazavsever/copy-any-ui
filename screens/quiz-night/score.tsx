import { useEffect } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Team } from "./data";
import { Button } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  teams: Team[];
  round: number;
  rounds: number;
  onNext: () => void;
  onAgain: () => void;
  onTeams: () => void;
};

/** Every team is a column that grows a step for each point. */
export function Score({ teams, round, rounds, onNext, onAgain, onTeams }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const over = round >= rounds;
  const best = Math.max(...teams.map((team) => team.points));
  const leaders = teams.filter((team) => team.points === best);
  const title = over
    ? leaders.length === 1
      ? `${leaders[0]?.name} win`
      : "It is a tie"
    : `After round ${round}`;
  const size = Math.min(width * 0.138, height * 0.085, 62);

  return (
    <View style={[styles.page, { paddingTop: insets.top + 16 }]}>
      <Text
        role="heading"
        maxFontSizeMultiplier={1}
        style={[styles.title, { fontSize: size, lineHeight: size * 1.02 }]}
      >
        {title}
      </Text>
      <Text maxFontSizeMultiplier={1.2} style={styles.line}>
        {over
          ? `${rounds} rounds played`
          : `${rounds - round} more ${rounds - round === 1 ? "round" : "rounds"} to play`}
      </Text>
      <View style={styles.columns}>
        {teams.map((team, index) => (
          <Column key={team.id} team={team} part={team.points / rounds} order={index} />
        ))}
      </View>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Button
          word={over ? "Play again" : `Start round ${round + 1}`}
          onPress={over ? onAgain : onNext}
        />
        <Pressable role="button" onPress={onTeams} style={styles.change}>
          <Text maxFontSizeMultiplier={1.2} style={styles.changeText}>
            {over ? "Change the teams" : "Stop and change the teams"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function Column({ team, part, order }: { team: Team; part: number; order: number }) {
  const still = useReducedMotion();
  const tall = useSharedValue(still ? part : 0);
  useEffect(() => {
    const spring = withSpring(part, { stiffness: 70, damping: 13, mass: 1 });
    tall.set(still ? part : withDelay(250 + order * 130, spring));
  }, [part, order, still, tall]);
  // Nobody disappears: without a point there is still room for the name and a 0.
  const grow = useAnimatedStyle(() => ({ height: `${34 + tall.get() * 66}%` }));

  return (
    <Animated.View
      aria-label={`${team.name}, ${team.points} ${team.points === 1 ? "point" : "points"}`}
      style={[styles.column, { backgroundColor: team.color }, grow]}
    >
      <Text maxFontSizeMultiplier={1} style={styles.points}>
        {team.points}
      </Text>
      <Text numberOfLines={3} maxFontSizeMultiplier={1.1} style={styles.name}>
        {team.name}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.navy },
  title: {
    ...tight,
    paddingHorizontal: 20,
    fontFamily: fonts.fat,
    letterSpacing: -2,
    color: colors.white,
  },
  line: {
    ...tight,
    paddingHorizontal: 20,
    paddingTop: 6,
    fontFamily: fonts.strong,
    fontSize: 19,
    lineHeight: 26,
    color: colors.white,
  },
  columns: { flex: 1, flexDirection: "row", alignItems: "flex-end", marginTop: 20 },
  column: {
    flex: 1,
    justifyContent: "space-between",
    overflow: "hidden",
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 14,
  },
  points: {
    ...tight,
    fontFamily: fonts.fat,
    fontSize: 64,
    lineHeight: 70,
    letterSpacing: -2,
    color: colors.navy,
  },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 18, lineHeight: 21, color: colors.navy },
  foot: { paddingHorizontal: 20, paddingTop: 20, backgroundColor: colors.orange },
  change: { minHeight: 52, alignItems: "center", justifyContent: "center" },
  changeText: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.navy },
});
