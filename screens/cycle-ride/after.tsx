import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { CARE, type RouteId } from "./data";
import { Button } from "./parts";
import { colors, fonts, tight } from "./theme";
import { routeOf, STEP, sumUp, time, trackOf } from "./track";

/** From here on a stretch counts as fast, in km/h. */
const FAST = 32;

export function AfterPage({
  route,
  km,
  onNext,
}: {
  route: RouteId;
  km: number;
  onNext: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [oiled, setOiled] = useState(false);
  const { climb, minutes, mean, fastest } = sumUp(route, km);
  const size = Math.min(width * 0.42, height * 0.2);
  const chain = oiled ? 0 : Math.round(CARE.chain + km);
  const tyres = Math.round(CARE.tyres + km);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
        <View style={[styles.top, { paddingTop: insets.top + 12 }]}>
          <Text maxFontSizeMultiplier={1.15} style={styles.name}>
            {routeOf(route).name}
          </Text>
          <Text
            role="heading"
            aria-label={`${km.toFixed(1)} kilometres`}
            maxFontSizeMultiplier={1}
            style={[styles.km, { fontSize: size, lineHeight: size * 0.96 }]}
          >
            {km.toFixed(1)}
            <Text style={styles.kmUnit}> km</Text>
          </Text>
          <View style={styles.sums}>
            <Sum number={String(climb)} unit="m up" small={width < 360} />
            <Sum
              number={time(minutes).replace(/ .*/, "")}
              unit={minutes < 60 ? "min" : "h"}
              small={width < 360}
            />
            <Sum number={mean.toFixed(1)} unit="km/h" small={width < 360} />
          </View>
        </View>
        <View style={styles.chart}>
          <Profile route={route} km={km} width={width} height={Math.max(100, height * 0.15)} />
          <Text maxFontSizeMultiplier={1.15} style={styles.fast}>
            {fastest.speed >= FAST
              ? `Pink is over ${FAST} km/h. Fastest: ${fastest.speed} at km ${Math.round(fastest.km)}.`
              : `An even ride. Fastest: ${fastest.speed} km/h.`}
          </Text>
        </View>
        <View style={styles.care}>
          <Care
            name="Chain"
            note={oiled ? "Oiled today" : `${chain} km since oil, due at ${CARE.oil}`}
            share={chain / CARE.oil}
          />
          {!oiled && (
            <Pressable
              role="button"
              onPress={() => setOiled(true)}
              style={({ pressed }) => [styles.done, pressed && { backgroundColor: colors.raised }]}
            >
              <Text maxFontSizeMultiplier={1.1} style={styles.doneWord}>
                Oiled
              </Text>
            </Pressable>
          )}
        </View>
        <View style={styles.care}>
          <Care
            name="Tyres"
            note={`${tyres.toLocaleString("en-US")} km, look for cuts at ${CARE.check.toLocaleString("en-US")}`}
            share={tyres / CARE.check}
          />
        </View>
      </ScrollView>
      <View style={{ paddingBottom: insets.bottom, backgroundColor: colors.road }}>
        <Button word="Pick the next round" look="white" onPress={onNext} />
      </View>
    </View>
  );
}

function Sum({ number, unit, small }: { number: string; unit: string; small: boolean }) {
  return (
    <Text maxFontSizeMultiplier={1} style={[styles.sum, small && { fontSize: 29 }]}>
      {number}
      <Text style={styles.sumUnit}> {unit}</Text>
    </Text>
  );
}

/** The ride from the side; the fast stretches in pink. */
function Profile({
  route,
  km,
  width,
  height,
}: {
  route: RouteId;
  km: number;
  width: number;
  height: number;
}) {
  const { heights, speeds } = trackOf(route);
  const last = Math.max(1, Math.round(km / STEP));
  const part = heights.slice(0, last + 1);
  const [low, high] = [Math.min(...part), Math.max(...part)];
  const at = (i: number) => {
    const y = 10 + (1 - ((part[i] ?? low) - low) / Math.max(high - low, 120)) * (height - 34);
    return `${((i / last) * width).toFixed(1)} ${y.toFixed(1)}`;
  };
  const all = part.map((_, i) => `${i ? "L" : "M"}${at(i)}`).join("");
  const fast = part
    .map((_, i) => (i > 0 && (speeds[i] ?? 0) >= FAST ? `M${at(i - 1)}L${at(i)}` : ""))
    .join("");
  return (
    <Svg aria-hidden width={width} height={height}>
      <Path d={`${all}V${height}H0Z`} fill={colors.raised} />
      <Path d={all} stroke={colors.road} strokeWidth={6} strokeLinejoin="round" fill="none" />
      {fast !== "" && (
        <Path d={fast} stroke={colors.pink} strokeWidth={10} strokeLinecap="round" fill="none" />
      )}
    </Svg>
  );
}

function Care({ name, note, share }: { name: string; note: string; share: number }) {
  return (
    <View style={styles.flex}>
      <Text maxFontSizeMultiplier={1.15} style={styles.careName}>
        {name}
      </Text>
      <Text aria-live="polite" maxFontSizeMultiplier={1.15} style={styles.note}>
        {note}
      </Text>
      <View aria-hidden style={styles.track}>
        <View
          style={{
            width: `${Math.min(1, share) * 100}%`,
            height: 6,
            backgroundColor: share >= 1 ? colors.pink : colors.road,
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.asphalt },
  flex: { flex: 1 },
  top: { paddingHorizontal: 20, paddingBottom: 18, backgroundColor: colors.pink },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 20, lineHeight: 26, color: colors.ink },
  km: { ...tight, fontFamily: fonts.big, letterSpacing: -4, marginLeft: -3, color: colors.ink },
  kmUnit: { fontFamily: fonts.strong, fontSize: 22, letterSpacing: 0 },
  sums: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", columnGap: 12 },
  sum: { ...tight, fontFamily: fonts.big, fontSize: 38, lineHeight: 46, color: colors.ink },
  sumUnit: { fontFamily: fonts.strong, fontSize: 17 },
  chart: { flexGrow: 1, justifyContent: "center", paddingTop: 12, paddingBottom: 4 },
  fast: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 23,
    paddingHorizontal: 20,
    paddingTop: 12,
    color: colors.road,
  },
  care: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  careName: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 20,
    lineHeight: 26,
    color: colors.road,
  },
  note: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.muted },
  track: { height: 6, marginTop: 9, backgroundColor: colors.raised },
  done: {
    minHeight: 48,
    minWidth: 84,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.road,
  },
  doneWord: { ...tight, fontFamily: fonts.strong, fontSize: 18, color: colors.road },
});
