import { X } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Code, CURRENCIES, find } from "./data";
import { rate } from "./money";
import { Arrive } from "./parts";
import { fonts, GROUND, tight } from "./theme";

type PickerProps = {
  now: Code;
  /** The currency of the other half. Picking it makes the two change places. */
  other: Code;
  onPick: (code: Code) => void;
  onClose: () => void;
};

/** Every other currency as a band in its own colour. */
export function Picker({ now, other, onPick, onClose }: PickerProps) {
  const insets = useSafeAreaInsets();
  const bands = CURRENCIES.filter(({ code }) => code !== now);
  const { ground, ink } = GROUND[now];
  return (
    <View aria-modal style={styles.cover}>
      <Arrive fill y={40}>
        <ScrollView
          bounces={false}
          style={{ backgroundColor: GROUND[bands[bands.length - 1].code].ground }}
          contentContainerStyle={styles.page}
        >
          <View style={[styles.head, { backgroundColor: ground, paddingTop: insets.top + 12 }]}>
            <Text role="heading" maxFontSizeMultiplier={1.3} style={[styles.title, { color: ink }]}>
              {`Change ${find(now).name.toLowerCase()} to`}
            </Text>
            <Pressable
              role="button"
              aria-label="Close"
              onPress={onClose}
              style={({ pressed }) => [styles.close, pressed && { opacity: 0.6 }]}
            >
              <X size={28} color={ink} strokeWidth={2.4} />
            </Pressable>
          </View>
          {bands.map(({ code, name, country }, at) => {
            const note = code === other ? "On the other half, they change places" : rate(now, code);
            return (
              <Pressable
                key={code}
                role="button"
                aria-label={`${name}, ${country}. ${note}`}
                onPress={() => onPick(code)}
                style={({ pressed }) => [
                  styles.band,
                  { backgroundColor: GROUND[code].ground },
                  at === bands.length - 1 && { paddingBottom: insets.bottom + 20 },
                  pressed && { opacity: 0.85 },
                ]}
              >
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[styles.name, { color: GROUND[code].ink }]}
                >
                  {name}
                </Text>
                <Text
                  maxFontSizeMultiplier={1.4}
                  style={[styles.note, { color: GROUND[code].ink }]}
                >
                  {`${country}. ${note}`}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </Arrive>
    </View>
  );
}

const styles = StyleSheet.create({
  cover: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, zIndex: 2 },
  page: { flexGrow: 1 },
  head: { flexDirection: "row", paddingLeft: 20, paddingRight: 8, paddingBottom: 28 },
  title: { ...tight, flex: 1, paddingTop: 8, fontFamily: fonts.bold, fontSize: 24 },
  close: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  band: { flexGrow: 1, justifyContent: "flex-end", padding: 20, minHeight: 130 },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 58, letterSpacing: -1.5 },
  note: { ...tight, marginTop: 4, fontFamily: fonts.body, fontSize: 16, lineHeight: 21 },
});
