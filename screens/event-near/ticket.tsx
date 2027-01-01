import { ChevronLeft } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { euro, type Happening } from "./data";
import { Button, IconButton, Initial } from "./parts";
import { Stub } from "./stub";
import { colors, fonts, tight } from "./theme";

type Props = {
  event: Happening;
  /** Friends you hold a ticket for. */
  guests: string[];
  onGuests: (guests: string[]) => void;
  onReturn: () => void;
  onBack: () => void;
};

/** The ticket, who comes along, and a way to give it back. */
export function TicketPage({ event, guests, onGuests, onReturn, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [asking, setAsking] = useState(false);
  const count = guests.length + 1;
  const money = euro(count * event.price);

  return (
    <ScrollView
      contentContainerStyle={[
        styles.scroll,
        { paddingTop: insets.top + 6, paddingBottom: insets.bottom + 12 },
      ]}
    >
      <View style={styles.bar}>
        <IconButton icon={ChevronLeft} label="Back" onPress={onBack} />
        <Text aria-live="polite" style={styles.sum}>
          {count === 1 ? "1 ticket" : `${count} tickets`}, {money}
        </Text>
      </View>

      <Stub event={event} names={["You", ...guests]} barHeight={Math.min(110, height * 0.11)} />

      <View style={styles.bring}>
        <Text role="heading" style={styles.title}>
          Bring someone
        </Text>
        <View style={styles.friends}>
          {event.friends.map((name) => {
            const on = guests.includes(name);
            return (
              <Pressable
                key={name}
                role="checkbox"
                aria-checked={on}
                aria-label={`Ticket for ${name}, ${euro(event.price)}`}
                onPress={() =>
                  onGuests(on ? guests.filter((other) => other !== name) : [...guests, name])
                }
                style={({ pressed }) => [styles.friend, pressed && { opacity: 0.7 }]}
              >
                <Initial name={name} on={on} />
                <Text maxFontSizeMultiplier={1.2} style={styles.name}>
                  {name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {asking ? (
        <View style={styles.ask}>
          <Button label={`Yes, give back ${money}`} onPress={onReturn} />
          <Quiet label="Keep it" onPress={() => setAsking(false)} />
        </View>
      ) : (
        <Quiet
          label={count === 1 ? "Give the ticket back" : "Give the tickets back"}
          onPress={() => setAsking(true)}
        />
      )}
    </ScrollView>
  );
}

function Quiet({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.quiet, pressed && { opacity: 0.6 }]}
    >
      <Text style={styles.quietWord}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, gap: 22, paddingHorizontal: 20 },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginLeft: -14,
    marginBottom: -12,
  },
  sum: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.white },
  bring: { flexGrow: 1, gap: 12 },
  title: { ...tight, fontFamily: fonts.heavy, fontSize: 22, lineHeight: 28, color: colors.white },
  friends: { flexDirection: "row", flexWrap: "wrap", gap: 20 },
  friend: { alignItems: "center", gap: 6, minWidth: 48 },
  name: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.haze },
  ask: { gap: 4 },
  quiet: { minHeight: 48, alignItems: "center", justifyContent: "center" },
  quietWord: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 16,
    textDecorationLine: "underline",
    color: colors.haze,
  },
});
