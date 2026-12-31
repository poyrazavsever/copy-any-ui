import { AlbertSans_400Regular } from "@expo-google-fonts/albert-sans/400Regular";
import { AlbertSans_500Medium } from "@expo-google-fonts/albert-sans/500Medium";
import { AlbertSans_600SemiBold } from "@expo-google-fonts/albert-sans/600SemiBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Booked } from "./booked";
import { doctorOf, nextVisit, PICKED, type Slot, VISITS } from "./data";
import { DoctorPage } from "./doctor";
import { Home } from "./home";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";

export type Page = "home" | "doctor" | "booked";

/** Doctor appointments: your next visit, a doctor with free hours, and the slip for the visit. */
export default function DoctorVisit({ start = "home" }: { start?: Page }) {
  const [ready] = useFonts({
    AlbertSans_400Regular,
    AlbertSans_500Medium,
    AlbertSans_600SemiBold,
  });
  const { page, way, go } = usePages<Page>("home", start);
  const [visits, setVisits] = useState(VISITS);
  const [open, setOpen] = useState(start === "doctor" ? PICKED.doctor : nextVisit(VISITS));

  if (!ready) return <View style={styles.screen} />;

  const doctor = doctorOf(open ?? "");
  const visit = open ? visits[open] : undefined;

  const book = (id: string, slot: Slot) => {
    setVisits({ ...visits, [id]: slot });
    go("booked");
  };
  const cancel = (id: string) => {
    setVisits(Object.fromEntries(Object.entries(visits).filter(([one]) => one !== id)));
    go("home");
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "home" && (
          <Home
            visits={visits}
            onOpen={(id) => {
              setOpen(id);
              go(visits[id] ? "booked" : "doctor");
            }}
          />
        )}
        {page === "doctor" && doctor && (
          <DoctorPage
            doctor={doctor}
            visit={visit}
            first={start === "doctor" && !visit ? PICKED.slot : visit}
            onBook={(slot) => book(doctor.id, slot)}
            onBack={() => go(visit ? "booked" : "home")}
          />
        )}
        {page === "booked" && doctor && visit && (
          <Booked
            doctor={doctor}
            visit={visit}
            print={way === 1}
            onMove={() => go("doctor")}
            onCancel={() => cancel(doctor.id)}
            onBack={() => go("home")}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.paper },
});
