"use client";

import s from "./kids-shoes.module.css";
import { ShoeArt } from "./shoe-art";
import { REPAIRS, shoeById, USED } from "./shoes";
import { useShop } from "./state";

export function SecondLife() {
  const { held, toggle } = useShop();
  return (
    <section className={s.second} id="repair" aria-labelledby="second-title">
      <div className={s.repair}>
        <h2 id="second-title">Mend it, or pass it on</h2>
        <table>
          <caption>Repairs, any make of shoe</caption>
          <tbody>
            {REPAIRS.map((r) => (
              <tr key={r.job}>
                <th scope="row">
                  {r.job}
                  <span>{r.detail}</span>
                </th>
                <td>{r.wait}</td>
                <td>£{r.price}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={s.used}>
        <h3>The hand-me-down shelf</h3>
        <p>
          Outgrown, not worn out. We only take pairs with a level sole, clean them and put in a new
          insole. Bring yours and get £5 off the next size.
        </p>
        <ul>
          {USED.map((u) => {
            const shoe = shoeById(u.id);
            const key = `used-${u.id}`;
            const isHeld = held.some((x) => x.key === key);
            return (
              <li key={key}>
                <ShoeArt id={u.id} colour={shoe.colours[u.colour]} />
                <div>
                  <p>
                    <b>
                      {shoe.name}, EU {u.size}
                    </b>
                    <span>{u.story}</span>
                  </p>
                  <b>£{u.price}</b>
                  <button
                    type="button"
                    aria-pressed={isHeld}
                    aria-label={`Hold ${shoe.name}, EU ${u.size}`}
                    onClick={() =>
                      toggle({ key, id: u.id, colour: u.colour, size: u.size, price: u.price })
                    }
                  >
                    {isHeld ? "On hold" : "Hold it"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
