import { Check, RotateCw } from "lucide-react";
import type { Ref } from "react";
import { PRODUCT, TOOLS, type Tool } from "./data";
import type { Way } from "./geometry";
import s from "./tools-connect.module.css";

type Props = {
  ref: Ref<HTMLDivElement>;
  tool: Tool;
  on: boolean;
  count: number;
  done: Record<Way, number>;
  onSend: () => void;
  onConnect: () => void;
  onDisconnect: () => void;
};

function List({ tool, way, done }: { tool: Tool; way: Way; done: number }) {
  return (
    <div className={s.list} data-way={way}>
      <h4>{way === "over" ? `Goes to ${tool.name}` : "Comes back"}</h4>
      <ul>
        {tool[way].map((text, i) => (
          <li className={s.row} data-done={i < done || undefined} key={text}>
            <span>{text}</span>
            <i aria-hidden="true">
              <Check size={15} strokeWidth={3.2} />
            </i>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Panel(props: Props) {
  const { ref, tool, on, count, done, onSend, onConnect, onDisconnect } = props;
  return (
    <div className={s.panel} ref={ref}>
      <div className={s.head}>
        <h3>{PRODUCT}</h3>
        <p>
          {count} of {TOOLS.length} connected
        </p>
      </div>
      <List done={done.over} tool={tool} way="over" />
      <List done={done.back} tool={tool} way="back" />
      <p className={s.stays}>
        <b>Never leaves {PRODUCT}</b>
        {tool.stays}
      </p>
      <div className={s.actions}>
        {/* One button in both states, so the focus stays where it is. */}
        <button className={s.main} onClick={on ? onSend : onConnect} type="button">
          {on ? (
            <>
              <RotateCw aria-hidden="true" size={18} strokeWidth={2.4} />
              Send again
            </>
          ) : (
            `Connect ${tool.name}`
          )}
        </button>
        {on && (
          <button className={s.quit} onClick={onDisconnect} type="button">
            Disconnect
          </button>
        )}
      </div>
    </div>
  );
}
