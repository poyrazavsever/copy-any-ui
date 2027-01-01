import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Cover } from "./cover";
import { FOLLOWED, long, minutes, partOf, showOf } from "./data";
import { PlayButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  /** Part ids in the order they play; the first is the one that is on. */
  queue: string[];
  heard: Record<string, number>;
  playing: boolean;
  onPlay: () => void;
  onOpen: () => void;
  onPick: (id: string) => void;
  onShow: (id: string) => void;
};

/** The queue, told in the time it still takes. */
export function Listen({ queue, heard, playing, onPlay, onOpen, onPick, onShow }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const left = (id: string) => partOf(id).seconds - (heard[id] ?? 0);
  const [now = "", ...next] = queue;
  const part = partOf(now);
  const cover = Math.min(150, width * 0.34);

  return (
    <ScrollView
      contentContainerStyle={{ paddingTop: insets.top + 20, paddingBottom: insets.bottom + 28 }}
    >
      <View style={styles.head}>
        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
          Up next
        </Text>
        <Text style={styles.quiet}>{long(queue.reduce((sum, id) => sum + left(id), 0))}</Text>
      </View>

      <View style={styles.now}>
        <Pressable
          role="button"
          aria-label={`Open the player, ${part.title}`}
          onPress={onOpen}
          style={({ pressed }) => [styles.nowOpen, pressed && { opacity: 0.8 }]}
        >
          <View style={styles.nowTop}>
            <View>
              <Text maxFontSizeMultiplier={1.1} style={styles.big}>
                {minutes(left(now))}
              </Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.bigUnit}>
                min left
              </Text>
            </View>
            <Cover show={showOf(part.show)} size={cover} radius={14} />
          </View>
        </Pressable>
        <View style={styles.nowFoot}>
          <View style={styles.words}>
            <Text style={styles.nowTitle}>{part.title}</Text>
            <Text style={styles.nowShow}>{showOf(part.show).name}</Text>
          </View>
          <PlayButton playing={playing} size={60} onPress={onPlay} />
        </View>
      </View>

      <View style={styles.list}>
        {next.map((id) => (
          <Pressable
            key={id}
            role="button"
            aria-label={`Play ${partOf(id).title}, ${minutes(left(id))} minutes left`}
            onPress={() => onPick(id)}
            style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
          >
            <View style={styles.time}>
              <Text maxFontSizeMultiplier={1.1} style={styles.number}>
                {minutes(left(id))}
              </Text>
              <Text maxFontSizeMultiplier={1.1} style={styles.unit}>
                min
              </Text>
            </View>
            <View style={styles.words}>
              <Text style={styles.name}>{partOf(id).title}</Text>
              <Text style={styles.quiet}>{showOf(partOf(id).show).name}</Text>
            </View>
          </Pressable>
        ))}
      </View>

      <Text role="heading" style={styles.section}>
        Your shows
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.shows}
      >
        {FOLLOWED.map((id) => (
          <Pressable
            key={id}
            role="button"
            aria-label={showOf(id).name}
            onPress={() => onShow(id)}
            style={({ pressed }) => pressed && { opacity: 0.7 }}
          >
            <Cover show={showOf(id)} size={112} radius={14} />
          </Pressable>
        ))}
      </ScrollView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  head: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  title: { ...tight, fontFamily: fonts.heavy, fontSize: 36, lineHeight: 44, color: colors.paper },
  quiet: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.mist },
  now: {
    marginTop: 18,
    marginHorizontal: 12,
    padding: 16,
    gap: 18,
    borderRadius: 24,
    backgroundColor: colors.paper,
  },
  nowOpen: { borderRadius: 14 },
  nowTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  big: { ...tight, fontFamily: fonts.heavy, fontSize: 88, lineHeight: 92, color: colors.ink },
  bigUnit: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, color: colors.ink },
  nowFoot: { flexDirection: "row", alignItems: "center", gap: 14 },
  words: { flex: 1, gap: 3 },
  nowTitle: { ...tight, fontFamily: fonts.bold, fontSize: 21, lineHeight: 27, color: colors.ink },
  nowShow: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: colors.inkSoft,
  },
  list: { marginTop: 10, paddingHorizontal: 20 },
  row: { flexDirection: "row", alignItems: "center", gap: 16, minHeight: 84, paddingVertical: 12 },
  time: { width: 64 },
  number: { ...tight, fontFamily: fonts.heavy, fontSize: 34, lineHeight: 38, color: colors.paper },
  unit: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 18, color: colors.mist },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, color: colors.paper },
  section: {
    ...tight,
    marginTop: 22,
    marginBottom: 12,
    paddingHorizontal: 20,
    fontFamily: fonts.bold,
    fontSize: 20,
    lineHeight: 26,
    color: colors.paper,
  },
  shows: { gap: 12, paddingHorizontal: 20 },
});
