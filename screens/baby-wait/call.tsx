import { Phone, X } from "lucide-react-native";
import { useState } from "react";
import { Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SAMPLE } from "./data";
import { Title } from "./parts";
import { colors, fonts, tight } from "./theme";

/** Have these words checked by your own maternity service before you ship them. */
const REASONS = [
  "Any bleeding",
  "Strong pain, or pain that does not stop",
  "Fewer movements than usual, or different ones",
  "Waters breaking, or leaking fluid",
  "A bad headache, blurred sight or sudden swelling",
];

/** When to ring, and the button that does it. Says nothing about what a sign may mean. */
export function CallSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  const [failed, setFailed] = useState(false);

  const ring = () => {
    setFailed(false);
    // A tablet has no phone: then the number stays on the screen to be dialled by hand.
    Linking.openURL(`tel:${SAMPLE.midwife.replaceAll(" ", "")}`).catch(() => setFailed(true));
  };

  return (
    <Modal
      visible={open}
      transparent
      animationType={still ? "none" : "slide"}
      onRequestClose={onClose}
    >
      <View style={[styles.page, { paddingTop: insets.top + 8 }]}>
        <Pressable
          role="button"
          aria-label="Close"
          onPress={onClose}
          style={({ pressed }) => [styles.close, pressed && { opacity: 0.5 }]}
        >
          <X size={26} strokeWidth={1.9} color={colors.plum} />
        </Pressable>
        <ScrollView contentContainerStyle={styles.inside} showsVerticalScrollIndicator={false}>
          <Title text="Call your midwife now, day or night, for" />
          <View style={styles.list}>
            {REASONS.map((reason) => (
              <Text key={reason} style={styles.reason}>
                {reason}
              </Text>
            ))}
          </View>
          <Text style={styles.note}>
            Or if anything worries you. Cannot get through, or it is an emergency? Call an ambulance
            or go to the hospital.
          </Text>
        </ScrollView>
        <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <Pressable
            role="button"
            aria-label={`Call your midwife, ${SAMPLE.midwife}`}
            onPress={ring}
            style={({ pressed }) => [
              styles.button,
              pressed && { backgroundColor: colors.greenDeep },
            ]}
          >
            <Phone size={22} strokeWidth={2} color={colors.plum} />
            <Text maxFontSizeMultiplier={1.25} style={styles.buttonText}>
              Call {SAMPLE.midwife}
            </Text>
          </Pressable>
          {failed && (
            <Text aria-live="polite" style={styles.note}>
              This device cannot make calls. Dial the number on a phone.
            </Text>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  close: { width: 48, height: 48, marginLeft: 13, alignItems: "center", justifyContent: "center" },
  inside: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 8, paddingBottom: 20 },
  list: { marginTop: 22, marginBottom: 20 },
  reason: {
    ...tight,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 25,
    color: colors.plum,
  },
  note: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.muted },
  foot: { gap: 10, paddingHorizontal: 24, paddingTop: 10 },
  button: {
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    borderRadius: 18,
    backgroundColor: colors.green,
  },
  buttonText: { ...tight, fontFamily: fonts.bold, fontSize: 19, color: colors.plum },
});
