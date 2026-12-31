import { Plus } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { euros, far, KINDS, type Kind, type Thing } from "./data";
import { Picture } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  things: Thing[];
  /** What you have offered, by thing. */
  offers: Record<string, number>;
  onOpen: (id: string) => void;
  onSell: () => void;
};

/** Puts each thing in the column that is shorter so far. */
function columns(things: Thing[]) {
  const sides: [Thing[], Thing[]] = [[], []];
  const tall = [0, 0];
  for (const thing of things) {
    const side = tall[0] <= tall[1] ? 0 : 1;
    sides[side].push(thing);
    tall[side] += 1 / thing.ratio + 0.5;
  }
  return sides;
}

/** Things for sale around you in two columns, the price before anything else. */
export function Near({ things, offers, onOpen, onSell }: Props) {
  const insets = useSafeAreaInsets();
  const [kind, setKind] = useState<Kind | null>(null);
  const found = things.filter((thing) => !kind || thing.kind === kind);

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 96 }}
      >
        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
          Close to home
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          role="radiogroup"
          aria-label="What"
          contentContainerStyle={styles.kinds}
        >
          {[null, ...KINDS].map((one) => (
            <Pressable
              key={one ?? "all"}
              role="radio"
              aria-checked={one === kind}
              onPress={() => setKind(one)}
              style={styles.kind}
            >
              <Text
                maxFontSizeMultiplier={1.3}
                style={[styles.kindWord, one === kind && styles.kindOn]}
              >
                {one ?? "All"}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={styles.columns}>
          {columns(found).map((side, index) => (
            <View key={index === 0 ? "left" : "right"} style={styles.column}>
              {side.map((thing) => (
                <Pressable
                  key={thing.id}
                  role="button"
                  onPress={() => onOpen(thing.id)}
                  style={({ pressed }) => pressed && { opacity: 0.75 }}
                >
                  <View style={[styles.frame, { aspectRatio: thing.ratio }]}>
                    <Picture thing={thing} room={14} />
                  </View>
                  <Text maxFontSizeMultiplier={1.2} style={styles.price}>
                    {euros(thing.price)}
                  </Text>
                  <Text style={styles.name}>{thing.title}</Text>
                  <Text style={styles.far}>
                    {thing.mine
                      ? "Yours"
                      : offers[thing.id]
                        ? `You offered ${euros(offers[thing.id])}`
                        : far(thing.metres)}
                  </Text>
                </Pressable>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>

      <Pressable
        role="button"
        onPress={onSell}
        style={({ pressed }) => [
          styles.sell,
          { bottom: Math.max(insets.bottom, 14) + 4 },
          pressed && { opacity: 0.85 },
        ]}
      >
        <Plus size={22} strokeWidth={2.6} color={colors.pink} />
        <Text maxFontSizeMultiplier={1.3} style={styles.sellWord}>
          Sell something
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  title: {
    ...tight,
    paddingHorizontal: 16,
    fontFamily: fonts.heavy,
    fontSize: 36,
    lineHeight: 44,
    letterSpacing: -1.6,
    color: colors.ink,
  },
  kinds: { paddingHorizontal: 6, paddingTop: 4, paddingBottom: 12 },
  kind: { minWidth: 44, minHeight: 48, paddingHorizontal: 10, justifyContent: "center" },
  kindWord: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.muted },
  kindOn: {
    color: colors.bottle,
    textDecorationLine: "underline",
    textDecorationColor: colors.bottle,
  },
  columns: { flexDirection: "row", gap: 12, paddingHorizontal: 16 },
  column: { flex: 1, gap: 24 },
  frame: { borderRadius: 16, overflow: "hidden" },
  price: {
    ...tight,
    marginTop: 8,
    fontFamily: fonts.heavy,
    fontSize: 31,
    lineHeight: 37,
    letterSpacing: -1.6,
    color: colors.ink,
  },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 16, lineHeight: 22, color: colors.ink },
  far: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.muted },
  sell: {
    position: "absolute",
    right: 16,
    minHeight: 58,
    paddingLeft: 18,
    paddingRight: 24,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 16,
    backgroundColor: colors.bottle,
  },
  sellWord: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.white },
});
