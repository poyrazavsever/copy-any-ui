import { Image } from "expo-image";
import { X } from "lucide-react-native";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  type Booking,
  DAYS,
  endOf,
  MONTH,
  minutesOf,
  PEOPLE,
  priceOf,
  SALON,
  servicesOf,
} from "./data";
import { BigButton, RoundButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  booking: Booking;
  /** Whether it is in the calendar of the phone. */
  saved: boolean;
  onSave: () => void;
  onMove: () => void;
  onCancel: () => void;
  onClose: () => void;
};

export function Booked({ booking, saved, onSave, onMove, onCancel, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { services, hour = "" } = booking;
  const day = DAYS[booking.day];
  const person = PEOPLE.find((one) => one.id === booking.person);
  if (!person || !day) return null;
  const size = Math.min(width * 0.145, 62);
  const face = Math.max(150, Math.min(height * 0.24, width * 0.56));

  return (
    <View style={[styles.page, { paddingTop: insets.top + 8 }]}>
      <View style={styles.close}>
        <RoundButton icon={X} label="Close" onPress={onClose} />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <View style={[styles.top, { height: face }]}>
            <Text maxFontSizeMultiplier={1.2} style={styles.salon}>
              {SALON.name}
            </Text>
            <Image
              source={person.picture}
              alt={person.name}
              style={{ width: face * 0.94 * person.shape, height: face * 0.94 }}
            />
          </View>
          <View style={styles.words}>
            <Text
              role="heading"
              maxFontSizeMultiplier={1.1}
              style={[styles.day, { fontSize: size, lineHeight: size * 1.02 }]}
            >
              {`${day.name}\n${day.date} ${MONTH}`}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.hour}>
              {hour} to {endOf(hour, minutesOf(services))}, with {person.name}
            </Text>
            <View style={styles.bill}>
              {servicesOf(services).map((one) => (
                <View key={one.id} style={styles.row}>
                  <Text maxFontSizeMultiplier={1.2} style={styles.service}>
                    {one.name}
                  </Text>
                  <Text maxFontSizeMultiplier={1.2} style={styles.service}>
                    €{one.price}
                  </Text>
                </View>
              ))}
              <View style={styles.row}>
                <Text maxFontSizeMultiplier={1.2} style={styles.total}>
                  To pay in the salon
                </Text>
                <Text maxFontSizeMultiplier={1.2} style={styles.total}>
                  {priceOf(services)}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        <BigButton
          word={saved ? "Take out of my calendar" : "Add to calendar"}
          look={saved ? "line" : "full"}
          onPress={onSave}
        />
        <View style={styles.two}>
          <BigButton word="Move it" look="bare" onPress={onMove} />
          <BigButton word="Cancel it" look="bare" onPress={onCancel} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.pink },
  close: { alignItems: "flex-end", paddingHorizontal: 16 },
  content: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 16, paddingVertical: 12 },
  card: { overflow: "hidden", backgroundColor: colors.chalk },
  top: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "flex-end",
    overflow: "hidden",
    backgroundColor: colors.oxblood,
  },
  salon: {
    ...tight,
    position: "absolute",
    top: 16,
    left: 20,
    fontFamily: fonts.display,
    fontSize: 24,
    color: colors.pink,
  },
  words: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 14 },
  day: { ...tight, fontFamily: fonts.display, letterSpacing: -1, color: colors.oxblood },
  hour: {
    ...tight,
    marginTop: 8,
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 25,
    color: colors.ink,
  },
  bill: { marginTop: 16, paddingTop: 10, borderTopWidth: 1, borderColor: colors.line },
  row: {
    minHeight: 34,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  service: { ...tight, fontFamily: fonts.body, fontSize: 17, color: colors.ink },
  total: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.oxblood },
  foot: { gap: 2, paddingTop: 4, paddingHorizontal: 16 },
  two: { flexDirection: "row" },
});
