import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BOOK, bookPrice, euro, PEOPLE, photos } from "./data";
import { Button } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { count: number; sent: boolean; onSent: (sent: boolean) => void };

const WAYS = ["Send", "Print a book"] as const;

/** Send the photos to the family, or have them printed. */
export function SharePanel({ count, sent, onSent }: Props) {
  const insets = useSafeAreaInsets();
  const [way, setWay] = useState<(typeof WAYS)[number]>("Send");
  const [people, setPeople] = useState(["Ada"]);
  const names =
    people.length < 3 ? people.join(" and ") : `${people.slice(0, 2).join(", ")} and ${people[2]}`;
  const sending = way === "Send";

  const label = sending
    ? sent
      ? `Sent to ${names}`
      : people.length
        ? `Send to ${names}`
        : "Choose who gets them"
    : sent
      ? "Ordered, with you in a week"
      : `Order for ${euro(bookPrice(count))}`;

  return (
    <View style={[styles.panel, { paddingBottom: insets.bottom + 12 }]}>
      <View role="tablist" style={styles.ways}>
        {WAYS.map((name) => (
          <Pressable
            key={name}
            role="tab"
            aria-selected={name === way}
            onPress={() => {
              setWay(name);
              onSent(false);
            }}
            style={styles.way}
          >
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.wayName, name === way && { color: colors.ink }]}
            >
              {name}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.body}>
        {sending ? (
          <View style={styles.people}>
            {PEOPLE.map((name) => {
              const on = people.includes(name);
              return (
                <Pressable
                  key={name}
                  role="checkbox"
                  aria-checked={on}
                  aria-label={name}
                  onPress={() => {
                    onSent(false);
                    setPeople(
                      PEOPLE.filter((other) => (other === name ? !on : people.includes(other))),
                    );
                  }}
                  style={[styles.person, on && { backgroundColor: colors.ink }]}
                >
                  <Text
                    maxFontSizeMultiplier={1.2}
                    style={[styles.personName, on && { color: colors.page }]}
                  >
                    {name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : (
          <View style={styles.sum}>
            <Row name="Small book, 14 x 14 cm" cents={BOOK.cover} />
            <Row name={`${photos(count)}, one a page`} cents={count * BOOK.page} />
            <Row name="Post" cents={BOOK.post} />
          </View>
        )}
      </View>

      <Button
        label={count ? label : "Pick a photo first"}
        off={!count || sent || (sending && !people.length)}
        onPress={() => onSent(true)}
      />
    </View>
  );
}

function Row({ name, cents }: { name: string; cents: number }) {
  return (
    <View style={styles.row}>
      <Text maxFontSizeMultiplier={1.3} style={styles.rowName}>
        {name}
      </Text>
      <Text maxFontSizeMultiplier={1.3} style={styles.price}>
        {euro(cents)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { paddingHorizontal: 20, paddingTop: 8, borderTopWidth: 1, borderColor: colors.soft },
  ways: { flexDirection: "row", gap: 24 },
  way: { minHeight: 48, justifyContent: "center" },
  wayName: { ...tight, fontFamily: fonts.bold, fontSize: 21, color: colors.muted },
  // As high as the longer of the two, so the button stays where it is.
  body: { minHeight: 84, justifyContent: "center", marginBottom: 12 },
  people: { flexDirection: "row", gap: 8 },
  person: {
    flex: 1,
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    backgroundColor: colors.soft,
  },
  personName: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.ink },
  sum: { gap: 4 },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  rowName: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.ink },
  price: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 24,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
});
