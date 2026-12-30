import { Image } from "expo-image";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { dollars, find, type Saved } from "./data";
import { MainButton, Stepper, Tabs } from "./parts";
import { colors, fonts, rooms, tight } from "./theme";

type Props = {
  saved: Saved[];
  ordered: boolean;
  onCount: (id: string, count: number) => void;
  onOpen: (id: string) => void;
  onOrder: () => void;
  onShop: () => void;
};

/** Everything you kept, each on the colour of its room, and one button for all of it. */
export function SavedPage({ saved, ordered, onCount, onOpen, onOrder, onShop }: Props) {
  const insets = useSafeAreaInsets();
  const total = saved.reduce((sum, item) => sum + find(item.id).price * item.count, 0);
  const seats = saved.reduce((sum, item) => sum + item.count, 0);
  const empty = saved.length === 0;
  const shown = find(ordered ? "tub" : "spoon");

  return (
    <View style={[styles.page, { paddingTop: insets.top + 10 }]}>
      <ScrollView contentContainerStyle={styles.scroll} style={{ flex: 1 }}>
        <Text role="heading" aria-live="polite" maxFontSizeMultiplier={1.15} style={styles.title}>
          {empty ? (ordered ? "On their way" : "No seats yet") : "Saved seats"}
        </Text>
        {empty && (
          <Text style={styles.note}>
            {ordered
              ? "Two of us will carry them up. We call the day before."
              : "Save a chair or a stool and it will wait for you here."}
          </Text>
        )}
        {empty && (
          <View style={[styles.waiting, { backgroundColor: rooms[shown.room].tile }]}>
            <Image source={shown.picture} alt="" contentFit="contain" style={styles.picture} />
          </View>
        )}
        {saved.map(({ id, count }) => {
          const seat = find(id);
          return (
            <View key={id} style={[styles.item, { backgroundColor: rooms[seat.room].tile }]}>
              <View style={styles.words}>
                <Text maxFontSizeMultiplier={1.2} style={styles.name}>
                  {seat.name}
                </Text>
                <Text maxFontSizeMultiplier={1.2} style={styles.price}>
                  {dollars(seat.price * count)}
                </Text>
                <View style={styles.stepper}>
                  <Stepper
                    name={seat.name}
                    count={count}
                    least={0}
                    onCount={(next) => onCount(id, next)}
                  />
                </View>
              </View>
              <Pressable
                role="button"
                aria-label={`See ${seat.name} in a room`}
                onPress={() => onOpen(id)}
                style={({ pressed }) => [styles.pictureBox, pressed && { opacity: 0.7 }]}
              >
                <Image source={seat.picture} alt="" contentFit="contain" style={styles.picture} />
              </Pressable>
            </View>
          );
        })}
      </ScrollView>
      <View style={styles.foot}>
        <MainButton
          label={
            empty
              ? "Look around the shop"
              : `Order ${seats} ${seats === 1 ? "seat" : "seats"}, ${dollars(total)}`
          }
          onPress={empty ? onShop : onOrder}
        />
      </View>
      <Tabs at="saved" saved={seats} onGo={(page) => page === "shop" && onShop()} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  scroll: { flexGrow: 1, gap: 10, paddingHorizontal: 16, paddingBottom: 10 },
  title: {
    ...tight,
    marginHorizontal: 2,
    marginBottom: 8,
    fontFamily: fonts.bold,
    fontSize: 42,
    lineHeight: 48,
    letterSpacing: -1.3,
    color: colors.ink,
  },
  note: {
    ...tight,
    marginHorizontal: 2,
    maxWidth: 320,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 26,
    color: colors.muted,
  },
  item: { flexDirection: "row", minHeight: 164, borderRadius: 28, paddingLeft: 20 },
  waiting: { flex: 1, minHeight: 180, marginTop: 8, borderRadius: 28, padding: 30 },
  words: { flex: 1, justifyContent: "center", paddingTop: 10 },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 24, lineHeight: 30, color: colors.ink },
  price: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 24, color: colors.ink },
  stepper: { marginLeft: -13, marginTop: 6 },
  pictureBox: { width: "50%", paddingVertical: 12, paddingRight: 14 },
  picture: { flex: 1 },
  foot: { paddingHorizontal: 16, paddingBottom: 10, paddingTop: 4 },
});
