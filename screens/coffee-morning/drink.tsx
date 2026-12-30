import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CupSizes } from "./cup";
import { type Drink, drinkPrice, ICES, MILKS, money } from "./data";
import { MainButton, Segments } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { drink: Drink; onDrink: (drink: Drink) => void; onNext: () => void };

export function DrinkPage({ drink, onDrink, onNext }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const title = Math.min(width * 0.18, height * 0.088);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={[styles.stage, { paddingTop: insets.top + 12 }]}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.1}
            style={[styles.title, { fontSize: title, lineHeight: title * 1.05 }]}
          >
            Iced latte
          </Text>
          <CupSizes size={drink.size} onSize={(size) => onDrink({ ...drink, size })} />
        </View>
        <View style={styles.counter}>
          <Segments
            label="Milk"
            options={MILKS}
            picked={drink.milk}
            onPick={(milk) => onDrink({ ...drink, milk })}
          />
          <Segments
            label="Ice"
            options={ICES}
            picked={drink.ice}
            onPick={(ice) => onDrink({ ...drink, ice })}
          />
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <MainButton word="Pick a time" price={money(drinkPrice(drink))} onPress={onNext} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.sky },
  stage: { flex: 1, gap: 14, paddingHorizontal: 20 },
  title: { ...tight, fontFamily: fonts.display, letterSpacing: -2, color: colors.coffee },
  counter: { gap: 12, paddingTop: 26, paddingHorizontal: 20, backgroundColor: colors.paper },
  foot: { paddingTop: 18, paddingHorizontal: 16, backgroundColor: colors.paper },
});
