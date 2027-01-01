import { CornerUpLeft, CornerUpRight, Flag } from "lucide-react-native";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { RouteId } from "./data";
import { Button } from "./parts";
import { Road } from "./road";
import { colors, fonts, tight } from "./theme";
import { climbAhead, routeOf, sumUp, time, trackOf } from "./track";
import type { Ride } from "./use-ride";

type Props = {
  route: RouteId;
  ride: Ride;
  paused: boolean;
  done: boolean;
  onPause: () => void;
  onEnd: () => void;
};

export function RidePage({ route, ride, paused, done, onPause, onEnd }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { km, speed } = ride;
  const standing = !paused && !done && speed < 1 && km > 0;
  const stopped = paused || standing || done;
  // The one number you read while riding: as large as it can be with two digits.
  const free = height - insets.top - insets.bottom;
  const road = Math.min(220, free * 0.25);
  const size = Math.min(width * 0.8, free - road - 262);
  const sum = [styles.sum, width < 380 && { fontSize: 27 }];
  const turn = routeOf(route).turns.find(({ at }) => at > km);
  const left = ((turn?.at ?? trackOf(route).km) - km) * 1000;
  const { minutes } = sumUp(route, km);
  const climb = climbAhead(route, km);

  const word = done ? "Round done" : paused ? "Paused" : "Standing";
  const note = done
    ? "Back where you began."
    : paused
      ? "The clock waits for you."
      : "Paused by itself. Roll on and it goes on.";

  return (
    <View style={[styles.page, { paddingBottom: insets.bottom }]}>
      <View style={[styles.turn, { paddingTop: insets.top + 8 }]}>
        <Arrow way={done ? undefined : turn?.way} />
        <View style={styles.flex}>
          <Text maxFontSizeMultiplier={1} style={styles.metres}>
            {done ? "0 m" : distance(left)}
          </Text>
          <Text maxFontSizeMultiplier={1.1} style={styles.road}>
            {turn && !done ? turn.road : "End of the round"}
          </Text>
        </View>
      </View>
      <View aria-live="polite" style={styles.middle}>
        {stopped ? (
          <>
            <Text
              role="heading"
              maxFontSizeMultiplier={1}
              style={[styles.word, { fontSize: width * 0.235, lineHeight: width * 0.26 }]}
            >
              {word}
            </Text>
            <Text maxFontSizeMultiplier={1.15} style={styles.note}>
              {note}
            </Text>
          </>
        ) : (
          <View style={styles.row}>
            <Text
              role="heading"
              // Read out now and then, not at every change.
              aria-live="off"
              aria-label={`${Math.round(speed)} kilometres an hour`}
              maxFontSizeMultiplier={1}
              style={[styles.speed, { fontSize: size, lineHeight: size * 0.94 }]}
            >
              {Math.round(speed)}
            </Text>
            <Text aria-hidden maxFontSizeMultiplier={1} style={styles.unit}>
              km/h
            </Text>
          </View>
        )}
      </View>
      <View style={styles.sums}>
        <Text maxFontSizeMultiplier={1} style={sum}>
          {km.toFixed(1)} km
        </Text>
        <Text maxFontSizeMultiplier={1} style={sum}>
          {time(minutes)}
        </Text>
        <Text maxFontSizeMultiplier={1} style={[sum, { color: colors.pink }]}>
          {climb.up > 4 ? `${climb.up} m up` : "Easy"}
        </Text>
      </View>
      <Road id={route} km={km} width={width} height={road} />
      <View style={styles.foot}>
        {done ? (
          <Button word="See the ride" wide onPress={onEnd} />
        ) : (
          <>
            <Button
              word={paused ? "Go on" : "Pause"}
              look={paused ? "pink" : "white"}
              wide
              onPress={onPause}
            />
            <Button word="End ride" look="dark" wide onPress={onEnd} />
          </>
        )}
      </View>
    </View>
  );
}

function Arrow({ way }: { way?: "left" | "right" | undefined }) {
  const Icon = way === "left" ? CornerUpLeft : way === "right" ? CornerUpRight : Flag;
  return (
    <View role="img" aria-label={way ? `Turn ${way}` : "Finish"}>
      <Icon size={62} strokeWidth={3} color={colors.ink} />
    </View>
  );
}

/** In steps a rider can judge: 1.4 km, 550 m, 60 m. */
const distance = (metres: number) =>
  metres >= 975
    ? `${(metres / 1000).toFixed(1)} km`
    : `${metres > 100 ? Math.round(metres / 50) * 50 : Math.max(0, Math.round(metres / 10) * 10)} m`;

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.asphalt },
  flex: { flex: 1 },
  turn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
    paddingBottom: 12,
    paddingHorizontal: 20,
    backgroundColor: colors.road,
  },
  metres: {
    ...tight,
    fontFamily: fonts.big,
    fontSize: 46,
    lineHeight: 50,
    letterSpacing: -0.5,
    color: colors.ink,
  },
  road: { ...tight, fontFamily: fonts.strong, fontSize: 20, lineHeight: 26, color: colors.ink },
  middle: { flex: 1, justifyContent: "center", paddingHorizontal: 20 },
  row: { flexDirection: "row", alignItems: "flex-end" },
  speed: {
    ...tight,
    fontFamily: fonts.big,
    letterSpacing: -6,
    marginLeft: -4,
    fontVariant: ["tabular-nums"],
    color: colors.road,
  },
  unit: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 20,
    marginLeft: 12,
    marginBottom: 18,
    color: colors.muted,
  },
  word: { ...tight, fontFamily: fonts.big, letterSpacing: -1.5, color: colors.pink },
  note: { ...tight, fontFamily: fonts.body, fontSize: 19, lineHeight: 26, color: colors.road },
  sums: { flexDirection: "row", justifyContent: "space-between", gap: 12, paddingHorizontal: 20 },
  sum: {
    ...tight,
    fontFamily: fonts.big,
    fontSize: 32,
    lineHeight: 38,
    fontVariant: ["tabular-nums"],
    color: colors.road,
  },
  foot: { flexDirection: "row" },
});
