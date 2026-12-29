"use client";

import type { CSSProperties } from "react";
import { DOMAIN_YEAR, hostOf } from "./data";
import s from "./saas-website-shop.module.css";
import { useShop } from "./store";

const BOX = "hello@";

export function Address() {
  const { name } = useShop();
  const host = `${hostOf(name)}.example`;
  const size = { "--host": host.length, "--whole": host.length + BOX.length } as CSSProperties;
  return (
    <section className={s.address} id="address" aria-labelledby="address-title">
      <h2 id="address-title">One address, two uses</h2>
      <div className={s.parts} style={size}>
        <div>
          <p className={s.part}>{BOX}</p>
          <h3>The mailbox</h3>
          <p>Post to this name lands in the email app you already use.</p>
        </div>
        <div>
          <p className={s.part}>{host}</p>
          <h3>The domain</h3>
          <p>
            People type it to find your site. Yours ends in .com, .co.uk or whatever is free, and it
            is registered to you, not to us.
          </p>
        </div>
      </div>
      <dl className={s.facts}>
        <div>
          <dt>What it costs</dt>
          <dd>The first year is included. After that £{DOMAIN_YEAR} a year, with either plan.</dd>
        </div>
        <div>
          <dt>You already have one</dt>
          <dd>Keep it. We point it at the new site with you, and your email stays where it is.</dd>
        </div>
        <div>
          <dt>How long it takes</dt>
          <dd>
            Often under an hour, sometimes a day or more. Until then your site is live on a free
            address of ours.
          </dd>
        </div>
      </dl>
    </section>
  );
}
