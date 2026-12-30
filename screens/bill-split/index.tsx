import { RedHatDisplay_500Medium } from "@expo-google-fonts/red-hat-display/500Medium";
import { RedHatDisplay_700Bold } from "@expo-google-fonts/red-hat-display/700Bold";
import { RedHatDisplay_900Black } from "@expo-google-fonts/red-hat-display/900Black";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { even, FRIENDS, type FriendId, PAID, toCents } from "./data";
import { PageTurn, usePages } from "./pages";
import { Settle } from "./settle";
import { Shares } from "./shares";
import { colors } from "./theme";
import { Total } from "./total";

export type Page = "total" | "shares" | "settle";

const flip = (list: FriendId[], id: FriendId) =>
  list.includes(id) ? list.filter((other) => other !== id) : [...list, id];

/** Splits one bill: who was there, who pays what, and who still has to pay. */
export default function BillSplit({ start = "total" }: { start?: Page }) {
  const [ready] = useFonts({
    RedHatDisplay_500Medium,
    RedHatDisplay_700Bold,
    RedHatDisplay_900Black,
  });
  const { page, way, go } = usePages<Page>("total", start);
  const [joined, setJoined] = useState<FriendId[]>(FRIENDS.map((friend) => friend.id));
  const [cents, setCents] = useState(() => toCents(even(FRIENDS.length + 1)));
  const [paid, setPaid] = useState<FriendId[]>(start === "settle" ? PAID : []);

  if (!ready) return <View style={styles.screen} />;

  const friends = FRIENDS.filter((friend) => joined.includes(friend.id));
  const join = (id: FriendId) => {
    const next = flip(joined, id);
    setJoined(next);
    setCents(toCents(even(next.length + 1)));
    setPaid([]);
  };

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "total" && (
          <Total joined={joined} cents={cents} onJoin={join} onNext={() => go("shares")} />
        )}
        {page === "shares" && (
          <Shares
            friends={friends}
            cents={cents}
            onCents={setCents}
            onNext={() => go("settle")}
            onBack={() => go("total")}
          />
        )}
        {page === "settle" && (
          <Settle
            friends={friends}
            // The first share is yours, and yours is already paid.
            cents={cents.slice(1)}
            paid={paid}
            onPaid={(id) => setPaid(flip(paid, id))}
            onBack={() => go("shares")}
            onClose={() => go("total")}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.cream },
});
