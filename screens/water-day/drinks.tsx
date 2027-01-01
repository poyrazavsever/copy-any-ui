import { Pressable, StyleSheet, Text, View } from "react-native";
import { DRINKS, type Drink } from "./data";
import { Vessel } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { small: boolean; onAdd: (drink: Drink) => void };

/** The three things you drink from. One tap pours it in. */
export function Drinks({ small, onAdd }: Props) {
  return (
    <View style={styles.drinks}>
      {DRINKS.map((drink) => (
        <Pressable
          key={drink.id}
          role="button"
          aria-label={`Add a ${drink.name.toLowerCase()}, ${drink.ml} millilitres`}
          onPress={() => onAdd(drink)}
          style={({ pressed }) => [styles.drink, pressed && styles.pressed]}
        >
          <Vessel id={drink.id} size={small ? 46 : 58} />
          <Text maxFontSizeMultiplier={1.15} style={styles.drinkName}>
            {drink.name}
          </Text>
          <Text maxFontSizeMultiplier={1.15} style={styles.drinkMl}>
            {drink.ml} ml
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  drinks: { flexDirection: "row", gap: 10 },
  drink: {
    flex: 1,
    alignItems: "center",
    paddingTop: 16,
    paddingBottom: 14,
    borderRadius: 30,
    backgroundColor: colors.sea,
  },
  pressed: { transform: [{ scale: 0.96 }], backgroundColor: colors.seaDeep },
  drinkName: {
    ...tight,
    marginTop: 8,
    fontFamily: fonts.bold,
    fontSize: 17,
    lineHeight: 22,
    color: colors.white,
  },
  drinkMl: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 20,
    color: colors.waterFar,
  },
});
