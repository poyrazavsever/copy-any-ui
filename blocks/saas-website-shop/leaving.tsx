"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { hostOf } from "./data";
import s from "./saas-website-shop.module.css";
import { useShop } from "./store";

const FILES: [file: string, what: string][] = [
  ["pages.zip", "Every page as plain HTML that any web host can put online"],
  ["photos.zip", "Your photos in the size you uploaded them"],
  ["orders.csv", "Every order and booking, with dates"],
  ["domain.txt", "The code that moves your domain to another company"],
];

const cell = (text: string) => `"${text.replace(/"/g, '""')}"`;

export function Leaving() {
  const { name, lines } = useShop();
  const [saved, setSaved] = useState(false);

  function save() {
    const rows = lines.map((x) => `${cell(x.name)},${(x.pence / 100).toFixed(2)}`);
    const text = `\ufeff${["name,price", ...rows].join("\r\n")}\r\n`;
    const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${hostOf(name)}-prices.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    setSaved(true);
  }

  return (
    <section className={s.leaving} id="leaving" aria-labelledby="leaving-title">
      <div className={s.folder}>
        <div>
          <h2 id="leaving-title">Leave whenever, take it all</h2>
          <p>
            One button in your account packs everything into this folder. No fee, and nobody rings
            to talk you out of it.
          </p>
        </div>
        <ul>
          <li>
            <div>
              <b>prices.csv</b>
              <span>Your list, for any spreadsheet. Try it with the one from this page</span>
            </div>
            <button type="button" className={s.white} onClick={save}>
              <Download size={19} aria-hidden="true" />
              {saved ? "Saved" : "Download"}
            </button>
          </li>
          {FILES.map(([file, what]) => (
            <li key={file}>
              <div>
                <b>{file}</b>
                <span>{what}</span>
              </div>
            </li>
          ))}
        </ul>
        <p className={s.hidden} role="status">
          {saved ? "The price list was saved to your downloads." : ""}
        </p>
      </div>
    </section>
  );
}
