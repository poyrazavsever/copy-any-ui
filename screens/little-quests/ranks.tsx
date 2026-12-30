import { Image } from "expo-image";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CREW, FRIENDS, type Mate } from "./data";
import { Stars } from "./parts";
import { colors, fonts, tight } from "./theme";

type Player = { name: string; stars: number; mate: Mate; you: boolean };

/** Nobody walks with the same character: the friend who had yours takes the one left over. */
function ranking(mate: Mate, stars: number): Player[] {
  const free = CREW.find((one) => FRIENDS.every((friend) => friend.mate !== one.id)) ?? mate;
  const friends = FRIENDS.map((friend) => ({
    ...friend,
    mate: CREW.find((one) => one.id === friend.mate && one.id !== mate.id) ?? free,
    you: false,
  }));
  return [{ name: "You", stars, mate, you: true }, ...friends].sort((a, b) => b.stars - a.stars);
}

export function Ranks({ mate, stars }: { mate: Mate; stars: number }) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const players = ranking(mate, stars);
  const place = players.findIndex((player) => player.you);
  const ahead = players[place - 1];
  const step = Math.min(190, height * (height < 640 ? 0.15 : 0.21));

  return (
    <ScrollView
      style={styles.fill}
      contentContainerStyle={[styles.page, { paddingTop: insets.top + 12 }]}
    >
      <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
        This week
      </Text>
      <Text style={styles.more}>
        {ahead ? `${ahead.stars - stars + 1} stars to pass ${ahead.name}` : "You are in the lead"}
      </Text>

      {/* Second, first, third, as on a real podium. */}
      <View style={styles.podium}>
        {[1, 0, 2].map((index) => {
          const player = players[index];
          if (!player) return null;
          return (
            <View
              key={player.name}
              aria-label={`${index + 1}. ${player.name}, ${player.stars} stars`}
              style={styles.stand}
            >
              <Image
                source={player.mate.picture}
                alt=""
                contentFit="contain"
                contentPosition="bottom"
                style={styles.figure}
              />
              <View
                style={[
                  styles.block,
                  { height: step * [1.25, 0.9, 0.66][index] },
                  index === 0 && { backgroundColor: colors.orange },
                ]}
              >
                <Text
                  maxFontSizeMultiplier={1.1}
                  style={[styles.number, index === 0 && { color: colors.onOrange }]}
                >
                  {index + 1}
                </Text>
              </View>
              <Text maxFontSizeMultiplier={1.3} style={styles.name}>
                {player.name}
              </Text>
              <Stars count={player.stars} size={15} />
            </View>
          );
        })}
      </View>

      <View style={styles.list}>
        {players.slice(3).map((player, index) => (
          <View key={player.name} style={styles.row}>
            <Text style={styles.place}>{index + 4}</Text>
            <Image source={player.mate.picture} alt="" contentFit="contain" style={styles.small} />
            <Text style={styles.rowName}>{player.name}</Text>
            <Stars count={player.stars} />
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 16 },
  title: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 38,
    lineHeight: 46,
    letterSpacing: -1.2,
    color: colors.cream,
  },
  more: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.muted },
  podium: {
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "flex-end",
    marginHorizontal: -8,
    paddingTop: 20,
  },
  stand: { flex: 1, alignItems: "center" },
  figure: { width: "104%", aspectRatio: 0.98, marginBottom: -6, zIndex: 1 },
  block: {
    alignSelf: "stretch",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
    backgroundColor: colors.line,
    borderRadius: 14,
    marginHorizontal: 4,
  },
  number: { ...tight, fontFamily: fonts.bold, fontSize: 40, lineHeight: 48, color: colors.cream },
  name: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 17,
    lineHeight: 24,
    color: colors.cream,
  },
  list: { marginTop: 18 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 68,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  place: { ...tight, width: 22, fontFamily: fonts.medium, fontSize: 17, color: colors.muted },
  small: { width: 52, height: 52 },
  rowName: { ...tight, flex: 1, fontFamily: fonts.medium, fontSize: 17, color: colors.cream },
});
