import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowRight, Plus } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { countAll, DOOR, foodPrice, ITEMS, type Item, type Line, money, OWN } from "./data";
import { MainButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  basket: Line[];
  onBuild: () => void;
  onAdd: (id: string) => void;
  onBasket: () => void;
};

export function Menu({ basket, onBuild, onAdd, onBasket }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const count = countAll(basket);
  const title = Math.min(44, width * 0.118);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 14, paddingBottom: 16 }}>
        <View style={styles.head}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.15}
            style={[styles.title, { fontSize: title, lineHeight: title * 1.1 }]}
          >
            Hungry at night?
          </Text>
          <Text style={styles.door}>{`To ${DOOR.street} in ${DOOR.wait}`}</Text>
        </View>
        <Tile item={OWN} from onPress={onBuild} />
        <View style={styles.pair}>
          {ITEMS.map((item) => (
            <Tile
              key={item.id}
              item={item}
              count={basket.find((line) => line.id === item.id)?.count}
              onPress={() => onAdd(item.id)}
            />
          ))}
        </View>
      </ScrollView>
      {count > 0 && (
        <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
          <MainButton
            word={`See basket (${count})`}
            price={money(foodPrice(basket))}
            onPress={onBasket}
          />
        </View>
      )}
    </View>
  );
}

type TileProps = { item: Item; count?: number; from?: boolean; onPress: () => void };

/** A photo from edge to edge that sinks into the dark, with its name under it. */
function Tile({ item, count = 0, from = false, onPress }: TileProps) {
  const { width } = useWindowDimensions();
  const Icon = from ? ArrowRight : Plus;
  const name = item.half ? 26 : Math.min(40, width * 0.106);
  const size = item.half
    ? { width: width / 2, height: width * 0.56 }
    : { width, height: width * 0.7 };

  return (
    <Pressable
      role="button"
      aria-label={
        from
          ? `${item.name}, from ${money(item.cents)}`
          : `Add ${item.name}, ${money(item.cents)}, ${count} in the basket`
      }
      onPress={onPress}
      style={({ pressed }) => [{ width: size.width }, pressed && { opacity: 0.8 }]}
    >
      <View style={size}>
        <Image source={item.picture} alt="" contentFit="cover" style={StyleSheet.absoluteFill} />
        <LinearGradient colors={["rgba(26, 17, 11, 0)", colors.night]} style={styles.shade} />
      </View>
      <View style={[styles.words, item.half && { paddingHorizontal: 16 }]}>
        <View style={styles.names}>
          <Text
            maxFontSizeMultiplier={1.1}
            style={[styles.name, { fontSize: name, lineHeight: name * 1.1 }]}
          >
            {item.name}
          </Text>
          {!item.half && (
            <Text maxFontSizeMultiplier={1.2} style={styles.note}>
              {item.note}
            </Text>
          )}
          <Text maxFontSizeMultiplier={1.2} style={styles.price}>
            {`${from ? "From " : ""}${money(item.cents)}`}
          </Text>
        </View>
        <View style={[styles.add, from && { backgroundColor: colors.mustard }]}>
          {count > 0 ? (
            <Text maxFontSizeMultiplier={1.1} style={styles.count}>
              {count}
            </Text>
          ) : (
            <Icon size={22} strokeWidth={2.4} color={from ? colors.onMustard : colors.night} />
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.night },
  head: { gap: 4, paddingHorizontal: 20, paddingBottom: 18 },
  title: { ...tight, fontFamily: fonts.display, color: colors.cream },
  door: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.muted },
  pair: { flexDirection: "row", flexWrap: "wrap" },
  shade: { position: "absolute", right: 0, bottom: -1, left: 0, height: "24%" },
  words: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 20,
    paddingBottom: 26,
  },
  names: { flex: 1 },
  name: { ...tight, fontFamily: fonts.display, color: colors.cream },
  note: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.muted },
  price: {
    ...tight,
    marginTop: 3,
    fontFamily: fonts.bold,
    fontSize: 17,
    lineHeight: 22,
    color: colors.mustard,
  },
  add: {
    width: 46,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.cream,
    borderRadius: 10,
  },
  count: { ...tight, fontFamily: fonts.bold, fontSize: 19, color: colors.night },
  foot: { paddingTop: 10, paddingHorizontal: 16 },
});
