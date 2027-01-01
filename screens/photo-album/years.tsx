import { Image } from "expo-image";
import { Share } from "lucide-react-native";
import { useRef, useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  scrollTo,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useReducedMotion,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MONTHS, type Month, PHOTOS, pageOf } from "./data";
import { IconButton } from "./parts";
import { RAIL, Rail } from "./rail";
import { colors, fonts, tight } from "./theme";

type Props = { onOpen: (spread: number) => void; onShare: () => void };

const GAP = 3;

/** Every photo by month, whole and close together, with the months to slide along at the edge. */
export function Years({ onOpen, onShare }: Props) {
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  const { width } = useWindowDimensions();
  const [tall, setTall] = useState(0);
  const list = useAnimatedRef<Animated.ScrollView>();
  const y = useSharedValue(0);
  const stops = useSharedValue<number[]>([]);
  const size = useRef({ tops: [] as number[], view: 0, content: 0 });

  /** The last month cannot reach the top, so all stops move closer until it is the end. */
  const measure = () => {
    const { tops, view, content } = size.current;
    const last = tops[MONTHS.length - 1];
    if (!last || !view || !content) return;
    const end = Math.max(1, content - view);
    stops.set(tops.map((top) => top * Math.min(1, end / last)));
  };
  const onScroll = useAnimatedScrollHandler((event) => y.set(event.contentOffset.y));

  return (
    <View style={[styles.page, { paddingTop: insets.top + 6 }]}>
      <View style={styles.head}>
        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
          Family album
        </Text>
        <IconButton icon={Share} label="Share photos" onPress={onShare} />
      </View>

      <View style={styles.row} onLayout={(event) => setTall(event.nativeEvent.layout.height)}>
        <Animated.ScrollView
          ref={list}
          onScroll={onScroll}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          onLayout={(event) => {
            size.current.view = event.nativeEvent.layout.height;
            measure();
          }}
          onContentSizeChange={(_, content) => {
            size.current.content = content;
            measure();
          }}
          contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
        >
          {MONTHS.map((month, i) => (
            <View
              key={month.name + month.year}
              onLayout={(event) => {
                size.current.tops[i] = event.nativeEvent.layout.y;
                measure();
              }}
            >
              <MonthBlock month={month} width={width - RAIL} onOpen={onOpen} />
            </View>
          ))}
        </Animated.ScrollView>
        {tall > 0 && (
          <View style={styles.rail}>
            <Rail
              height={tall - insets.bottom - 36}
              y={y}
              stops={stops}
              onMove={(to, glide) => {
                "worklet";
                scrollTo(list, 0, to, glide && !still);
              }}
            />
          </View>
        )}
      </View>
    </View>
  );
}

type BlockProps = { month: Month; width: number; onOpen: (spread: number) => void };

function MonthBlock({ month, width, onOpen }: BlockProps) {
  return (
    <View style={styles.month}>
      <View style={styles.name}>
        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.monthName}>
          {month.name}
        </Text>
        <Text style={styles.year}>{month.year}</Text>
      </View>
      {month.rows.map((row) => {
        const wide = row.reduce((sum, id) => sum + PHOTOS[id].ratio, 0);
        const high = (width - GAP * (row.length - 1)) / wide;
        return (
          <View key={row.join()} style={styles.photos}>
            {row.map((id) => (
              <Pressable
                key={id}
                role="button"
                aria-label={PHOTOS[id].what}
                onPress={() => onOpen(pageOf(id))}
                style={({ pressed }) => pressed && { opacity: 0.8 }}
              >
                <Image
                  source={PHOTOS[id].source}
                  alt=""
                  contentFit="cover"
                  style={[styles.photo, { width: high * PHOTOS[id].ratio, height: high }]}
                />
              </Pressable>
            ))}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 16,
    paddingRight: 5,
    paddingBottom: 8,
  },
  title: { ...tight, fontFamily: fonts.bold, fontSize: 20, lineHeight: 26, color: colors.ink },
  row: { flex: 1, flexDirection: "row" },
  rail: { width: RAIL, paddingTop: 14 },
  month: { paddingBottom: 26 },
  name: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  monthName: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 38,
    lineHeight: 46,
    letterSpacing: -1,
    color: colors.ink,
  },
  year: { ...tight, fontFamily: fonts.body, fontSize: 18, color: colors.muted },
  photos: { flexDirection: "row", gap: GAP, marginBottom: GAP },
  photo: { backgroundColor: colors.soft },
});
