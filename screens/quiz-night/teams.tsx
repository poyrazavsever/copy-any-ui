import { Plus } from "lucide-react-native";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { roundsFor, SPARE_NAMES, TEAM_COLORS, type Team } from "./data";
import { Button, Close } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { teams: Team[]; onChange: (teams: Team[]) => void; onStart: () => void };

/** Each team is a stripe across the page with its name on it. Tap a name to change it. */
export function Teams({ teams, onChange, onStart }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const add = () => {
    const color = TEAM_COLORS.find((one) => teams.every((team) => team.color !== one));
    const name = SPARE_NAMES.find((one) => teams.every((team) => team.name !== one));
    if (!color) return;
    const id = Math.max(...teams.map((team) => team.id)) + 1;
    onChange([...teams, { id, name: name ?? `Team ${id}`, color, points: 0 }]);
  };
  const rename = (id: number, name: string) =>
    onChange(teams.map((team) => (team.id === id ? { ...team, name } : team)));

  return (
    <View style={[styles.page, { paddingTop: insets.top + 16 }]}>
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Text
          role="heading"
          maxFontSizeMultiplier={1}
          style={[styles.title, { fontSize: width * 0.185, lineHeight: width * 0.18 }]}
        >
          Who is playing?
        </Text>
        <View style={styles.teams}>
          {teams.map((team, index) => (
            <View key={team.id} style={[styles.team, { backgroundColor: team.color }]}>
              <TextInput
                aria-label={`Name of team ${index + 1}`}
                value={team.name}
                onChangeText={(name) => rename(team.id, name)}
                onBlur={() => team.name.trim() === "" && rename(team.id, `Team ${index + 1}`)}
                maxLength={14}
                maxFontSizeMultiplier={1.1}
                selectTextOnFocus
                style={styles.name}
              />
              {teams.length > 2 && (
                <Close
                  label={`Remove ${team.name}`}
                  onPress={() => onChange(teams.filter((one) => one !== team))}
                />
              )}
            </View>
          ))}
        </View>
        {teams.length < 4 && (
          <Pressable
            role="button"
            onPress={add}
            style={({ pressed }) => [styles.add, pressed && { opacity: 0.6 }]}
          >
            <Plus size={26} strokeWidth={3.2} color={colors.navy} />
            <Text maxFontSizeMultiplier={1.2} style={styles.addText}>
              Add a team
            </Text>
          </Pressable>
        )}
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.rounds}>
          {roundsFor(teams.length)} rounds, one question each
        </Text>
        <Button word="Start" onPress={onStart} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.orange },
  body: { flexGrow: 1 },
  title: {
    ...tight,
    paddingHorizontal: 20,
    fontFamily: fonts.fat,
    letterSpacing: -2.5,
    color: colors.navy,
  },
  teams: { flexGrow: 1, maxHeight: 420, marginTop: 24 },
  team: {
    flex: 1,
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 20,
    paddingRight: 8,
  },
  name: {
    ...tight,
    flex: 1,
    minWidth: 0,
    height: 64,
    padding: 0,
    fontFamily: fonts.fat,
    fontSize: 32,
    letterSpacing: -0.8,
    color: colors.navy,
  },
  add: {
    alignSelf: "flex-start",
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 18,
  },
  addText: { ...tight, fontFamily: fonts.strong, fontSize: 20, color: colors.navy },
  foot: { gap: 12, paddingHorizontal: 20, paddingTop: 12 },
  rounds: {
    ...tight,
    textAlign: "center",
    fontFamily: fonts.strong,
    fontSize: 16,
    color: colors.navy,
  },
});
