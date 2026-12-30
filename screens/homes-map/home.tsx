import { Image } from "expo-image";
import { Minus, Plus } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { dates, euros, type Home, NIGHTS } from "./data";
import { Back } from "./parts";
import { colors, EDGE, fonts, RADIUS, tight } from "./theme";

type Props = {
  home: Home;
  nights: number;
  booked: boolean;
  onNights: (nights: number) => void;
  onBooked: (booked: boolean) => void;
  onBack: () => void;
};

export function HomePage({ home, nights, booked, onNights, onBooked, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const rent = nights * home.price;
  const name = Math.min(width * 0.105, 44);
  const count = nights === 1 ? "1 night" : `${nights} nights`;

  const step = (label: string, to: number, Icon: typeof Plus) => {
    const off = to < 1 || to > NIGHTS.most;
    return (
      <Pressable
        role="button"
        aria-label={label}
        aria-disabled={off}
        disabled={off}
        onPress={() => onNights(to)}
        style={({ pressed }) => [styles.step, (off || pressed) && { opacity: 0.6 }]}
      >
        <Icon size={24} strokeWidth={2.4} color={colors.terracotta} />
      </Pressable>
    );
  };

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingBottom: 14 }}>
        <Image
          alt={`${home.name} from outside`}
          source={home.photo}
          contentPosition={{ left: "50%", top: home.ratio < 1 ? "86%" : "60%" }}
          style={{ width, height: Math.min(width * 0.82, height * 0.4) }}
        />
        <View style={styles.words}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.15}
            style={[styles.name, { fontSize: name, lineHeight: name * 1.12 }]}
          >
            {home.name}
          </Text>
          <Text style={styles.text}>{home.line}</Text>
          <Text style={[styles.text, { color: colors.muted }]}>
            Sleeps {home.sleeps}, {home.beds === 1 ? "1 bed" : `${home.beds} beds`}
          </Text>
        </View>

        <View style={styles.stay}>
          <View style={{ flex: 1 }} aria-live="polite">
            <Text maxFontSizeMultiplier={1.15} style={styles.nights}>
              {count}
            </Text>
            <Text maxFontSizeMultiplier={1.15} style={styles.dates}>
              {dates(nights)}
            </Text>
          </View>
          {step("One night fewer", nights - 1, Minus)}
          {step("One night more", nights + 1, Plus)}
        </View>

        <View style={styles.sums}>
          <Sum label={`${count} at €${home.price}`} value={rent} />
          <Sum label="Cleaning" value={home.cleaning} />
        </View>
      </ScrollView>

      <View style={[styles.back, { top: insets.top + 8 }]}>
        <Back label="Back to all homes" onPress={onBack} />
      </View>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Text
          aria-live="polite"
          aria-label={`Total ${euros(rent + home.cleaning)}`}
          maxFontSizeMultiplier={1.1}
          style={styles.total}
        >
          {euros(rent + home.cleaning)}
        </Text>
        <Pressable
          role="button"
          onPress={() => onBooked(!booked)}
          style={({ pressed }) => [
            styles.button,
            booked && styles.quiet,
            pressed && { opacity: 0.8 },
          ]}
        >
          <Text
            maxFontSizeMultiplier={1.15}
            style={[styles.buttonWord, booked && { color: colors.ink }]}
          >
            {booked ? "Booked. Undo" : "Book it"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function Sum({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.sum}>
      <Text style={styles.text}>{label}</Text>
      <Text style={styles.text}>{euros(value)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  back: { position: "absolute", left: EDGE - 4 },
  words: { gap: 6, paddingTop: 22, paddingHorizontal: EDGE + 4 },
  name: { ...tight, fontFamily: fonts.bold, letterSpacing: -1, color: colors.ink },
  text: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 25, color: colors.ink },
  stay: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 20,
    marginHorizontal: EDGE,
    paddingVertical: 20,
    paddingLeft: 22,
    paddingRight: 18,
    backgroundColor: colors.terracotta,
    borderRadius: RADIUS,
  },
  nights: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.6,
    color: colors.onTerracotta,
  },
  dates: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    color: colors.onTerracotta,
  },
  step: {
    width: 50,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.onTerracotta,
    borderRadius: 25,
  },
  sums: { gap: 6, paddingTop: 18, paddingHorizontal: EDGE + 4 },
  sum: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 14,
    paddingTop: 12,
    paddingHorizontal: EDGE + 4,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  total: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 36,
    lineHeight: 42,
    letterSpacing: -1,
    color: colors.ink,
  },
  button: {
    minHeight: 58,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 34,
    backgroundColor: colors.ink,
    borderRadius: 29,
  },
  quiet: { paddingHorizontal: 22, backgroundColor: colors.line },
  buttonWord: { ...tight, fontFamily: fonts.bold, fontSize: 19, color: colors.cream },
});
