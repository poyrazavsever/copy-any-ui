import { BigShoulders_900Black } from "@expo-google-fonts/big-shoulders/900Black";
import { Geist_400Regular } from "@expo-google-fonts/geist/400Regular";
import { Geist_600SemiBold } from "@expo-google-fonts/geist/600SemiBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { DROP } from "./data";
import { Drop } from "./drop";
import { Line } from "./line";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";
import { useLine } from "./use-line";

export type Page = "drop" | "line";

/** One jacket, made once. Choose a size, join the line, and pay when it is your turn. */
export default function ShellDrop({ start = "drop" }: { start?: Page }) {
  const [ready] = useFonts({ BigShoulders_900Black, Geist_400Regular, Geist_600SemiBold });
  const { page, way, go, back } = usePages<Page>("drop", start);
  const [color, setColor] = useState("mist");
  const [size, setSize] = useState("M");
  const line = useLine(start === "line");

  if (!ready) return <View style={styles.screen} />;

  const shell = DROP.colors.find((item) => item.id === color) ?? DROP.colors[0];

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "drop" && (
          <Drop
            shell={shell}
            size={size}
            phase={line.phase}
            closes={line.closes}
            onShell={setColor}
            onSize={setSize}
            onLine={() => {
              if (line.phase === "out" || line.phase === "late") line.join();
              go("line");
            }}
          />
        )}
        {page === "line" && (
          <Line
            phase={line.phase}
            ahead={line.ahead}
            held={line.held}
            shell={shell}
            size={size}
            onBuy={line.buy}
            onAgain={line.join}
            onBack={back}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.black },
});
