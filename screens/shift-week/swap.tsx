import { Image } from "expo-image";
import { Check } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Day, type Hours, type Person, type PersonId, TEAM } from "./data";
import { BackButton, RoundButton, ShiftPill } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  day: Day;
  shift: Hours;
  picked?: PersonId;
  onPick: (id: PersonId) => void;
  onAsk: (id: PersonId) => void;
  onBack: () => void;
};

export function Swap({ day, shift, picked, onPick, onAsk, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const person = TEAM.find((other) => other.id === picked);
  const tall = Math.max(148, Math.min(232, (height - insets.top - insets.bottom - 350) / 2));

  return (
    <View style={[styles.page, { paddingTop: insets.top + (height < 640 ? 0 : 4) }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.back}>
          <BackButton onPress={onBack} />
        </View>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.15}
          style={[styles.title, height < 640 && styles.titleShort]}
        >
          Who can take {day.name}?
        </Text>
        <ShiftPill day={day} shift={shift} />
        <View role="radiogroup" aria-label="Colleague" style={styles.grid}>
          {TEAM.map((other) => (
            <Card
              key={other.id}
              person={other}
              works={other.plan[day.id]}
              on={other.id === picked}
              tall={tall}
              onPress={() => onPick(other.id)}
            />
          ))}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <RoundButton
          label={person ? `Ask ${person.name}` : "Pick someone"}
          off={!person}
          onPress={() => person && onAsk(person.id)}
        />
      </View>
    </View>
  );
}

type CardProps = {
  person: Person;
  /** Their own shift that day. Then they can't take yours. */
  works?: Hours;
  on: boolean;
  tall: number;
  onPress: () => void;
};

function Card({ person, works, on, tall, onPress }: CardProps) {
  const state = works ? `Works ${works.from} to ${works.to}` : "Free";
  return (
    <Pressable
      role="radio"
      aria-checked={on}
      aria-disabled={!!works}
      aria-label={`${person.name}, ${state}`}
      disabled={!!works}
      onPress={onPress}
      style={[styles.card, { height: tall }, on && { backgroundColor: colors.marigold }]}
    >
      <Image
        alt=""
        source={person.photo}
        contentFit="contain"
        contentPosition="bottom"
        style={[styles.photo, { top: tall * 0.34 }, !!works && { opacity: 0.35 }]}
      />
      <Text maxFontSizeMultiplier={1.15} style={[styles.name, on && { color: colors.ink }]}>
        {person.name}
      </Text>
      <Text maxFontSizeMultiplier={1.15} style={[styles.state, on && { color: colors.ink }]}>
        {state}
      </Text>
      {on && (
        <View style={styles.check}>
          <Check size={19} strokeWidth={3.2} color={colors.marigold} />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.black },
  content: { flexGrow: 1, paddingHorizontal: 12, paddingBottom: 8 },
  back: { marginLeft: -2 },
  title: {
    ...tight,
    paddingHorizontal: 12,
    marginBottom: 18,
    fontFamily: fonts.heavy,
    fontSize: 38,
    lineHeight: 42,
    letterSpacing: -1.4,
    color: colors.onBlack,
  },
  titleShort: { marginBottom: 12, fontSize: 30, lineHeight: 34 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 8 },
  card: {
    flexBasis: "45%",
    flexGrow: 1,
    overflow: "hidden",
    paddingHorizontal: 18,
    paddingTop: 14,
    backgroundColor: colors.card,
    borderRadius: 32,
  },
  photo: { position: "absolute", left: 0, right: 0, bottom: "-9%" },
  name: { ...tight, fontFamily: fonts.heavy, fontSize: 20, lineHeight: 25, color: colors.onBlack },
  state: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 19,
    color: colors.onBlackMuted,
  },
  check: {
    position: "absolute",
    top: 14,
    right: 14,
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.black,
    borderRadius: 17,
  },
  foot: { paddingHorizontal: 12, paddingTop: 8 },
});
