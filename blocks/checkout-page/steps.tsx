import type { ReactNode } from "react";
import s from "./checkout-page.module.css";
import {
  address,
  arrival,
  deliveries,
  type Field,
  type Order,
  points,
  pounds,
  type Step,
  testCard,
  writeDate,
} from "./data";

export type Wrong = Partial<Record<Field, string>>;
type Change = (part: Partial<Order>) => void;
type Props = { order: Order; wrong: Wrong; onChange: Change };

function Text({
  field,
  label,
  order,
  wrong,
  onChange,
  ...rest
}: Props & {
  field: Field;
  label: string;
  type?: string;
  inputMode?: "numeric" | "email";
  autoComplete?: string;
  placeholder?: string;
  maxLength?: number;
}) {
  const text = wrong[field];
  return (
    <label className={s.field} data-field={field}>
      <span>{label}</span>
      <input
        {...rest}
        id={`checkout-${field}`}
        value={order[field]}
        aria-invalid={!!text}
        aria-describedby={text ? `checkout-${field}-wrong` : undefined}
        onChange={(e) => onChange({ [field]: e.target.value })}
      />
      {text && <em id={`checkout-${field}-wrong`}>{text}</em>}
    </label>
  );
}

export function Who(props: Props) {
  return (
    <div className={s.grid}>
      <Text {...props} field="name" label="Full name" autoComplete="name" />
      <Text {...props} field="mail" label="Email" type="email" autoComplete="email" />
    </div>
  );
}

export function Where(props: Props) {
  const { order, onChange } = props;
  return (
    <>
      <fieldset className={s.options}>
        <legend>Delivery</legend>
        {deliveries.map((d) => (
          <label key={d.id}>
            <input
              type="radio"
              name="checkout-delivery"
              checked={order.delivery === d.id}
              onChange={() => onChange({ delivery: d.id })}
            />
            <span>
              <b>{d.name}</b>
              {writeDate(arrival(d.id))}
              <i>{d.price ? pounds(d.price) : "Free"}</i>
            </span>
          </label>
        ))}
      </fieldset>

      {order.delivery === "point" ? (
        <fieldset className={s.points}>
          <legend>Pick it up at</legend>
          {points.map((p, i) => (
            <label key={p.name}>
              <input
                type="radio"
                name="checkout-point"
                checked={order.point === i}
                onChange={() => onChange({ point: i })}
              />
              <span>
                <b>{p.name}</b> {p.street}
              </span>
            </label>
          ))}
        </fieldset>
      ) : (
        <div className={s.grid}>
          <Text {...props} field="street" label="Street and number" autoComplete="address-line1" />
          <Text {...props} field="town" label="Town" autoComplete="address-level2" />
          <Text {...props} field="code" label="Postcode" autoComplete="postal-code" maxLength={9} />
        </div>
      )}

      <label className={s.tick}>
        <input
          type="checkbox"
          checked={order.gift}
          onChange={(e) => onChange({ gift: e.target.checked })}
        />
        <span>It is a present. Put in a card and leave out the prices.</span>
      </label>
      {order.gift && (
        <label className={s.field}>
          <span>On the card</span>
          <textarea
            rows={2}
            maxLength={120}
            value={order.giftNote}
            onChange={(e) => onChange({ giftNote: e.target.value })}
          />
          <small>{120 - order.giftNote.length} letters left</small>
        </label>
      )}
    </>
  );
}

const group = (text: string) =>
  (
    text
      .replace(/\D/g, "")
      .slice(0, 16)
      .match(/.{1,4}/g) ?? []
  ).join(" ");
const month = (text: string) => {
  const d = text.replace(/\D/g, "").slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

export function Pay(props: Props) {
  const { order, onChange } = props;
  const change: Change = (part) =>
    onChange({
      ...part,
      ...(part.card !== undefined && { card: group(part.card) }),
      ...(part.until !== undefined && { until: month(part.until) }),
      ...(part.digits !== undefined && { digits: part.digits.replace(/\D/g, "").slice(0, 3) }),
    });
  return (
    <>
      <fieldset className={s.points}>
        <legend>Pay</legend>
        <label>
          <input
            type="radio"
            name="checkout-pay"
            checked={order.pay === "card"}
            onChange={() => onChange({ pay: "card" })}
          />
          <span>
            <b>Test card</b> Now
          </span>
        </label>
        <label>
          <input
            type="radio"
            name="checkout-pay"
            checked={order.pay === "later"}
            onChange={() => onChange({ pay: "later" })}
          />
          <span>
            <b>Invoice</b> Within 14 days
          </span>
        </label>
      </fieldset>
      {order.pay === "card" && (
        <>
          <p className={s.demo}>
            This is a demo and nothing is sent. Do not type a real card.{" "}
            <button type="button" onClick={() => onChange(testCard)}>
              Fill in the test card
            </button>
          </p>
          <div className={s.grid} data-kind="card">
            <Text
              {...props}
              onChange={change}
              field="card"
              label="Test card number"
              inputMode="numeric"
              autoComplete="off"
              placeholder={testCard.card}
            />
            <Text
              {...props}
              onChange={change}
              field="until"
              label="Valid until"
              inputMode="numeric"
              autoComplete="off"
              placeholder={testCard.until}
            />
            <Text
              {...props}
              onChange={change}
              field="digits"
              label="Three digits"
              inputMode="numeric"
              autoComplete="off"
              placeholder={testCard.digits}
            />
          </div>
        </>
      )}
    </>
  );
}

export const titles: Record<Step, string> = { who: "Who", where: "Where", pay: "How you pay" };

/** One finished part, written as a line. */
export function inShort(step: Step, o: Order): ReactNode {
  if (step === "who") return `${o.name.trim()}, ${o.mail.trim()}`;
  if (step === "where")
    return `${address(o).join(", ")}. ${writeDate(arrival(o.delivery))}${o.gift ? ", as a present" : ""}`;
  return o.pay === "card" ? "Test card ending 0000" : "Invoice, within 14 days";
}
