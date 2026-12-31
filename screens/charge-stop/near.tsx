import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { far, money, PLUGS, STATIONS, type Station, stationOf } from "./data";
import { Main } from "./parts";
import { StreetMap } from "./street-map";
import { colors, fonts, tight } from "./theme";

type Props = {
  picked: string;
  /** The station the car is plugged in at, if it is. */
  charging?: Station;
  onPick: (id: string) => void;
  onStart: () => void;
};

export function Near({ picked, charging, onPick, onStart }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const station = stationOf(picked);
  const [plug, setPlug] = useState(station?.plug ?? "CCS");
  const stations = STATIONS.filter((one) => one.plug === plug);
  const full = station?.free === 0;

  const change = (next: typeof plug) => {
    setPlug(next);
    const first = STATIONS.find((one) => one.plug === next && one.free > 0);
    if (first) onPick(first.id);
  };

  return (
    <View style={styles.page}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }}>
        <View style={styles.above} />
        <StreetMap
          stations={stations}
          picked={picked}
          height={Math.min(height * 0.3, 270)}
          above={insets.top}
          onPick={onPick}
        />

        <View role="radiogroup" aria-label="Plug" style={styles.plugs}>
          {PLUGS.map((one) => {
            const on = one === plug;
            return (
              <Pressable
                key={one}
                role="radio"
                aria-checked={on}
                onPress={() => change(one)}
                style={[styles.plug, on && { borderBottomColor: colors.ink }]}
              >
                <Text
                  maxFontSizeMultiplier={1.3}
                  style={[styles.plugWord, on && { fontFamily: fonts.bold, color: colors.ink }]}
                >
                  {one}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View role="radiogroup" aria-label="Stations">
          {stations.map((one) => (
            <Row key={one.id} station={one} on={one.id === picked} onPress={() => onPick(one.id)} />
          ))}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) + 4 }]}>
        <Main
          label={
            charging
              ? `Charging at ${charging.name}`
              : full
                ? "No free plug here"
                : `Charge at ${station?.name}`
          }
          off={!charging && full}
          onPress={onStart}
        />
      </View>
    </View>
  );
}

function Row({ station, on, onPress }: { station: Station; on: boolean; onPress: () => void }) {
  const light = on && { color: colors.onGraphite };
  const soft = on && { color: colors.onGraphiteMuted };
  return (
    <Pressable
      role="radio"
      aria-checked={on}
      aria-label={`${station.name}, ${far(station.metres)}, ${station.free} of ${station.all} free, ${station.power} kilowatts, ${money(station.price)} per kWh`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, on && styles.rowOn, pressed && { opacity: 0.8 }]}
    >
      <View style={styles.left}>
        <Text maxFontSizeMultiplier={1.3} style={[styles.name, light]}>
          {station.name}
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={[styles.small, soft]}>
          {far(station.metres)},{" "}
          {station.free === 0 ? "all busy" : `${station.free} of ${station.all} free`}
        </Text>
      </View>
      <View style={styles.right}>
        <Text maxFontSizeMultiplier={1.3} style={[styles.power, on && { color: colors.amber }]}>
          {station.power} kW
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={[styles.small, soft]}>
          {money(station.price)}/kWh
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  above: {
    position: "absolute",
    top: -500,
    left: 0,
    right: 0,
    height: 600,
    backgroundColor: colors.graphite,
  },
  plugs: { flexDirection: "row", gap: 24, paddingHorizontal: 20, paddingTop: 4, paddingBottom: 6 },
  plug: {
    minWidth: 48,
    minHeight: 50,
    justifyContent: "center",
    borderBottomWidth: 3,
    borderBottomColor: "transparent",
  },
  plugWord: { ...tight, fontFamily: fonts.medium, fontSize: 17, color: colors.muted },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 82,
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  rowOn: { backgroundColor: colors.graphite },
  left: { flex: 1, gap: 3 },
  right: { alignItems: "flex-end", gap: 3 },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 19, lineHeight: 26, color: colors.ink },
  power: { ...tight, fontFamily: fonts.bold, fontSize: 19, lineHeight: 26, color: colors.ink },
  small: { ...tight, fontFamily: fonts.body, fontSize: 14.5, lineHeight: 20, color: colors.muted },
  foot: { paddingHorizontal: 20, paddingTop: 12 },
});
