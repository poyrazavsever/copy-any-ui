import { ArrowLeft } from "lucide-react-native";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { dollars, type Seat } from "./data";
import { MainButton, RoundButton, Stepper } from "./parts";
import { Room } from "./room";
import { colors, fonts, tight } from "./theme";

type Props = {
  seat: Seat;
  count: number;
  isSaved: boolean;
  onCount: (count: number) => void;
  onSave: () => void;
  onSaved: () => void;
  onBack: () => void;
};

export function Chair({ seat, count, isSaved, onCount, onSave, onSaved, onBack }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <Room key={seat.id} seat={seat} top={insets.top + 36} />
        <View style={styles.body}>
          <View style={styles.row}>
            <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.name}>
              {seat.name}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.name}>
              {dollars(seat.price)}
            </Text>
          </View>
          <Text maxFontSizeMultiplier={1.4} style={styles.about}>
            {seat.about}
          </Text>
        </View>
      </ScrollView>
      <View style={[styles.back, { top: insets.top + 2 }]}>
        <RoundButton label="Back" onPress={onBack}>
          <ArrowLeft size={26} color={colors.ink} />
        </RoundButton>
      </View>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) + 4 }]}>
        <Stepper name={seat.name} count={count} least={1} onCount={onCount} />
        <View style={{ flex: 1 }}>
          <MainButton
            label={isSaved ? "Saved. See list" : `Save, ${dollars(seat.price * count)}`}
            onPress={isSaved ? onSaved : onSave}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  back: { position: "absolute", left: 8 },
  body: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 10 },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  name: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 36,
    lineHeight: 42,
    letterSpacing: -1,
    color: colors.ink,
  },
  about: {
    ...tight,
    marginTop: 4,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: colors.muted,
  },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingLeft: 8,
    paddingRight: 20,
    paddingTop: 10,
  },
});
