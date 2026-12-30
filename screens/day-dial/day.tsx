import { Plus } from "lucide-react-native";
import { useEffect, useRef } from "react";
import {
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BlockRow, HOUR } from "./block-row";
import { type Block, length, WEEK } from "./data";
import { PillButton } from "./parts";
import { colors, fonts, tight } from "./theme";

const HOURS = Array.from({ length: 24 }, (_, i) => i);

type Props = {
  day: number;
  blocks: Block[];
  /** The block that was just saved. It grows into its place. */
  landed?: string;
  onDay: (day: number) => void;
  onOpen: (block?: Block) => void;
};

export function Day({ day, blocks, landed, onDay, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const list = useRef<ScrollViewInstance>(null);
  const short = height < 640;
  const name = WEEK.find((other) => other.date === day)?.name;
  const planned = blocks.reduce((sum, block) => sum + block.to - block.from, 0);
  const show = blocks.find((block) => block.id === landed) ?? blocks[0];
  const top = Math.max(0, ((show?.from ?? 480) / 60) * HOUR - (landed ? 120 : 18));

  // biome-ignore lint/correctness/useExhaustiveDependencies: only another day scrolls the list
  useEffect(() => {
    list.current?.scrollTo({ y: top, animated: false });
  }, [day]);

  return (
    <View style={[styles.page, { paddingTop: insets.top + (short ? 8 : 16) }]}>
      <View style={styles.head}>
        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
          {name}
        </Text>
        <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.planned}>
          {planned ? `${length(planned)} planned` : "Nothing planned"}
        </Text>
      </View>
      <View role="tablist" style={styles.week}>
        {WEEK.map((other) => {
          const on = other.date === day;
          return (
            <Pressable
              key={other.date}
              role="tab"
              aria-selected={on}
              aria-label={`${other.name} ${other.date} May`}
              onPress={() => onDay(other.date)}
              style={[styles.date, on && styles.dateOn]}
            >
              <Text maxFontSizeMultiplier={1.2} style={styles.letter}>
                {other.name.slice(0, 2)}
              </Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.number}>
                {other.date}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView
        ref={list}
        style={styles.list}
        contentOffset={{ x: 0, y: top }}
        // contentOffset only counts on the first frame, and not everywhere.
        onLayout={() => list.current?.scrollTo({ y: top, animated: false })}
        contentContainerStyle={{ height: HOUR * 24 + 40 }}
      >
        {HOURS.map((hour) => (
          <View key={hour} aria-hidden style={[styles.hour, { top: hour * HOUR + 12 }]}>
            <Text maxFontSizeMultiplier={1.1} style={styles.hourWord}>
              {hour}:00
            </Text>
            <View style={styles.line} />
          </View>
        ))}
        {blocks.map((block) => (
          <BlockRow
            key={block.id}
            block={block}
            fresh={block.id === landed}
            onPress={() => onOpen(block)}
          />
        ))}
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <PillButton label="Add a block" onPress={() => onOpen()}>
          <Plus size={22} strokeWidth={2.4} color={colors.white} />
        </PillButton>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.pink },
  head: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  title: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 38,
    lineHeight: 46,
    letterSpacing: -1,
    color: colors.aubergine,
  },
  planned: { ...tight, fontFamily: fonts.medium, fontSize: 16, color: colors.aubergine },
  week: { flexDirection: "row", paddingHorizontal: 6, paddingTop: 10, paddingBottom: 12 },
  date: { flex: 1, minHeight: 60, alignItems: "center", justifyContent: "center", gap: 2 },
  dateOn: { backgroundColor: colors.white, borderRadius: 22 },
  letter: { ...tight, fontFamily: fonts.body, fontSize: 14, color: colors.aubergine },
  number: { ...tight, fontFamily: fonts.bold, fontSize: 19, color: colors.aubergine },
  list: { flex: 1, borderTopWidth: 1, borderTopColor: colors.pinkLine },
  hour: { position: "absolute", left: 20, right: 0, flexDirection: "row", alignItems: "center" },
  hourWord: {
    ...tight,
    width: 52,
    fontFamily: fonts.medium,
    fontSize: 15,
    lineHeight: 20,
    fontVariant: ["tabular-nums"],
    color: colors.aubergine,
  },
  line: { flex: 1, height: 1, backgroundColor: colors.pinkLine },
  foot: { paddingHorizontal: 16, paddingTop: 12, backgroundColor: colors.pink },
});
