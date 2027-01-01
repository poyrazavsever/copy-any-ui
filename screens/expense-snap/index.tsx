import { IBMPlexSans_400Regular } from "@expo-google-fonts/ibm-plex-sans/400Regular";
import { IBMPlexSans_500Medium } from "@expo-google-fonts/ibm-plex-sans/500Medium";
import { IBMPlexSans_600SemiBold } from "@expo-google-fonts/ibm-plex-sans/600SemiBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { PAPERS, RECEIPTS, type Receipt } from "./data";
import { Send } from "./send";
import { Snap } from "./snap";
import { colors } from "./theme";
import { PageTurn, usePages } from "./trail";
import { Trip } from "./trip";

export type Page = "trip" | "snap" | "send";

/** Snap a receipt, check what was read, hang it on its day, and send the whole trip to the office. */
export default function ExpenseSnap({ start = "trip" }: { start?: Page }) {
  const [ready] = useFonts({
    IBMPlexSans_400Regular,
    IBMPlexSans_500Medium,
    IBMPlexSans_600SemiBold,
  });
  const { page, way, go, back } = usePages<Page>("trip", start);
  const [receipts, setReceipts] = useState(RECEIPTS);
  /** The receipt on the snap page; id 0 is a new one. */
  const [paper, setPaper] = useState<Receipt>(PAPERS[0] as Receipt);
  const [snapped, setSnapped] = useState(0);
  /** The slip that has just been hung up and still has to roll out. */
  const [fresh, setFresh] = useState(-1);
  const [sent, setSent] = useState(false);
  if (!ready) return <View style={styles.screen} />;

  const open = (receipt: Receipt) => {
    setPaper(receipt);
    setFresh(-1);
    go("snap");
  };
  const keep = (receipt: Receipt) => {
    const id = receipt.id || 100 + snapped;
    const done = { ...receipt, id, missing: false };
    setReceipts(
      receipt.id ? receipts.map((one) => (one.id === id ? done : one)) : [...receipts, done],
    );
    if (!receipt.id) setSnapped(snapped + 1);
    setFresh(id);
    setSent(false);
    go("trip");
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "trip" && (
          <Trip
            receipts={receipts}
            fresh={fresh}
            onOpen={open}
            onSnap={() => open(PAPERS[snapped % PAPERS.length] as Receipt)}
            onSend={() => go("send")}
          />
        )}
        {page === "snap" && (
          <Snap
            paper={paper}
            // A paper that is new or missing still has to be held in front of the camera.
            taken={start === "snap" ? true : paper.id > 0 && !paper.missing}
            onKeep={keep}
            onBack={back}
          />
        )}
        {page === "send" && (
          <Send receipts={receipts} sent={sent} onSent={setSent} onSnap={open} onBack={back} />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.violet },
});
