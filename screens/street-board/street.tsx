import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { count, HOME, HOUSES, kindOf, type Note, STREET } from "./data";
import { House } from "./house";
import { Foot } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { notes: Note[]; onOpen: (id: number) => void; onWrite: () => void };

export function Street({ notes, onOpen, onWrite }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const fresh = notes.filter((note) => !note.seen).length;
  const title = Math.min(width * 0.105, 46);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingBottom: 8 }}>
        <View
          style={{
            paddingTop: insets.top + Math.min(18, height * 0.018),
            backgroundColor: colors.sky,
          }}
        >
          <Text
            role="heading"
            maxFontSizeMultiplier={1.1}
            style={[styles.title, { fontSize: title, lineHeight: title * 1.15 }]}
          >
            {STREET}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.fresh}>
            {fresh > 0 ? count(fresh, "new note") : "Nothing new"}
          </Text>
          <View style={[styles.row, { paddingTop: height < 620 ? 4 : 22 }]}>
            {HOUSES.map((house, index) => {
              // The newest note of a house hangs in front.
              const note = notes.find((one) => one.house === house.number);
              return (
                <Pressable
                  key={house.number}
                  role="button"
                  aria-label={
                    note
                      ? `Number ${house.number}, ${note.title}`
                      : `Number ${house.number}, write a note`
                  }
                  onPress={() => (note ? onOpen(note.id) : onWrite())}
                  style={({ pressed }) => pressed && { opacity: 0.8 }}
                >
                  <House
                    look={house}
                    width={width / HOUSES.length}
                    lit={!!note && !note.seen}
                    wait={250 + index * 130}
                  />
                  <View style={styles.grass}>
                    <Text maxFontSizeMultiplier={1.1} style={styles.number}>
                      {house.number === HOME ? "You" : house.number}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
        {notes.map((note) => {
          const { icon: Icon, color, name } = kindOf(note.kind);
          return (
            <Pressable
              key={note.id}
              role="button"
              onPress={() => onOpen(note.id)}
              style={({ pressed }) => [styles.note, pressed && { backgroundColor: colors.sky }]}
            >
              <Icon size={26} strokeWidth={2.2} color={color} />
              <View style={styles.words}>
                <Text
                  maxFontSizeMultiplier={1.3}
                  numberOfLines={2}
                  style={[styles.name, !note.seen && { fontFamily: fonts.strong }]}
                >
                  {note.title}
                </Text>
                <Text maxFontSizeMultiplier={1.2} style={styles.small}>
                  {`${name}, ${note.when.charAt(0).toLowerCase()}${note.when.slice(1)}`}
                </Text>
              </View>
              {!note.seen && <View role="img" aria-label="New" style={styles.lamp} />}
            </Pressable>
          );
        })}
      </ScrollView>
      <Foot word="Write a note" onPress={onWrite} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  title: {
    ...tight,
    paddingHorizontal: 20,
    fontFamily: fonts.strong,
    letterSpacing: -0.8,
    color: colors.ink,
  },
  fresh: {
    ...tight,
    paddingHorizontal: 20,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: colors.muted,
  },
  row: { flexDirection: "row", alignItems: "flex-end" },
  grass: {
    minHeight: 34,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.grass,
  },
  number: { ...tight, fontFamily: fonts.strong, fontSize: 16, color: colors.paper },
  note: {
    minHeight: 74,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  words: { flex: 1 },
  name: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 24, color: colors.ink },
  small: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.muted },
  lamp: { width: 12, height: 16, backgroundColor: colors.light },
});
