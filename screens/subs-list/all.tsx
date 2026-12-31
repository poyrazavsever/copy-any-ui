import { CalendarDays } from "lucide-react-native";
import { type ComponentRef, type RefObject, useRef } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { euros, type Sub, sumOf } from "./data";
import { Mark } from "./mark";
import { IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Box = ComponentRef<typeof View>;

const LOWEST = 56;

/** Where a band stood when it was tapped, counted from the top of the page. */
export type Place = { top: number; height: number };

type Props = {
  subs: Sub[];
  onOpen: (id: string, from?: Place) => void;
  onMonth: () => void;
};

/** Every subscription is a band, and what costs more is taller. */
export function All({ subs, onOpen, onMonth }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const active = subs.filter((sub) => !sub.cancelled);
  const gone = subs.filter((sub) => sub.cancelled);
  const total = sumOf(active);
  const size = Math.min(width * 0.2, height * 0.11, 88);
  const head = insets.top + size * 1.1 + 76;
  // The free height of the page is shared out by price.
  const free = height - head - LOWEST * subs.length - insets.bottom;
  const perCent = Math.max(free / Math.max(total, 1), 0.016);
  const page = useRef<Box>(null);

  return (
    <View ref={page} style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={[styles.head, { minHeight: head, paddingTop: insets.top + 12 }]}>
          <View style={styles.titles}>
            <Text
              role="heading"
              maxFontSizeMultiplier={1.05}
              style={[styles.total, { fontSize: size, lineHeight: size * 1.1 }]}
            >
              {euros(total)}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.under}>
              a month for {active.length} subscriptions
            </Text>
          </View>
          <IconButton icon={CalendarDays} label="See the month" onPress={onMonth} />
        </View>
        {active.map((sub, i) => (
          <Band
            key={sub.id}
            sub={sub}
            page={page}
            height={LOWEST + sub.price * perCent}
            // The last band runs on behind the home indicator.
            below={i === subs.length - 1 ? insets.bottom : 0}
            onOpen={onOpen}
          />
        ))}
        {gone.map((sub) => (
          <Pressable
            key={sub.id}
            role="button"
            aria-label={`${sub.name}, cancelled`}
            onPress={() => onOpen(sub.id)}
            style={({ pressed }) => [styles.gone, pressed && { opacity: 0.6 }]}
          >
            <Text maxFontSizeMultiplier={1.2} style={styles.goneName}>
              {sub.name}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.goneWord}>
              Cancelled
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

type BandProps = Pick<Props, "onOpen"> & {
  sub: Sub;
  page: RefObject<Box | null>;
  height: number;
  below: number;
};

function Band({ sub, page, height, below, onOpen }: BandProps) {
  const band = useRef<Box>(null);
  const tall = height > 110;
  const open = () => {
    if (!band.current || !page.current) return onOpen(sub.id);
    page.current.measureInWindow((_x, pageTop) =>
      band.current?.measureInWindow((_left, top, _w, measured) =>
        onOpen(sub.id, { top: top - pageTop, height: measured }),
      ),
    );
  };
  return (
    <Pressable
      ref={band}
      role="button"
      aria-label={`${sub.name}, ${euros(sub.price)} a month`}
      onPress={open}
      style={({ pressed }) => [
        styles.band,
        { minHeight: height + below, paddingBottom: below, backgroundColor: sub.color },
        pressed && { opacity: 0.85 },
      ]}
    >
      <Mark name={sub.mark} size={tall ? 40 : 26} color={colors.night} ground={sub.color} />
      <Text maxFontSizeMultiplier={1.2} style={[styles.name, tall && styles.larger]}>
        {sub.name}
      </Text>
      <Text maxFontSizeMultiplier={1.2} style={[styles.price, tall && styles.larger]}>
        {euros(sub.price)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.night },
  head: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    paddingHorizontal: 20,
    paddingBottom: 18,
  },
  titles: { flex: 1 },
  total: {
    ...tight,
    fontFamily: fonts.medium,
    letterSpacing: -4,
    fontVariant: ["tabular-nums"],
    color: colors.bone,
  },
  under: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 24, color: colors.muted },
  band: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 20 },
  name: { ...tight, flex: 1, fontFamily: fonts.bold, fontSize: 20, color: colors.night },
  price: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 20,
    fontVariant: ["tabular-nums"],
    color: colors.night,
  },
  larger: { fontSize: 28, letterSpacing: -0.6 },
  gone: { minHeight: LOWEST, flexDirection: "row", alignItems: "center", paddingHorizontal: 20 },
  goneName: {
    ...tight,
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 20,
    textDecorationLine: "line-through",
    color: colors.muted,
  },
  goneWord: { ...tight, fontFamily: fonts.body, fontSize: 17, color: colors.muted },
});
