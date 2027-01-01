import { Image } from "expo-image";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Part, type Product, type ProductId, SHELVES, SOMETIMES, STEPS } from "./data";
import { Button } from "./parts";
import { Plank } from "./plank";
import { colors, fonts, tight } from "./theme";

type Props = {
  products: Product[];
  /** Taken down today, per shelf. */
  used: Record<Part, ProductId[]>;
  onUse: (part: Part, id: ProductId) => void;
  onOpen: (id: ProductId) => void;
  onEvening: () => void;
};

/** Two shelves. What you have used today comes down, so an empty shelf means done. */
export function Shelf({ products, used, onUse, onOpen, onEvening }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const tall = Math.min(Math.max(height * 0.2, 128), 184, width * 0.44);
  const find = (id: ProductId) => products.find((one) => one.id === id);

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 24 }}
      >
        {SHELVES.map((shelf) => {
          const down = used[shelf.part];
          const rest = shelf.products.length - down.length;
          return (
            <View key={shelf.part} style={styles.shelf}>
              <View style={styles.head}>
                <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
                  {shelf.name}
                </Text>
                <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.rest}>
                  {rest === 0 ? "All done" : `${rest} to go`}
                </Text>
              </View>
              <Plank
                products={shelf.products.map(find).filter((one) => one !== undefined)}
                down={down}
                tall={tall}
                onUse={(id) => onUse(shelf.part, id)}
                onOpen={onOpen}
              />
            </View>
          );
        })}

        <Text role="heading" maxFontSizeMultiplier={1.2} style={[styles.title, styles.sometimes]}>
          Now and then
        </Text>
        <View style={styles.photos}>
          {SOMETIMES.map(find).map(
            (one) =>
              one && (
                <Pressable
                  key={one.id}
                  role="button"
                  aria-label={`${one.name}, details`}
                  onPress={() => onOpen(one.id)}
                  style={({ pressed }) => [styles.photo, pressed && { opacity: 0.7 }]}
                >
                  <Image
                    source={one.picture.source}
                    alt=""
                    contentFit="cover"
                    contentPosition="center"
                    style={styles.image}
                  />
                  <Text maxFontSizeMultiplier={1.3} style={styles.name}>
                    {one.name}
                  </Text>
                </Pressable>
              ),
          )}
        </View>
      </ScrollView>
      {used.evening.length < STEPS.length && (
        <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) + 4 }]}>
          <Button label="Start the evening" onPress={onEvening} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.wall },
  shelf: { paddingBottom: 26 },
  head: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    paddingHorizontal: 24,
  },
  title: { ...tight, fontFamily: fonts.light, fontSize: 32, lineHeight: 40, color: colors.ink },
  rest: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.muted },
  sometimes: { paddingHorizontal: 24, paddingTop: 6, paddingBottom: 14 },
  photos: { flexDirection: "row", gap: 12, paddingHorizontal: 24 },
  photo: { flex: 1, gap: 8 },
  image: { height: 190, borderRadius: 8 },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 17, lineHeight: 23, color: colors.ink },
  foot: { paddingHorizontal: 24, paddingTop: 12 },
});
