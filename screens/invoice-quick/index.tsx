import { Geist_400Regular } from "@expo-google-fonts/geist/400Regular";
import { Geist_600SemiBold } from "@expo-google-fonts/geist/600SemiBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { bill, DRAFT, EMPTY, INVOICES, type State, TODAY } from "./data";
import { Money } from "./money";
import { PageTurn, usePages } from "./pages";
import { Sent } from "./sent";
import { colors } from "./theme";
import { Write } from "./write";

export type Page = "money" | "write" | "sent";

/** See what is owed, write an invoice on the paper itself, and remind the one who forgot. */
export default function InvoiceQuick({ start = "money" }: { start?: Page }) {
  const [ready] = useFonts({ Geist_400Regular, Geist_600SemiBold });
  const { page, way, go, back } = usePages<Page>("money", start);
  const [invoices, setInvoices] = useState(INVOICES);
  const [draft, setDraft] = useState(DRAFT);
  const [picked, setPicked] = useState<State | null>(null);
  const [openId, setOpenId] = useState(INVOICES[0]?.id ?? 0);
  if (!ready) return <View style={styles.screen} />;

  const next = Math.max(0, ...invoices.map((one) => one.id)) + 1;
  const open = invoices.find((one) => one.id === openId);

  const send = () => {
    const { client, days, lines } = draft;
    const sum = bill(lines).total;
    setInvoices([
      { id: next, client: client.trim(), sum, days, step: 0, when: [TODAY] },
      ...invoices,
    ]);
    setDraft(EMPTY);
    setPicked(null);
    setOpenId(next);
    go("sent", true);
  };
  const reach = (step: 2 | 3) =>
    setInvoices(
      invoices.map((one) => {
        if (one.id !== openId) return one;
        // A stop that was jumped over keeps an empty day.
        const when = [0, 1, 2, 3].slice(0, step).map((index) => one.when[index] ?? "");
        return { ...one, step, when: [...when, TODAY] };
      }),
    );

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "money" && (
          <Money
            invoices={invoices}
            picked={picked}
            onPick={setPicked}
            onOpen={(id) => {
              setOpenId(id);
              go("sent");
            }}
            onNew={() => go("write")}
          />
        )}
        {page === "write" && (
          <Write id={next} draft={draft} onChange={setDraft} onSend={send} onBack={back} />
        )}
        {page === "sent" && open && (
          <Sent invoice={open} onRemind={() => reach(2)} onPaid={() => reach(3)} onBack={back} />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.page },
});
