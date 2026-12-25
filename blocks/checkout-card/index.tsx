import { Parkinsans, Reddit_Mono } from "next/font/google";
import { Checkout } from "./checkout";
import s from "./checkout-card.module.css";

const sans = Parkinsans({ subsets: ["latin"], variable: "--font-pay" });
const mono = Reddit_Mono({ subsets: ["latin"], variable: "--font-till" });

/*
 * A demo of a checkout, not a payment form. Nothing typed here is stored or sent, and numbers that could
 * be a real card are refused. To take real money, put your payment provider's own fields in its place.
 */
export default function CheckoutCardPage() {
  return (
    <main className={`${s.root} ${sans.variable} ${mono.variable}`}>
      <Checkout />
    </main>
  );
}
