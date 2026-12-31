import { ChevronRight } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DAYS, doseId, type Medicine, TIMES, TODAY } from "./data";
import { Dose } from "./dose";
import { DayMark, Foot, Main, Pill } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  medicines: Medicine[];
  taken: string[];
  onTick: (id: string, dose: string) => void;
  onAdd: () => void;
  onOpen: (id: string) => void;
};

export function Today({ medicines, taken, onTick, onAdd, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.145, height * 0.072, 58);
  const now = medicines.filter((one) => one.days.includes(TODAY.weekday));
  const times = TIMES.map((time) => ({
    ...time,
    doses: now.filter((one) => one.times.includes(time.id)),
  })).filter((time) => time.doses.length > 0);
  const all = times.reduce((sum, time) => sum + time.doses.length, 0);
  const left = all - taken.length;

  return (
    <View style={styles.page}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + (height < 640 ? 4 : 10) },
        ]}
      >
        <Text
          role="heading"
          maxFontSizeMultiplier={1.15}
          style={[styles.day, { fontSize: size, lineHeight: size * 1.15 }]}
        >
          {DAYS[TODAY.weekday]}
        </Text>
        <Text aria-live="polite" style={styles.left}>
          {left === 0 ? "All taken for today" : `${left} of ${all} still to take`}
        </Text>

        <View style={styles.times}>
          {times.map((time, index) => (
            <View key={time.id} style={styles.time}>
              <View style={styles.rail}>
                <DayMark time={time.id} size={28} color={colors.navy} />
                {index < times.length - 1 && <View style={styles.line} />}
              </View>
              <View style={styles.doses}>
                <View style={styles.when}>
                  <Text maxFontSizeMultiplier={1.3} style={styles.name}>
                    {time.name}
                  </Text>
                  <Text maxFontSizeMultiplier={1.3} style={styles.clock}>
                    {time.clock}
                  </Text>
                </View>
                {time.doses.map((medicine) => {
                  const dose = doseId(medicine, time.id);
                  return (
                    <Dose
                      key={dose}
                      medicine={medicine}
                      taken={taken.includes(dose)}
                      onPress={() => onTick(medicine.id, dose)}
                    />
                  );
                })}
              </View>
            </View>
          ))}
        </View>

        <Text role="heading" style={styles.heading}>
          Your packs
        </Text>
        {medicines.map((medicine) => (
          <Pressable
            key={medicine.id}
            role="button"
            aria-label={`${medicine.name}, ${medicine.left} left. Open`}
            onPress={() => onOpen(medicine.id)}
            style={({ pressed }) => [styles.pack, pressed && { opacity: 0.6 }]}
          >
            <Pill shape={medicine.shape} color={medicine.color} size={32} />
            <Text style={styles.packName}>{medicine.name}</Text>
            <Text style={styles.packLeft}>{medicine.left} left</Text>
            <ChevronRight size={24} strokeWidth={2.6} color={colors.navy} />
          </Pressable>
        ))}
      </ScrollView>
      <Foot bottom={insets.bottom}>
        <Main label="Add a medicine" onPress={onAdd} />
      </Foot>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 16 },
  day: { ...tight, fontFamily: fonts.bold, letterSpacing: -1.4, color: colors.navy },
  left: { ...tight, fontFamily: fonts.body, fontSize: 19, lineHeight: 26, color: colors.muted },
  times: { marginTop: 18 },
  time: { flexDirection: "row", gap: 12 },
  rail: { width: 28, alignItems: "center", gap: 8 },
  line: { flex: 1, width: 3, marginBottom: 8, backgroundColor: colors.skyDeep, borderRadius: 2 },
  doses: { flex: 1, gap: 8, paddingBottom: 18 },
  when: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 19, lineHeight: 28, color: colors.navy },
  clock: { ...tight, fontFamily: fonts.body, fontSize: 19, lineHeight: 28, color: colors.navy },
  heading: {
    ...tight,
    marginTop: 8,
    marginBottom: 4,
    fontFamily: fonts.bold,
    fontSize: 24,
    color: colors.navy,
  },
  pack: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 64 },
  packName: { ...tight, flex: 1, fontFamily: fonts.bold, fontSize: 20, color: colors.navy },
  packLeft: { ...tight, fontFamily: fonts.body, fontSize: 18, color: colors.navy },
});
