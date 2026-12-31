import { Check } from "lucide-react-native";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DAYS, doseId, lastsUntil, type Medicine, TODAY } from "./data";
import { Back, Bottle, Foot, Main, Pill } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { medicine: Medicine; taken: string[]; onRefill: () => void; onBack: () => void };

const UNIT = { tablet: "tablets left", capsule: "capsules left", drops: "uses left" };

export function MedicinePage({ medicine, taken, onRefill, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.3, height * 0.15, 124);

  return (
    <View style={styles.page}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 4 }]}
      >
        <Back onPress={onBack} />
        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.name}>
          {medicine.name}
        </Text>
        <Text style={styles.amount}>{medicine.amount}</Text>

        {medicine.shape === "drops" ? (
          <View style={styles.bottle}>
            <Bottle
              level={medicine.left / medicine.pack}
              color={medicine.color}
              height={Math.min(height * 0.26, 220)}
            />
          </View>
        ) : (
          <Blister medicine={medicine} />
        )}

        <View style={styles.count}>
          <Text
            maxFontSizeMultiplier={1.05}
            style={[styles.number, { fontSize: size, lineHeight: size * 1.05 }]}
          >
            {medicine.left}
          </Text>
          <View style={styles.until}>
            <Text style={styles.unit}>{UNIT[medicine.shape]}</Text>
            <Text style={styles.last}>Refill by {lastsUntil(medicine, taken)}</Text>
          </View>
        </View>

        {medicine.week.length > 0 && <Week medicine={medicine} taken={taken} />}
      </ScrollView>
      <Foot bottom={insets.bottom}>
        <Main quiet label="Start a new pack" onPress={onRefill} />
      </Foot>
    </View>
  );
}

/** The pack itself, seven across: what is gone leaves an empty hollow. */
function Blister({ medicine }: { medicine: Medicine }) {
  const gone = medicine.pack - medicine.left;
  const cells = Array.from({ length: medicine.pack }, (_, index) => index);
  return (
    <View aria-hidden style={styles.blister}>
      {cells.map((cell) => (
        <View key={cell} style={styles.cell}>
          {cell < gone ? (
            <View style={styles.hollow} />
          ) : (
            <Pill shape={medicine.shape} color={medicine.color} size={36} />
          )}
        </View>
      ))}
    </View>
  );
}

function Week({ medicine, taken }: { medicine: Medicine; taken: string[] }) {
  const today = medicine.times.every((time) => taken.includes(doseId(medicine, time)));
  const days = [...medicine.week, today].map((done, index) => ({
    done,
    name: DAYS[(TODAY.weekday + index + 1) % 7] ?? "",
  }));
  return (
    <View>
      <Text role="heading" style={styles.heading}>
        Last seven days
      </Text>
      <View style={styles.week}>
        {days.map(({ name, done }, index) => {
          const word = done ? "taken" : index === 6 ? "not yet" : "missed";
          return (
            <View key={name} role="img" aria-label={`${name}, ${word}`} style={styles.day}>
              <View style={[styles.mark, done && styles.markDone]}>
                {done && <Check size={20} strokeWidth={3.6} color={colors.white} />}
              </View>
              <Text maxFontSizeMultiplier={1.2} style={styles.dayWord}>
                {name.slice(0, 3)}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 16 },
  name: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 40,
    lineHeight: 48,
    letterSpacing: -0.8,
    color: colors.navy,
  },
  amount: { ...tight, fontFamily: fonts.body, fontSize: 19, lineHeight: 26, color: colors.muted },
  blister: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 20,
    paddingVertical: 12,
    paddingHorizontal: 8,
    backgroundColor: colors.white,
    borderRadius: 22,
  },
  cell: { width: `${100 / 7}%`, height: 46, alignItems: "center", justifyContent: "center" },
  hollow: {
    width: 30,
    height: 30,
    borderWidth: 2,
    borderColor: colors.skyDeep,
    borderRadius: 15,
  },
  bottle: { alignItems: "center", marginTop: 20 },
  count: { flexDirection: "row", alignItems: "center", gap: 16, marginTop: 14 },
  number: { ...tight, fontFamily: fonts.bold, letterSpacing: -4, color: colors.navy },
  until: { flex: 1 },
  unit: { ...tight, fontFamily: fonts.bold, fontSize: 21, lineHeight: 28, color: colors.navy },
  last: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 24, color: colors.navy },
  heading: { ...tight, marginTop: 18, fontFamily: fonts.bold, fontSize: 21, color: colors.navy },
  week: { flexDirection: "row", marginTop: 12 },
  day: { flex: 1, alignItems: "center", gap: 6 },
  mark: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: colors.muted,
    borderRadius: 18,
  },
  markDone: { backgroundColor: colors.navy, borderColor: colors.navy },
  dayWord: { ...tight, fontFamily: fonts.body, fontSize: 15, color: colors.navy },
});
