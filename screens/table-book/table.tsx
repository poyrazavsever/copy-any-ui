import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Place, peopleWords, ROOM, TABLES } from "./data";
import { Back, Foot, People } from "./parts";
import { Room } from "./room";
import { colors, fonts, tight } from "./theme";

type Props = {
  place: Place;
  time: string;
  people: number;
  table: number;
  booked: boolean;
  onPeople: (people: number) => void;
  onTable: (id: number) => void;
  onBook: (booked: boolean) => void;
  onBack: () => void;
};

export function TablePage(props: Props) {
  const { place, time, people, table, booked, onPeople, onTable, onBook, onBack } = props;
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const where = TABLES.find((one) => one.id === table)?.where ?? "";
  const title = Math.min(width * 0.092, height * 0.052, 40);
  const room = height - insets.top - Math.max(insets.bottom, 14) - title * 2.4 - 46 * 2 - 126;
  const scale = Math.max(0.76, Math.min((width - 40) / ROOM.width, room / ROOM.height));

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 6 }}>
        <View style={styles.top}>
          <Back onPress={onBack} />
          <View style={styles.place}>
            <Text maxFontSizeMultiplier={1.15} style={styles.name}>
              {place.name}
            </Text>
            <Text maxFontSizeMultiplier={1.15} style={styles.time}>
              {`Tonight at ${time}`}
            </Text>
          </View>
        </View>
        <Text
          role="heading"
          aria-live="polite"
          maxFontSizeMultiplier={1.1}
          style={[styles.title, { fontSize: title, lineHeight: title * 1.18 }]}
        >
          {booked ? `Booked. Table ${table}\nis yours tonight` : `Table ${table},\n${where}`}
        </Text>
        <View pointerEvents={booked ? "none" : "auto"} style={styles.room}>
          <Room scale={scale} people={people} picked={table} onPick={onTable} />
        </View>
        {booked ? (
          <Text maxFontSizeMultiplier={1.2} style={styles.note}>
            {`${peopleWords(people)}, ${where}. We hold it until 15 minutes after ${time}.`}
          </Text>
        ) : (
          <View style={styles.people}>
            <Text maxFontSizeMultiplier={1.2} style={styles.many}>
              How many?
            </Text>
            <People people={people} onPeople={onPeople} />
          </View>
        )}
      </ScrollView>
      <Foot
        word={booked ? "Cancel the table" : `Book for ${people} at ${time}`}
        quiet={booked}
        onPress={() => onBook(!booked)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.night },
  top: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 16 },
  place: { flex: 1 },
  name: { ...tight, fontFamily: fonts.name, fontSize: 18, lineHeight: 24, color: colors.cream },
  time: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.dim },
  title: {
    ...tight,
    paddingTop: 12,
    paddingHorizontal: 20,
    fontFamily: fonts.strong,
    letterSpacing: -0.6,
    color: colors.cream,
  },
  room: { flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 12 },
  people: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  many: { ...tight, fontFamily: fonts.body, fontSize: 17, color: colors.cream },
  note: {
    ...tight,
    minHeight: 46,
    paddingHorizontal: 20,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.dim,
  },
});
