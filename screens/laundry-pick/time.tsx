import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ADDRESS, dayName, HOURS, type Times } from "./data";
import { Back, Foot } from "./parts";
import { colors, fonts, tight } from "./theme";
import { Week } from "./week";

type Props = {
  times: Times;
  price: number;
  /** The bag is already on its way, so only the times change. */
  ordered: boolean;
  onTimes: (times: Times) => void;
  onOrder: () => void;
  onBack: () => void;
};

export function Time({ times, price, ordered, onTimes, onOrder, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const title = Math.min(width * 0.108, height * 0.06, 50);
  const room = height < 620 ? 14 : height * 0.048;

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + (height < 620 ? 0 : 4),
          paddingBottom: 8,
        }}
      >
        <View style={styles.side}>
          <Back onPress={onBack} />
          <Text
            role="heading"
            aria-live="polite"
            maxFontSizeMultiplier={1.1}
            style={[styles.title, { fontSize: title, lineHeight: title * 1.16 }]}
          >
            {`Out ${dayName(times.out)},\nback ${dayName(times.back)}`}
          </Text>
        </View>
        <View style={[styles.week, { marginVertical: room }]}>
          <Week
            out={times.out}
            back={times.back}
            onDays={(out, back) => onTimes({ ...times, out, back })}
          />
        </View>
        <Hours
          title={`We ring on ${dayName(times.out)}`}
          picked={times.outHour}
          onPick={(outHour) => onTimes({ ...times, outHour })}
        />
        <View style={{ height: room * 0.8 }} />
        <Hours
          title={`Clean on ${dayName(times.back)}`}
          picked={times.backHour}
          onPick={(backHour) => onTimes({ ...times, backHour })}
        />
      </ScrollView>
      <Foot
        price={price}
        note={ADDRESS}
        word={ordered ? "Save times" : "Order"}
        onPress={onOrder}
      />
    </View>
  );
}

type HoursProps = { title: string; picked: number; onPick: (hour: number) => void };

function Hours({ title, picked, onPick }: HoursProps) {
  return (
    <View style={styles.side}>
      <Text maxFontSizeMultiplier={1.2} style={styles.label}>
        {title}
      </Text>
      <View role="radiogroup" aria-label={title} style={styles.hours}>
        {HOURS.map((hour, index) => {
          const on = index === picked;
          return (
            <Pressable
              key={hour}
              role="radio"
              aria-checked={on}
              onPress={() => onPick(index)}
              style={[styles.hour, on && { backgroundColor: colors.denim }]}
            >
              <Text
                maxFontSizeMultiplier={1.1}
                style={[styles.hourWord, on && { color: colors.white }]}
              >
                {hour}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  side: { paddingHorizontal: 20 },
  title: { ...tight, fontFamily: fonts.strong, letterSpacing: -1, color: colors.ink },
  week: { paddingHorizontal: 14 },
  label: { ...tight, fontFamily: fonts.strong, fontSize: 18, lineHeight: 24, color: colors.ink },
  hours: { flexDirection: "row", gap: 8, marginTop: 10 },
  hour: {
    flex: 1,
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.cloud,
    borderRadius: 25,
  },
  hourWord: { ...tight, fontFamily: fonts.strong, fontSize: 16, color: colors.ink },
});
