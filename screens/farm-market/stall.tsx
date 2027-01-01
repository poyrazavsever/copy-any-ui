import { Image } from "expo-image";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Awning } from "./awning";
import { type Basket, euro, type Stall, total } from "./data";
import { Amount, Back, Button } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  stall: Stall;
  basket: Basket;
  onTake: (id: string, amount: number) => void;
  onBasket: () => void;
  onBack: () => void;
};

/** You stand under the awning: what lies there today, large, with its price. */
export function StallPage({ stall, basket, onTake, onBasket, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const roof = insets.top + 92;
  const many = stall.goods.length;
  const room = height - roof - insets.bottom - 76 - 84;
  const size = Math.min(
    width - 72,
    many === 1 ? Math.max(190, room - 110) : Math.max(130, room / many - 84),
  );

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: roof + 14 }]}>
        <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.title}>
          {stall.name}
        </Text>
        <View style={styles.goods}>
          {stall.goods.map((one, index) => (
            <View key={one.id} style={styles.good}>
              <Image
                source={one.picture}
                alt=""
                contentFit="contain"
                style={[
                  { width: many === 1 ? size : size * 1.25, height: size },
                  many === 1 ? styles.middle : index % 2 === 1 ? styles.right : styles.left,
                ]}
              />
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text maxFontSizeMultiplier={1.1} style={styles.name}>
                    {one.name}
                  </Text>
                  <Text maxFontSizeMultiplier={1.1} style={styles.price}>
                    {`${euro(one.price)} a ${one.unit}`}
                  </Text>
                </View>
                <Amount
                  one={one}
                  amount={basket[one.id] ?? 0}
                  onChange={(amount) => onTake(one.id, amount)}
                />
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
      <View style={styles.roof}>
        <Awning colors={stall.awning} width={width} height={roof} stripes={7} />
      </View>
      <View style={[styles.back, { top: insets.top + 8 }]}>
        <Back onPress={onBack} />
      </View>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Button word="Basket" value={euro(total(basket))} onPress={onBasket} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  scroll: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 10 },
  title: {
    ...tight,
    letterSpacing: -1.6,
    fontFamily: fonts.big,
    fontSize: 46,
    lineHeight: 54,
    color: colors.aubergine,
  },
  goods: { flexGrow: 1, justifyContent: "space-evenly", gap: 14 },
  good: { gap: 8 },
  left: { alignSelf: "flex-start" },
  right: { alignSelf: "flex-end" },
  middle: { alignSelf: "center" },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  name: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 23,
    lineHeight: 29,
    color: colors.aubergine,
  },
  price: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 23, color: colors.muted },
  roof: { position: "absolute", top: 0, left: 0, right: 0, pointerEvents: "none" },
  back: { position: "absolute", left: 16 },
  foot: { paddingHorizontal: 20, paddingTop: 10 },
});
