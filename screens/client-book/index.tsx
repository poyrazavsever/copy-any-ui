import { Geist_400Regular } from "@expo-google-fonts/geist/400Regular";
import { Geist_500Medium } from "@expo-google-fonts/geist/500Medium";
import { Geist_600SemiBold } from "@expo-google-fonts/geist/600SemiBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { ClientPage } from "./client";
import { CLIENTS, type Client, type ClientId, MEETINGS, type StageId, TODAY } from "./data";
import { Deals } from "./deals";
import { Month } from "./month";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";

export type Page = "month" | "deals" | "client";

/** Clients for someone who works alone: whom you meet, what it is worth, and what comes next. */
export default function ClientBook({ start = "month" }: { start?: Page }) {
  const [ready] = useFonts({ Geist_400Regular, Geist_500Medium, Geist_600SemiBold });
  const { page, way, go, back } = usePages<Page>("month", start);
  const [clients, setClients] = useState(CLIENTS);
  const [day, setDay] = useState(TODAY);
  const [openStage, setOpenStage] = useState<StageId | undefined>("talking");
  const [openClient, setOpenClient] = useState<ClientId>("anna");

  if (!ready) return <View style={styles.screen} />;

  const client = clients.find((other) => other.id === openClient);
  const show = (id: ClientId) => {
    setOpenClient(id);
    go("client");
  };
  const change = (part: Partial<Client>) => {
    setClients(clients.map((other) => (other.id === openClient ? { ...other, ...part } : other)));
    // The deals page opens where the deal has gone.
    if (part.stage) setOpenStage(part.stage);
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "month" && (
          <Month day={day} clients={clients} onDay={setDay} onClient={show} onTab={go} />
        )}
        {page === "deals" && (
          <Deals
            clients={clients}
            open={openStage}
            onOpen={setOpenStage}
            onClient={show}
            onTab={go}
          />
        )}
        {page === "client" && client && (
          <ClientPage
            client={client}
            meeting={MEETINGS.find((m) => m.client === client.id && m.day >= TODAY)}
            onChange={change}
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
