import { X } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  BackHandler,
  KeyboardAvoidingView,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Animated, { FadeIn, SlideInDown, useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Job } from "./data";
import { Main } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { job: Job; onSend: () => void; onClose: () => void };

/** What goes out, one line of your own if you like, and Send. */
export function Apply({ job, onSend, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  const [line, setLine] = useState("");

  useEffect(() => {
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      onClose();
      return true;
    });
    return () => listener.remove();
  }, [onClose]);

  return (
    <KeyboardAvoidingView aria-modal behavior="padding" style={StyleSheet.absoluteFill}>
      <Animated.View
        entering={still ? undefined : FadeIn.duration(200)}
        style={[StyleSheet.absoluteFill, styles.shade]}
      >
        <Pressable
          role="button"
          aria-label="Close and do not send"
          onPress={onClose}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
      <Animated.View
        entering={still ? undefined : SlideInDown.duration(320)}
        style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 12) }]}
      >
        <View style={styles.head}>
          <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
            To {job.employer}
          </Text>
          <Pressable
            role="button"
            aria-label="Close"
            onPress={onClose}
            style={({ pressed }) => [styles.close, pressed && { opacity: 0.5 }]}
          >
            <X size={24} strokeWidth={2.2} color={colors.ink} />
          </Pressable>
        </View>
        <Text style={styles.text}>
          They get your name, your phone number and your last three jobs.
        </Text>
        <TextInput
          aria-label="A line from you"
          value={line}
          onChangeText={setLine}
          multiline
          placeholder="Add a line, if you like"
          placeholderTextColor={colors.muted}
          maxFontSizeMultiplier={1.4}
          style={styles.input}
        />
        <Main label="Send" onPress={onSend} />
      </Animated.View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  shade: { backgroundColor: "rgba(21,33,27,0.5)" },
  sheet: {
    marginTop: "auto",
    paddingHorizontal: 20,
    paddingTop: 16,
    backgroundColor: colors.white,
  },
  head: { flexDirection: "row", alignItems: "center" },
  title: {
    ...tight,
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 24,
    lineHeight: 32,
    letterSpacing: -0.8,
    color: colors.ink,
  },
  close: {
    width: 48,
    height: 48,
    marginRight: -12,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    ...tight,
    marginTop: 4,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 24,
    color: colors.muted,
  },
  input: {
    ...tight,
    minHeight: 92,
    marginVertical: 16,
    padding: 14,
    borderRadius: 4,
    backgroundColor: colors.fog,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 24,
    textAlignVertical: "top",
    color: colors.ink,
  },
});
