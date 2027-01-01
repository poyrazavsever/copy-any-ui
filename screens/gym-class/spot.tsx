import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  canCancel,
  cancelBy,
  clock,
  DAYS,
  KINDS,
  type Mine,
  PLACES,
  type Session,
  whereIs,
} from "./data";
import { Floor } from "./floor";
import { Action, Back } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  session: Session;
  mine: Mine;
  place: number | null;
  onPlace: (place: number) => void;
  /** 0 puts you on the wait list. */
  onBook: (place: number) => void;
  onLeave: () => void;
  onBack: () => void;
  onWeek: () => void;
};

/** The room from above. Take a free place, or wait for one when all twelve are gone. */
export function Spot({ session, mine, place, onPlace, onBook, onLeave, onBack, onWeek }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const held = mine[session.id];
  const full = session.taken.length === PLACES;
  const waiting = session.waiting ?? 0;
  const free = canCancel(session);
  const moved = held !== undefined && held > 0 && place !== held;

  const title = full
    ? held === 0
      ? "You are on the list"
      : "Full for now"
    : held && !moved
      ? `Place ${held} is yours`
      : place
        ? `Place ${place}`
        : "Where do you want to stand?";
  const text = full
    ? held === 0
      ? `Number ${waiting + 1} in line. If a place opens, it is yours and we tell you.`
      : `${waiting} people are waiting. You would be number ${waiting + 1}.`
    : place
      ? `${whereIs(place)}.`
      : "Tap a free place on the floor.";
  const rule = free
    ? `Free to cancel until ${cancelBy(session)} on ${DAYS[session.day]?.name}.`
    : "Starts in under two hours, so it can no longer be cancelled.";

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 2 }}>
        <View style={styles.head}>
          <Back onPress={onBack} />
          <Text maxFontSizeMultiplier={1.15} style={styles.class}>
            {KINDS[session.kind].name}, {DAYS[session.day]?.name.slice(0, 3)} {clock(session.at)}
          </Text>
        </View>

        <Floor
          wide={Math.min(width, 430)}
          tall={height * 0.115}
          taken={session.taken}
          place={full ? null : place}
          onPlace={onPlace}
        />

        <View aria-live="polite" style={styles.words}>
          <Text role="heading" maxFontSizeMultiplier={1.15} style={styles.title}>
            {title}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.text}>
            {text}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.rule}>
            {rule}
          </Text>
        </View>
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        {held === undefined || moved ? (
          <Action
            label={
              full
                ? "Join the wait list"
                : !place
                  ? "Choose a place first"
                  : moved
                    ? `Move to place ${place}`
                    : `Book place ${place}`
            }
            off={!full && !place}
            onPress={() => onBook(full ? 0 : (place ?? 0))}
          />
        ) : (
          <View style={styles.two}>
            {(free || held === 0) && (
              <View style={styles.half}>
                <Action
                  quiet
                  label={held === 0 ? "Leave the list" : "Cancel place"}
                  onPress={onLeave}
                />
              </View>
            )}
            <View style={styles.half}>
              <Action label="Done" onPress={onWeek} />
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  head: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 20 },
  class: { ...tight, flex: 1, fontFamily: fonts.strong, fontSize: 18, color: colors.white },
  words: { paddingHorizontal: 20, paddingTop: 22, paddingBottom: 20 },
  title: {
    ...tight,
    fontFamily: fonts.display,
    fontSize: 27,
    lineHeight: 33,
    color: colors.white,
  },
  text: {
    ...tight,
    marginTop: 6,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 26,
    color: colors.white,
  },
  rule: {
    ...tight,
    marginTop: 10,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.muted,
  },
  foot: { paddingTop: 12, paddingHorizontal: 20 },
  two: { flexDirection: "row", gap: 10 },
  half: { flex: 1 },
});
