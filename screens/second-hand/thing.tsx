import { Image } from "expo-image";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { euros, far, type Thing } from "./data";
import { Offer } from "./offer";
import { Main, Picture, Round } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  thing: Thing;
  offered: number | undefined;
  onOffer: (amount: number | null) => void;
  onRemove: () => void;
  onBack: () => void;
};

/** One thing: what it looks like, what is wrong with it, whose it is, and your offer. */
export function ThingPage({ thing, offered, onOffer, onRemove, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [value, setValue] = useState(Math.round((thing.price + thing.lowest) / 2 / 5) * 5);
  const stage = Math.min(height * (height < 640 ? 0.34 : 0.42), width * 1.05);
  const { seller } = thing;

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={{ height: stage }}>
          <Picture thing={thing} room={thing.ratio < 0.9 ? insets.top * 0.5 + 12 : 40} />
        </View>

        <View style={styles.body}>
          <View style={styles.head}>
            <View style={styles.words}>
              <Text maxFontSizeMultiplier={1.1} style={styles.price}>
                {euros(thing.price)}
              </Text>
              <Text role="heading" style={styles.title}>
                {thing.title}
              </Text>
            </View>
            <View style={styles.seller}>
              <View style={styles.face}>
                {seller.face ? (
                  <Image source={seller.face} alt="" contentFit="cover" style={styles.portrait} />
                ) : (
                  <Text aria-hidden allowFontScaling={false} style={styles.letter}>
                    {seller.name[0]}
                  </Text>
                )}
              </View>
              <Text style={styles.name}>{seller.name}</Text>
              <Text style={styles.far}>{thing.mine ? "Your thing" : far(thing.metres)}</Text>
            </View>
          </View>
          <Text style={styles.state}>{thing.state}</Text>

          {!thing.mine && offered === undefined && (
            <Offer lowest={thing.lowest} price={thing.price} value={value} onChange={setValue} />
          )}
          {offered !== undefined && (
            <Text aria-live="polite" style={styles.sent}>
              {offered === thing.price
                ? `You said yes to ${euros(offered)}. ${seller.name} keeps it for you until tomorrow.`
                : `You offered ${euros(offered)}. ${seller.name} has until tomorrow to answer.`}
            </Text>
          )}
        </View>
      </ScrollView>

      <View style={[styles.back, { top: insets.top + 4 }]}>
        <Round label="Back" onPress={onBack} />
      </View>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        {thing.mine ? (
          <Main quiet label="Take it down" onPress={onRemove} />
        ) : offered !== undefined ? (
          <Main quiet label="Withdraw my offer" onPress={() => onOffer(null)} />
        ) : (
          <Main
            label={value === thing.price ? `Take it for ${euros(value)}` : `Offer ${euros(value)}`}
            onPress={() => onOffer(value)}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  scroll: { flexGrow: 1 },
  back: { position: "absolute", left: 14 },
  body: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16 },
  head: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  words: { flex: 1 },
  price: {
    ...tight,
    fontFamily: fonts.heavy,
    fontSize: 64,
    lineHeight: 70,
    letterSpacing: -4,
    color: colors.ink,
  },
  title: { ...tight, fontFamily: fonts.bold, fontSize: 21, lineHeight: 28, color: colors.ink },
  seller: { alignItems: "center" },
  face: {
    width: 60,
    height: 60,
    marginBottom: 4,
    borderRadius: 30,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.mint,
  },
  portrait: { width: 60, height: 60 },
  letter: { ...tight, fontFamily: fonts.heavy, fontSize: 26, color: colors.bottle },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 15, lineHeight: 20, color: colors.ink },
  far: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 19, color: colors.muted },
  state: {
    ...tight,
    marginTop: 8,
    marginBottom: 22,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 25,
    color: colors.muted,
  },
  sent: { ...tight, fontFamily: fonts.bold, fontSize: 19, lineHeight: 27, color: colors.bottle },
  foot: { paddingHorizontal: 16, paddingTop: 8 },
});
