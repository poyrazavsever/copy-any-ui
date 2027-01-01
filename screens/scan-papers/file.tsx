import { ArrowLeft, Check } from "lucide-react-native";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BILL, FOLDERS, type Page, scanner } from "./data";
import { Fan } from "./fan";
import { Button } from "./parts";
import { colors, fonts, tight } from "./theme";

/** The pages as one file: what to call it, where it goes, and what was found in it. */
export function FilePage({ pages, onBack }: { pages: Page[]; onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const bill = pages.some((one) => one.kind === "bill");
  const [name, setName] = useState(bill ? BILL.name : `Letter from ${BILL.from}`);
  const [folder, setFolder] = useState("Home");
  const [remind, setRemind] = useState(true);
  const [sent, setSent] = useState(false);
  const count = pages.length === 1 ? "1 page" : `${pages.length} pages`;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.page}
    >
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 20 }}>
        <View style={[styles.desk, { paddingTop: insets.top + 6 }]}>
          <Pressable
            role="button"
            aria-label="Back to the pages"
            onPress={onBack}
            style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
          >
            <ArrowLeft size={24} strokeWidth={2} color={colors.ink} />
          </Pressable>
          <Fan pages={pages.slice(0, 3)} closed={sent} />
        </View>
        <View style={styles.body}>
          <TextInput
            aria-label="Name of the file"
            value={name}
            onChangeText={(next) => {
              setName(next);
              setSent(false);
            }}
            maxFontSizeMultiplier={1.15}
            selectionColor={colors.green}
            style={styles.name}
          />
          <View role="radiogroup" aria-label="Folder" style={styles.folders}>
            {FOLDERS.map((one) => (
              <Pressable
                key={one}
                role="radio"
                aria-checked={one === folder}
                aria-label={one}
                onPress={() => setFolder(one)}
                style={[styles.folder, one === folder && { backgroundColor: colors.ink }]}
              >
                <Text
                  maxFontSizeMultiplier={1.15}
                  style={[styles.folderWord, one === folder && { color: colors.paper }]}
                >
                  {one}
                </Text>
              </Pressable>
            ))}
          </View>
          {bill ? (
            <View style={styles.found}>
              <Text maxFontSizeMultiplier={1.1} style={styles.amount}>
                {BILL.amount}
              </Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.due}>
                {`To ${BILL.from}, pay by ${BILL.payBy}`}
              </Text>
              <Pressable
                role="switch"
                aria-checked={remind}
                aria-label={`Remind me on ${BILL.remind}`}
                onPress={() => setRemind(!remind)}
                style={styles.remind}
              >
                <View style={{ flex: 1 }}>
                  <Text maxFontSizeMultiplier={1.2} style={styles.remindWord}>
                    Remind me
                  </Text>
                  <Text maxFontSizeMultiplier={1.2} style={styles.due}>
                    {BILL.remind}
                  </Text>
                </View>
                <View
                  style={[
                    styles.box,
                    remind && { backgroundColor: colors.green, borderColor: colors.green },
                  ]}
                >
                  {remind && <Check size={20} strokeWidth={3} color={colors.paper} />}
                </View>
              </Pressable>
            </View>
          ) : (
            <Text maxFontSizeMultiplier={1.3} style={[styles.due, { marginTop: 28 }]}>
              Nothing to pay in these pages.
            </Text>
          )}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) + 4 }]}>
        <Button
          word={sent ? `Sent, ${count} in one file` : `Send ${count} as one file`}
          off={sent || !name.trim()}
          onPress={() => {
            scanner.send(name.trim(), pages);
            setSent(true);
          }}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  desk: { backgroundColor: colors.desk },
  back: { width: 60, height: 48, paddingLeft: 20, justifyContent: "center" },
  body: { paddingHorizontal: 20 },
  name: {
    ...tight,
    minHeight: 64,
    marginTop: 12,
    paddingVertical: 8,
    fontFamily: fonts.strong,
    fontSize: 27,
    letterSpacing: -0.6,
    color: colors.ink,
    borderBottomWidth: 2,
    borderColor: colors.ink,
  },
  folders: { flexDirection: "row", gap: 8, marginTop: 14 },
  folder: {
    minHeight: 46,
    justifyContent: "center",
    paddingHorizontal: 18,
    backgroundColor: colors.desk,
    borderRadius: 6,
  },
  folderWord: { ...tight, fontFamily: fonts.medium, fontSize: 16, color: colors.ink },
  found: { marginTop: 26 },
  amount: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 52,
    lineHeight: 60,
    letterSpacing: -2,
    color: colors.green,
  },
  due: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.muted },
  remind: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
    borderTopWidth: 1,
    borderColor: colors.desk,
  },
  remindWord: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 17,
    lineHeight: 24,
    color: colors.ink,
  },
  box: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.muted,
    borderRadius: 6,
  },
  foot: { flexDirection: "row", paddingTop: 8, paddingHorizontal: 20 },
});
