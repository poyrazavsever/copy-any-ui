import { Instrument_Sans } from "next/font/google";
import { type Service, ServiceList } from "./service-list";
import s from "./services.module.css";

const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-services" });

// Photos: Unsplash, free licence. The photo ids are with the credits.

const services: Service[] = [
  {
    name: "Full interiors",
    text: "One team from the first walk-through to the last lamp. You approve a full plan, with prices, before anything is ordered.",
    parts: ["Floor plans", "Furniture", "Lighting"],
    photo: "/blocks/services/interior.webp",
    alt: "Living room with a grey sofa, a low timber table and a brass arc lamp",
  },
  {
    name: "Kitchens",
    text: "Drawn around how you cook, then built by two joiners we have worked with for eleven years.",
    parts: ["Joinery", "Stone", "Appliances"],
    photo: "/blocks/services/kitchen.webp",
    alt: "White kitchen island with four oak stools under black pendant lamps",
  },
  {
    name: "Stairs and lofts",
    text: "We open up the top of the house, bring daylight down through it, and make the climb worth it.",
    parts: ["Structure", "Oak treads", "Rooflights"],
    photo: "/blocks/services/stairs.webp",
    alt: "Open oak staircase with a black steel rail in a bright hallway",
  },
  {
    name: "Extensions",
    text: "More room without losing the garden. We handle drawings, permits and the build, usually within eight months.",
    parts: ["Permits", "Glazing", "Garden link"],
    photo: "/blocks/services/extension.webp",
    alt: "Timber-clad house extension glowing at dusk beside a tall tree",
  },
];

export default function ServicesSection() {
  return (
    <section className={`${s.root} ${sans.variable}`}>
      <div className={s.inner}>
        <h2 className={s.heading}>Services</h2>
        <ServiceList services={services} />
      </div>
    </section>
  );
}
