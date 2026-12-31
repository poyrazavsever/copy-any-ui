import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BRING, type Doctor, dayOf, MONTH, type Slot } from "./data";
import { Back, Button, Window } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  doctor: Doctor;
  visit: Slot;
  /** Just arrived here: the slip prints itself. Otherwise it is already out. */
  print: boolean;
  onMove: () => void;
  onCancel: () => void;
  onBack: () => void;
};

export function Booked({ doctor, visit, print, onMove, onCancel, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const [asking, setAsking] = useState(false);
  const [tall, setTall] = useState(600);
  const out = useSharedValue(print && !still ? 0 : 1);
  const size = Math.min(width * 0.2, height * 0.105, 84);

  useEffect(() => {
    const move = { duration: 700, easing: Easing.out(Easing.cubic) };
    out.set(still ? 1 : withDelay(120, withTiming(1, move)));
  }, [still, out]);

  // The slip comes out of the slot under the heading, like a printed one.
  const slip = useAnimatedStyle(() => ({ transform: [{ translateY: (out.get() - 1) * tall }] }));

  return (
    <View style={styles.page}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content}>
        <View style={styles.above} />
        <View style={[styles.top, { paddingTop: insets.top + 4 }]}>
          <Back color={colors.white} onPress={onBack} />
          <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
            See you on {dayOf(visit.day)?.long}
          </Text>
        </View>
        <View style={styles.slot} />

        <View style={styles.mouth}>
          <Animated.View
            onLayout={(event) => setTall(event.nativeEvent.layout.height)}
            style={[styles.slip, slip]}
          >
            <Text
              maxFontSizeMultiplier={1.05}
              style={[styles.hour, { fontSize: size, lineHeight: size * 1.05 }]}
            >
              {visit.hour}
            </Text>
            <Text style={styles.date}>
              {dayOf(visit.day)?.long} {visit.day} {MONTH}
            </Text>
            <View style={styles.who}>
              <Window doctor={doctor} width={64} height={74} />
              <View style={{ flex: 1 }}>
                <Text style={styles.strong}>
                  Dr. {doctor.first} {doctor.last}
                </Text>
                <Text style={styles.plain}>{doctor.street}</Text>
                <Text style={styles.plain}>{doctor.room}</Text>
              </View>
            </View>
            <View style={styles.bring}>
              <Text style={styles.strong}>Please bring</Text>
              {BRING.map((thing) => (
                <Text key={thing} style={styles.plain}>
                  {thing}
                </Text>
              ))}
            </View>
          </Animated.View>
        </View>
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) + 4 }]}>
        {asking && (
          <Text aria-live="polite" style={styles.ask}>
            Cancel this visit?
          </Text>
        )}
        <View style={styles.buttons}>
          <View style={styles.half}>
            <Button
              look={asking ? "warn" : "line"}
              label={asking ? "Yes, cancel" : "Cancel"}
              onPress={() => (asking ? onCancel() : setAsking(true))}
            />
          </View>
          <View style={styles.half}>
            <Button
              label={asking ? "Keep it" : "Move"}
              onPress={() => (asking ? setAsking(false) : onMove())}
            />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  content: { flexGrow: 1, paddingBottom: 12 },
  above: {
    position: "absolute",
    top: -600,
    left: 0,
    right: 0,
    height: 601,
    backgroundColor: colors.forest,
  },
  top: { paddingHorizontal: 24, paddingBottom: 26, backgroundColor: colors.forest },
  title: {
    ...tight,
    marginTop: 6,
    fontFamily: fonts.medium,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -0.8,
    color: colors.white,
  },
  slot: {
    height: 10,
    marginTop: -5,
    marginHorizontal: 14,
    backgroundColor: "#0F2C21",
    borderRadius: 5,
  },
  mouth: { overflow: "hidden", marginTop: -5, paddingHorizontal: 24, paddingBottom: 12 },
  slip: {
    padding: 24,
    paddingTop: 26,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: colors.line,
  },
  hour: {
    ...tight,
    marginLeft: -3,
    fontFamily: fonts.medium,
    letterSpacing: -3,
    color: colors.forest,
  },
  date: { ...tight, fontFamily: fonts.medium, fontSize: 20, lineHeight: 28, color: colors.ink },
  who: { flexDirection: "row", alignItems: "center", gap: 14, marginTop: 26 },
  strong: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 25, color: colors.ink },
  plain: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.ink },
  bring: {
    marginTop: 26,
    paddingTop: 22,
    gap: 2,
    borderTopWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.muted,
  },
  foot: { gap: 10, paddingHorizontal: 24, paddingTop: 12 },
  ask: { ...tight, fontFamily: fonts.medium, fontSize: 17, color: colors.ink },
  buttons: { flexDirection: "row", gap: 10 },
  half: { flex: 1 },
});
