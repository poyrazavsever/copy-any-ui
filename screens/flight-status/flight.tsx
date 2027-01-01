import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Arc } from "./arc";
import { Clouds } from "./clouds";
import { BELOW, clock, long, NEXT, NOW, PICKUP } from "./data";
import { colors, fonts, tight } from "./theme";

const WHOLE = NOW.lands - NOW.leaves;
const SHARE = (NOW.clock - NOW.leaves) / WHOLE;
const below = (share: number) => BELOW.find((one) => share <= one.until)?.words ?? "";

export function Flight({ onGate, onPickup }: { onGate: () => void; onPickup: () => void }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  // The part of the way you look at while you hold the plane.
  const [look, setLook] = useState<number | null>(null);
  const then = NOW.leaves + Math.round((look ?? SHARE) * WHOLE);

  const title = Math.min((width - 48) * 0.148, 58);
  const arc = Math.min(Math.max(140, height * 0.24), width * 0.43);
  const big = Math.min(width * 0.16, height * 0.085, 70);

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 8 }}
      bounces={false}
    >
      <View style={styles.bar}>
        <Text maxFontSizeMultiplier={1.2} style={styles.flight}>
          {NOW.flight}
        </Text>
        <Pressable
          role="button"
          onPress={onPickup}
          style={({ pressed }) => [styles.liv, pressed && { opacity: 0.6 }]}
        >
          <Text maxFontSizeMultiplier={1.1} style={styles.livWord}>
            Pick-up
          </Text>
        </Pressable>
      </View>
      <View style={styles.head}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.05}
          style={[styles.title, { fontSize: title, lineHeight: title * 1.14 }]}
        >
          {look === null ? `Lands ${clock(NOW.lands)}` : `At ${clock(then)}`}
        </Text>
        <Text maxFontSizeMultiplier={1.2} style={styles.sub}>
          {look === null
            ? `${NOW.lands - NOW.planned} min late, ${long(NOW.lands - NOW.clock)} to go`
            : `${below(look)}, ${long(NOW.lands - then)} to go`}
        </Text>
      </View>

      <View style={styles.sky}>
        <View aria-hidden style={styles.clouds}>
          <Clouds width={width} />
        </View>
        <Arc
          width={width}
          height={arc}
          share={SHARE}
          words={`${below(SHARE)}, ${long(NOW.lands - NOW.clock)} to go`}
          onLook={setLook}
        />
        <View style={{ height: (width * 46) / 390 }} />
      </View>

      <View style={[styles.ground, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View style={styles.ends}>
          <End code={NOW.from.code} time={NOW.leaves + NOW.from.ahead} city={NOW.from.city} />
          <End right code={NOW.to.code} time={NOW.lands} city={NOW.to.city} zone={NOW.to.zone} />
        </View>
        <View style={styles.tiles}>
          <Tile
            big={NEXT.gate}
            size={big}
            first="Next gate"
            second={`Boards ${clock(NEXT.boards)}`}
            onPress={onGate}
          />
          <Tile
            dark
            big={NEXT.belt}
            size={big}
            first="Belt for bags"
            second={`${NEXT.city} ${clock(NEXT.bags)}`}
            label={`${PICKUP.driver} picks you up`}
            onPress={onPickup}
          />
        </View>
      </View>
    </ScrollView>
  );
}

type EndProps = { code: string; time: number; city: string; zone?: string; right?: boolean };
function End({ code, time, city, zone, right }: EndProps) {
  return (
    <View style={right && { alignItems: "flex-end" }}>
      <Text maxFontSizeMultiplier={1.2} style={styles.code}>
        {code}
      </Text>
      <Text maxFontSizeMultiplier={1.2} style={styles.city}>
        {city} {clock(time)}
      </Text>
      {zone && (
        <Text maxFontSizeMultiplier={1.2} style={styles.city}>
          {zone}
        </Text>
      )}
    </View>
  );
}

type TileProps = {
  big: string;
  size: number;
  first: string;
  second: string;
  label?: string;
  dark?: boolean;
  onPress: () => void;
};
function Tile({ big, size, first, second, label, dark, onPress }: TileProps) {
  return (
    <Pressable
      role="button"
      aria-label={`${first} ${big}, ${second}${label ? `. ${label}` : ""}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.tile,
        dark && { backgroundColor: colors.navy },
        pressed && { opacity: 0.85 },
      ]}
    >
      <Text
        maxFontSizeMultiplier={1.05}
        style={[styles.big, { fontSize: size, lineHeight: size * 1.16 }, dark && styles.light]}
      >
        {big}
      </Text>
      <Text maxFontSizeMultiplier={1.15} style={[styles.first, dark && styles.light]}>
        {first}
      </Text>
      <Text
        maxFontSizeMultiplier={1.15}
        style={[styles.second, dark && { color: colors.onNavyMuted }]}
      >
        {second}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.sky },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
  },
  flight: { ...tight, fontFamily: fonts.medium, fontSize: 16, color: colors.navy },
  liv: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 18,
    backgroundColor: colors.cloud,
    borderRadius: 22,
  },
  livWord: { ...tight, fontFamily: fonts.medium, fontSize: 15, color: colors.navy },
  head: { marginTop: 14, paddingHorizontal: 24 },
  title: {
    ...tight,
    fontFamily: fonts.strong,
    letterSpacing: -2,
    fontVariant: ["tabular-nums"],
    color: colors.navy,
  },
  sub: {
    ...tight,
    marginTop: 6,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.navy,
  },
  sky: { flexGrow: 1, justifyContent: "flex-end", paddingTop: 8 },
  clouds: { position: "absolute", right: 0, bottom: -1, left: 0 },
  ground: { paddingHorizontal: 20, backgroundColor: colors.cloud },
  ends: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 4 },
  code: { ...tight, fontFamily: fonts.strong, fontSize: 24, lineHeight: 30, color: colors.navy },
  city: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.muted },
  tiles: { flexDirection: "row", gap: 10, marginTop: 18 },
  tile: {
    flex: 1,
    paddingHorizontal: 18,
    paddingVertical: 18,
    backgroundColor: colors.coral,
    borderRadius: 30,
  },
  big: { ...tight, fontFamily: fonts.strong, letterSpacing: -2, color: colors.navy },
  light: { color: colors.cloud },
  first: { ...tight, fontFamily: fonts.strong, fontSize: 15, lineHeight: 21, color: colors.navy },
  second: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.navy },
});
