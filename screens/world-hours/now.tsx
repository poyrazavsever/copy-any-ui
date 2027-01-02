import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { NOW, nameOf, type Place } from "./data";
import { verdict } from "./plan";
import { FIRST, Skies } from "./skies";
import { colors, fonts, tight } from "./theme";
import { aheadOf, clock, dayOf, longDate, longGap, shortGap } from "./time";

type Props = { places: Place[]; home: Place; at: number; onAt: (at: number) => void };

/** One sky a city, midnight at the top. The orange bar is one moment in all of them. */
export function NowPage({ places, home, at, onAt }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.145, height * 0.074, 62);
  const [first, second] = verdict(places, at);

  return (
    <View style={[styles.page, { paddingTop: insets.top + 14 }]}>
      <Text
        role="heading"
        aria-live="polite"
        maxFontSizeMultiplier={1.1}
        style={[styles.title, { fontSize: size, lineHeight: size * 1.02 }]}
      >
        {`${first}\n${second}`}
      </Text>
      <View style={styles.under}>
        <Text maxFontSizeMultiplier={1.2} style={styles.date}>
          {longDate(dayOf(home.zone, at))}
        </Text>
        {at !== NOW && (
          <Pressable
            role="button"
            onPress={() => onAt(NOW)}
            style={({ pressed }) => [styles.back, pressed && { opacity: 0.6 }]}
          >
            <Text maxFontSizeMultiplier={1.2} style={styles.backWord}>
              Back to now
            </Text>
          </Pressable>
        )}
      </View>
      <View role="list" style={styles.names}>
        {places.map((place, i) => {
          const gap = aheadOf(home.zone, place.zone, at);
          return (
            <View
              key={place.id}
              role="listitem"
              accessible
              aria-label={`${nameOf(place)}, ${place.city}, ${clock(place.zone, at)}, ${place.home ? "home" : longGap(gap)}`}
              style={[styles.name, i === 0 && styles.first]}
            >
              <Text maxFontSizeMultiplier={1.1} numberOfLines={1} style={styles.who}>
                {nameOf(place)}
              </Text>
              {place.who !== "" && (
                <Text maxFontSizeMultiplier={1.1} numberOfLines={1} style={styles.city}>
                  {place.city}
                </Text>
              )}
              <Text maxFontSizeMultiplier={1.1} style={styles.city}>
                {place.home ? "Home" : shortGap(gap)}
              </Text>
            </View>
          );
        })}
      </View>
      <Skies places={places} home={home} at={at} says={`${first} ${second}`} onAt={onAt} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  title: { ...tight, paddingHorizontal: 20, fontFamily: fonts.numeral, color: colors.white },
  under: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 44,
    paddingHorizontal: 20,
  },
  date: { ...tight, fontFamily: fonts.body, fontSize: 16, color: colors.mutedOnInk },
  back: { minHeight: 44, justifyContent: "center" },
  backWord: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.orange },
  names: { flexDirection: "row", gap: 2, paddingTop: 6, paddingBottom: 12 },
  name: { flex: 1, paddingLeft: 8, gap: 1 },
  first: { flexBasis: FIRST, paddingLeft: 20 },
  who: { ...tight, fontFamily: fonts.bold, fontSize: 16, lineHeight: 21, color: colors.white },
  city: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 19,
    color: colors.mutedOnInk,
  },
});
