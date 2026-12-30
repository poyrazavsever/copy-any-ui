import { Image } from "expo-image";
import { Check } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Friend, type FriendId, listed, money } from "./data";
import { Back, BigButton, Face } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  friends: Friend[];
  cents: number[];
  paid: FriendId[];
  onPaid: (id: FriendId) => void;
  onBack: () => void;
  onClose: () => void;
};

export function Settle({ friends, cents, paid, onPaid, onBack, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [reminded, setReminded] = useState(false);
  const bills = friends.map((friend, index) => ({ friend, cents: cents[index] ?? 0 }));
  const waiting = bills.filter(({ friend }) => !paid.includes(friend.id));
  const settled = bills.filter(({ friend }) => paid.includes(friend.id));
  const open = waiting.reduce((sum, bill) => sum + bill.cents, 0);
  const size = Math.min(width * 0.18, height * 0.1, 80);
  const names = waiting.map(({ friend }) => friend.name);

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 6,
          paddingHorizontal: 24,
          paddingBottom: 12,
        }}
      >
        <Back onBack={onBack} />
        <Text
          role="heading"
          maxFontSizeMultiplier={1.1}
          style={[styles.open, { fontSize: size, lineHeight: size * 1.12 }]}
        >
          {open > 0 ? money(open) : "All square"}
        </Text>
        <Text aria-live="polite" style={styles.note}>
          {open > 0
            ? `still to come from ${names.length > 2 ? `${names.length} people` : listed(names)}`
            : "Everybody has paid you back."}
        </Text>

        <View style={styles.waiting}>
          {waiting.map(({ friend, cents: owed }) => (
            <View key={friend.id} style={styles.debt}>
              <View style={[styles.panel, { height: Math.max(196, Math.min(260, height * 0.28)) }]}>
                <Text style={styles.name}>{friend.name}</Text>
                <Text style={styles.owed}>{money(owed)}</Text>
                <Image
                  alt=""
                  source={friend.picture}
                  contentFit="contain"
                  contentPosition="bottom"
                  style={styles.picture}
                />
              </View>
              <Pressable
                role="button"
                aria-label={`${friend.name} has paid`}
                onPress={() => onPaid(friend.id)}
                style={({ pressed }) => [styles.paid, pressed && { opacity: 0.8 }]}
              >
                <Text maxFontSizeMultiplier={1.2} style={styles.paidWord}>
                  Has paid
                </Text>
              </Pressable>
            </View>
          ))}
        </View>

        {settled.map(({ friend, cents: owed }) => (
          <Pressable
            key={friend.id}
            role="checkbox"
            aria-checked
            aria-label={`${friend.name} paid ${money(owed)}`}
            onPress={() => onPaid(friend.id)}
            style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
          >
            <Face friend={friend} size={52} ground={colors.creamDeep} />
            <Text style={[styles.name, styles.fill]}>{friend.name} paid</Text>
            <Text style={styles.name}>{money(owed)}</Text>
            <Check size={24} strokeWidth={2.6} color={colors.brown} />
          </Pressable>
        ))}
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        {open > 0 ? (
          <BigButton
            word={
              reminded
                ? "Reminder sent"
                : `Remind ${names.length > 2 ? "everybody" : listed(names)}`
            }
            off={reminded}
            onPress={() => setReminded(true)}
          />
        ) : (
          <BigButton word="Back to the bill" onPress={onClose} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  fill: { flex: 1 },
  open: {
    ...tight,
    marginTop: 6,
    fontFamily: fonts.display,
    letterSpacing: -2.6,
    color: colors.brown,
  },
  note: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 25, color: colors.muted },
  waiting: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 22, marginBottom: 10 },
  debt: { flexGrow: 1, flexBasis: "45%", gap: 8 },
  panel: {
    padding: 18,
    overflow: "hidden",
    backgroundColor: colors.tangerine,
    borderRadius: 32,
  },
  picture: { position: "absolute", right: 0, bottom: 0, left: 0, height: "66%" },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, color: colors.brown },
  owed: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 24, color: colors.brown },
  paid: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.creamDeep,
    borderRadius: 24,
  },
  paidWord: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.brown },
  row: { flexDirection: "row", alignItems: "center", gap: 14, minHeight: 70 },
  foot: { paddingTop: 10, paddingHorizontal: 24, backgroundColor: colors.cream },
});
