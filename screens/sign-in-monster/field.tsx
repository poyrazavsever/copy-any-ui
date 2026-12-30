import type { ReactNode, Ref } from "react";
import { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  type TextInputInstance,
  type TextInputProps,
  View,
} from "react-native";
import { colors, fonts, tight } from "./theme";

type Props = TextInputProps & {
  label: string;
  /** Said in place of the label, so nothing below it moves. */
  problem?: string;
  inputRef: Ref<TextInputInstance>;
  children?: ReactNode;
};

export function Field({ label, problem, inputRef, children, onFocus, onBlur, ...input }: Props) {
  const [focused, setFocused] = useState(false);
  const edge = problem ? colors.wrong : focused ? colors.ink : colors.line;

  return (
    <View>
      <Text aria-live="polite" style={[styles.label, problem ? styles.wrong : undefined]}>
        {problem ?? label}
      </Text>
      <View style={[styles.box, { borderColor: edge }]}>
        <TextInput
          ref={inputRef}
          aria-label={problem ? `${label}. ${problem}` : label}
          maxFontSizeMultiplier={1.4}
          selectionColor={colors.ink}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={styles.input}
          {...input}
        />
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { ...tight, fontFamily: fonts.bold, fontSize: 15, lineHeight: 20, color: colors.ink },
  wrong: { color: colors.wrong },
  box: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 54,
    marginTop: 6,
    backgroundColor: colors.field,
    borderWidth: 2,
    borderRadius: 14,
  },
  input: {
    ...tight,
    flex: 1,
    minWidth: 0,
    minHeight: 50,
    paddingHorizontal: 14,
    paddingVertical: 8,
    fontFamily: fonts.body,
    fontSize: 17,
    color: colors.ink,
    outlineStyle: "solid",
    outlineWidth: 0,
  },
});
