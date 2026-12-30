import { Epilogue_500Medium } from "@expo-google-fonts/epilogue/500Medium";
import { Epilogue_700Bold } from "@expo-google-fonts/epilogue/700Bold";
import { Epilogue_900Black } from "@expo-google-fonts/epilogue/900Black";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { FIRST } from "./data";
import { Make } from "./make";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";
import { Yours } from "./yours";

export type Page = "make" | "yours";

/** Design a cap: colour, cloth and a short word. Then see it finished and order it in your size. */
export default function CapLab({ start = "make" }: { start?: Page }) {
  const [ready] = useFonts({ Epilogue_500Medium, Epilogue_700Bold, Epilogue_900Black });
  const { page, way, go, back } = usePages<Page>("make", start);
  const [design, setDesign] = useState(FIRST);

  if (!ready) return <View style={styles.screen} />;

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "make" && (
          <Make
            design={design}
            onChange={(part) => setDesign({ ...design, ...part })}
            onFinish={() => go("yours")}
          />
        )}
        {page === "yours" && (
          <Yours
            design={design}
            onSize={(size) => setDesign({ ...design, size })}
            onAgain={() => {
              setDesign(FIRST);
              back();
            }}
            onBack={back}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.night },
});
