import { Image } from "expo-image";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, DAYS, KINDS, long, type Mine, PLACES, type Session, used } from "./data";
import { Action, Back } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { session: Session; mine: Mine; onPlace: () => void; onBack: () => void };

/** What the class is, with every part as tall as it is long. */
export function Lesson({ session, mine, onPlace, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const kind = KINDS[session.kind];
  const place = mine[session.id];
  const left = PLACES - used(session, mine);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 2 }}>
        <View style={styles.side}>
          <Back onPress={onBack} />
          <Text
            role="heading"
            maxFontSizeMultiplier={1.1}
            style={[styles.title, { fontSize: Math.min(width * 0.112, 48) }]}
          >
            {kind.name}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.when}>
            {DAYS[session.day]?.name} {clock(session.at)}, {long(kind)} minutes
          </Text>
        </View>

        <Image
          source={kind.picture}
          alt=""
          contentFit="cover"
          contentPosition="top"
          style={[styles.picture, { height: Math.min(height * 0.31, 300) }]}
        />

        <View style={[styles.side, styles.end]}>
          {kind.steps.map((step, index) => (
            <View
              key={step.what}
              style={[styles.step, { minHeight: Math.max(step.minutes * 5.2, 44) }]}
            >
              <View style={[styles.length, index % 2 === 1 && { backgroundColor: colors.muted }]} />
              <Text maxFontSizeMultiplier={1.2} style={styles.minutes}>
                {step.minutes} min
              </Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.what}>
                {step.what}
              </Text>
            </View>
          ))}

          <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.sub}>
            Bring
          </Text>
          <Text style={styles.text}>{kind.bring}</Text>
          <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.sub}>
            {kind.teacher}
          </Text>
          <Text style={styles.text}>{kind.about}</Text>
        </View>
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Text maxFontSizeMultiplier={1.15} style={styles.left}>
          {place
            ? `Place ${place}`
            : place === 0
              ? "You wait"
              : left > 0
                ? `${left} of ${PLACES} left`
                : "Full"}
        </Text>
        <View style={styles.action}>
          <Action
            label={
              place !== undefined ? "See your place" : left > 0 ? "Choose a place" : "Wait list"
            }
            onPress={onPlace}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  end: { paddingBottom: 32 },
  side: { paddingHorizontal: 20 },
  title: { ...tight, marginTop: 4, fontFamily: fonts.display, color: colors.white },
  when: { ...tight, marginTop: 6, fontFamily: fonts.body, fontSize: 18, color: colors.white },
  picture: { marginTop: 22, marginBottom: 28 },
  step: { flexDirection: "row", gap: 14, paddingBottom: 3 },
  length: { width: 6, backgroundColor: colors.mint },
  minutes: {
    ...tight,
    width: 64,
    fontFamily: fonts.strong,
    fontSize: 17,
    lineHeight: 24,
    color: colors.white,
  },
  what: {
    ...tight,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: colors.white,
  },
  sub: {
    ...tight,
    marginTop: 30,
    fontFamily: fonts.display,
    fontSize: 20,
    lineHeight: 26,
    color: colors.white,
  },
  text: {
    ...tight,
    marginTop: 6,
    marginBottom: 4,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 25,
    color: colors.muted,
  },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingTop: 14,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderColor: colors.line,
  },
  left: { ...tight, minWidth: 96, fontFamily: fonts.strong, fontSize: 17, color: colors.white },
  action: { flex: 1 },
});
