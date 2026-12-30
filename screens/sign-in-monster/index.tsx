import { Figtree_500Medium } from "@expo-google-fonts/figtree/500Medium";
import { Figtree_700Bold } from "@expo-google-fonts/figtree/700Bold";
import { Figtree_800ExtraBold } from "@expo-google-fonts/figtree/800ExtraBold";
import { useFonts } from "expo-font";
import { useRef, useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  type TextInputInstance,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Field } from "./field";
import { Monster, type Mood } from "./monster";
import { colors, fonts, tight } from "./theme";

/** The same form signs in and signs up; only the words change. */
const WORDS = {
  in: { title: "Sign in", done: "Welcome back", other: "New here? Make an account" },
  up: { title: "Make an account", done: "Nice to meet you", other: "Been here before? Sign in" },
};
const SHORTEST = 8;

const checkEmail = (email: string) => {
  if (!email.trim()) return "Type your email first";
  return /^\S+@\S+\.\S+$/.test(email.trim()) ? undefined : "That email is not complete";
};
const checkPassword = (password: string) => {
  if (!password) return "Type your password";
  return password.length < SHORTEST ? `Passwords have at least ${SHORTEST} characters` : undefined;
};

export default function SignInMonster() {
  const [ready] = useFonts({ Figtree_500Medium, Figtree_700Bold, Figtree_800ExtraBold });
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const passwordInput = useRef<TextInputInstance>(null);
  const emailInput = useRef<TextInputInstance>(null);
  const [mode, setMode] = useState<keyof typeof WORDS>("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [focus, setFocus] = useState<"email" | "password">();
  const [problems, setProblems] = useState<{ email?: string; password?: string }>({});
  const [mistakes, setMistakes] = useState(0);
  const [done, setDone] = useState(false);
  // The panel keeps its height when the form is gone, so the edge stays where it is.
  const [formHeight, setFormHeight] = useState(0);

  if (!ready) return <View style={styles.screen} />;

  const words = WORDS[mode];
  let mood: Mood = "waiting";
  if (done) mood = "happy";
  else if (focus === "email") mood = "reading";
  else if (focus === "password") mood = visible ? "peeking" : "hiding";

  const submit = () => {
    const found = { email: checkEmail(email), password: checkPassword(password) };
    setProblems(found);
    if (found.email || found.password) {
      setMistakes((count) => count + 1);
      (found.email ? emailInput : passwordInput).current?.focus();
      return;
    }
    // Ask your server here, and show its answer the same way.
    Keyboard.dismiss();
    setFocus(undefined);
    setDone(true);
  };

  const startAgain = () => {
    setDone(false);
    setPassword("");
    setVisible(false);
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <ScrollView
        bounces={false}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.page}
      >
        <Monster mood={mood} letters={email.length} mistakes={mistakes} top={insets.top + 6} />

        <View style={[styles.panel, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <Text
            role="heading"
            aria-live="polite"
            maxFontSizeMultiplier={1.2}
            style={[styles.title, { fontSize: Math.min(width * 0.105, 44) }]}
          >
            {done ? words.done : words.title}
          </Text>

          {done ? (
            <View style={[styles.done, { minHeight: formHeight }]}>
              <Text style={styles.note}>You are signed in as {email.trim()}.</Text>
              <Pressable
                role="button"
                onPress={startAgain}
                style={({ pressed }) => [styles.button, pressed && styles.pressed]}
              >
                <Text style={styles.buttonText}>Sign out</Text>
              </Pressable>
            </View>
          ) : (
            <View
              style={styles.form}
              onLayout={(event) => setFormHeight(event.nativeEvent.layout.height)}
            >
              <Field
                label="Email"
                problem={problems.email}
                inputRef={emailInput}
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  setProblems((now) => ({ ...now, email: undefined }));
                }}
                onFocus={() => setFocus("email")}
                onBlur={() => setFocus((now) => (now === "email" ? undefined : now))}
                onSubmitEditing={() => passwordInput.current?.focus()}
                submitBehavior="submit"
                returnKeyType="next"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                keyboardType="email-address"
                textContentType="username"
              />
              <Field
                label="Password"
                problem={problems.password}
                inputRef={passwordInput}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  setProblems((now) => ({ ...now, password: undefined }));
                }}
                onFocus={() => setFocus("password")}
                onBlur={() => setFocus((now) => (now === "password" ? undefined : now))}
                onSubmitEditing={submit}
                submitBehavior="submit"
                returnKeyType="go"
                secureTextEntry={!visible}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete={mode === "in" ? "current-password" : "new-password"}
                textContentType={mode === "in" ? "password" : "newPassword"}
              >
                <Pressable
                  role="button"
                  aria-label={visible ? "Hide password" : "Show password"}
                  onPress={() => {
                    setVisible(!visible);
                    passwordInput.current?.focus();
                  }}
                  style={styles.show}
                >
                  <Text maxFontSizeMultiplier={1.4} style={styles.link}>
                    {visible ? "Hide" : "Show"}
                  </Text>
                </Pressable>
              </Field>
              <Pressable
                role="button"
                onPress={submit}
                style={({ pressed }) => [styles.button, pressed && styles.pressed]}
              >
                <Text style={styles.buttonText}>{words.title}</Text>
              </Pressable>
              <Pressable
                role="button"
                onPress={() => {
                  setMode(mode === "in" ? "up" : "in");
                  setProblems({});
                }}
                style={styles.other}
              >
                <Text style={styles.link}>{words.other}</Text>
              </Pressable>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  page: { flexGrow: 1 },
  panel: { paddingHorizontal: 24, paddingTop: 20, backgroundColor: colors.panel },
  title: { ...tight, fontFamily: fonts.display, letterSpacing: -1.2, color: colors.ink },
  form: { gap: 14, paddingTop: 12 },
  done: { justifyContent: "space-between", paddingTop: 8, paddingBottom: 12 },
  note: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 26, color: colors.muted },
  show: { minWidth: 64, minHeight: 50, alignItems: "center", justifyContent: "center" },
  link: { ...tight, fontFamily: fonts.bold, fontSize: 16, lineHeight: 22, color: colors.ink },
  button: {
    minHeight: 56,
    marginTop: 4,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.button,
    borderRadius: 14,
  },
  pressed: { opacity: 0.8 },
  buttonText: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 24,
    color: colors.onButton,
  },
  other: { minHeight: 44, marginTop: -8, alignItems: "center", justifyContent: "center" },
});
