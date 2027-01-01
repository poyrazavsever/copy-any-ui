import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { daysLeft, SHELVES, soonest, type Thing } from "./data";
import { Item } from "./item";
import { Button } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { things: Thing[]; onOpen: (id: string) => void; onCook: () => void };

/** The less time a thing has, the larger it stands on its shelf. */
const sizeFor = (days: number) => (days < 2 ? 138 : days < 4 ? 104 : days < 8 ? 78 : 70);

export function Kitchen({ things, onOpen, onCook }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const first = soonest(things)[0];
  const scale = Math.min(width / 390, Math.max(0.78, height / 850), 1.1);
  const title = Math.min(width * 0.098, 42);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 12 }}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.15}
          style={[styles.title, { fontSize: title, lineHeight: title * 1.1 }]}
        >
          {first ? "Eat the\n" : "Nothing left\nin the kitchen"}
          {first && <Text style={{ color: colors.red }}>{first.name.toLowerCase()}</Text>}
          {first && " first"}
        </Text>

        <View style={styles.shelves}>
          {SHELVES.map((shelf) => {
            const here = soonest(things.filter((one) => one.shelf === shelf.id));
            return (
              <View key={shelf.id}>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.row}
                >
                  {here.map((thing) => {
                    const size = sizeFor(thing.days) * scale;
                    return (
                      <Pressable
                        key={thing.id}
                        role="button"
                        aria-label={`${thing.name}, ${daysLeft(thing.days)} left, ${shelf.name}`}
                        onPress={() => onOpen(thing.id)}
                        style={({ pressed }) => [styles.thing, pressed && { opacity: 0.6 }]}
                      >
                        <Item thing={thing} size={size} />
                        {/* The shelf runs through under every thing. */}
                        <View style={styles.gap} />
                        <Text maxFontSizeMultiplier={1.2} style={styles.name}>
                          {thing.name}
                        </Text>
                        <Text
                          maxFontSizeMultiplier={1.2}
                          style={[styles.days, thing.days < 3 && styles.soon]}
                        >
                          {daysLeft(thing.days)}
                        </Text>
                      </Pressable>
                    );
                  })}
                  {here.length === 0 && (
                    <View style={styles.empty}>
                      <Text maxFontSizeMultiplier={1.2} style={styles.days}>
                        Empty
                      </Text>
                    </View>
                  )}
                </ScrollView>
                <View pointerEvents="none" style={styles.board}>
                  <Text maxFontSizeMultiplier={1.1} style={styles.shelf}>
                    {shelf.name}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Button word="What can I cook?" onPress={onCook} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cold },
  title: {
    ...tight,
    paddingHorizontal: 20,
    fontFamily: fonts.strong,
    letterSpacing: -1,
    color: colors.ink,
  },
  shelves: { flex: 1, justifyContent: "space-evenly", gap: 8, paddingTop: 8, paddingBottom: 4 },
  row: { flexGrow: 1, alignItems: "flex-end", gap: 18, paddingHorizontal: 20 },
  thing: { minWidth: 72, alignItems: "flex-start" },
  gap: { height: 38 },
  // The front of the shelf carries its name. What stands on it is written below.
  board: {
    position: "absolute",
    right: 0,
    bottom: 49,
    left: 0,
    height: 28,
    justifyContent: "center",
    paddingHorizontal: 20,
    backgroundColor: colors.glass,
  },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 16, lineHeight: 21, color: colors.ink },
  days: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
  soon: { fontFamily: fonts.strong, color: colors.red },
  shelf: { ...tight, fontFamily: fonts.strong, fontSize: 14, color: colors.ink },
  empty: { height: 130, justifyContent: "flex-end" },
  foot: { flexDirection: "row", paddingTop: 10, paddingHorizontal: 20 },
});
