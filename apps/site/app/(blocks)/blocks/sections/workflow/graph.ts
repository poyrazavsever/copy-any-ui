import {
  BadgeCheck,
  Camera,
  CreditCard,
  Inbox,
  type LucideIcon,
  Mail,
  PackageCheck,
  Scale,
} from "lucide-react";

export type Route = "small" | "large";
export type NodeId = "ask" | "total" | "photo" | "sign" | "refund" | "mail" | "shelf";
export type EdgeId = "in" | "up" | "down" | "photoSign" | "signMail" | "refundMail" | "out";

type Box = [x: number, y: number, w: number, h: number];
type Point = [x: number, y: number];

export type FlowNode = {
  id: NodeId;
  kind: string;
  title: string;
  icon: LucideIcon;
  tint: "blue" | "sky" | "sand" | "violet" | "coral" | "cream";
  /** Place on the wide canvas and on the phone canvas. */
  wide: Box;
  tall: Box;
};

export const wideSize = { w: 1344, h: 804 };
export const tallSize = { w: 358, h: 944 };

export const nodes: FlowNode[] = [
  {
    id: "ask",
    kind: "Trigger",
    title: "Refund asked",
    icon: Inbox,
    tint: "blue",
    wide: [0, 328, 200, 148],
    tall: [69, 0, 220, 84],
  },
  {
    id: "total",
    kind: "Condition",
    title: "Order total",
    icon: Scale,
    tint: "sky",
    wide: [256, 328, 200, 148],
    tall: [69, 124, 220, 148],
  },
  {
    id: "photo",
    kind: "Buyer",
    title: "Sends a photo",
    icon: Camera,
    tint: "violet",
    wide: [584, 40, 200, 148],
    tall: [192, 392, 166, 124],
  },
  {
    id: "sign",
    kind: "Manager",
    title: "Marta signs off",
    icon: BadgeCheck,
    tint: "sand",
    wide: [836, 40, 200, 148],
    tall: [192, 552, 166, 124],
  },
  {
    id: "refund",
    kind: "Rule",
    title: "Skip the queue",
    icon: PackageCheck,
    tint: "coral",
    wide: [710, 616, 200, 148],
    tall: [0, 472, 166, 124],
  },
  {
    id: "mail",
    kind: "Bank",
    title: "Pay the card",
    icon: CreditCard,
    tint: "cream",
    wide: [1144, 328, 200, 148],
    tall: [69, 736, 220, 84],
  },
  {
    id: "shelf",
    kind: "Inbox",
    title: "Email the buyer",
    icon: Mail,
    tint: "blue",
    wide: [1144, 616, 200, 148],
    tall: [69, 860, 220, 84],
  },
];

export const edges: { id: EdgeId; wide: Point[]; tall: Point[] }[] = [
  {
    id: "in",
    wide: [
      [200, 402],
      [256, 402],
    ],
    tall: [
      [179, 84],
      [179, 124],
    ],
  },
  {
    id: "up",
    wide: [
      [456, 402],
      [520, 402],
      [520, 114],
      [584, 114],
    ],
    tall: [
      [179, 272],
      [179, 302],
      [275, 302],
      [275, 392],
    ],
  },
  {
    id: "down",
    wide: [
      [456, 402],
      [520, 402],
      [520, 690],
      [710, 690],
    ],
    tall: [
      [179, 272],
      [179, 302],
      [83, 302],
      [83, 472],
    ],
  },
  {
    id: "photoSign",
    wide: [
      [784, 114],
      [836, 114],
    ],
    tall: [
      [275, 516],
      [275, 552],
    ],
  },
  {
    id: "signMail",
    wide: [
      [1036, 114],
      [1090, 114],
      [1090, 402],
      [1144, 402],
    ],
    tall: [
      [275, 676],
      [275, 706],
      [179, 706],
      [179, 736],
    ],
  },
  {
    id: "refundMail",
    wide: [
      [910, 690],
      [1090, 690],
      [1090, 402],
      [1144, 402],
    ],
    tall: [
      [83, 596],
      [83, 706],
      [179, 706],
      [179, 736],
    ],
  },
  {
    id: "out",
    wide: [
      [1244, 476],
      [1244, 616],
    ],
    tall: [
      [179, 820],
      [179, 860],
    ],
  },
];

export const chips: { route: Route; text: string; wide: Point; tall: Point }[] = [
  { route: "large", text: "Over $50", wide: [520, 258], tall: [275, 348] },
  { route: "small", text: "Under $50", wide: [520, 546], tall: [83, 348] },
];

/** What a run visits, in order: a node, the line out of it, the next node. */
export const routes: Record<Route, (NodeId | EdgeId)[]> = {
  small: ["ask", "in", "total", "down", "refund", "refundMail", "mail", "out", "shelf"],
  large: [
    "ask",
    "in",
    "total",
    "up",
    "photo",
    "photoSign",
    "sign",
    "signMail",
    "mail",
    "out",
    "shelf",
  ],
};

export const orders: Record<Route, { price: string; result: string }> = {
  small: { price: "$32", result: "Paid back in 40 seconds. Nobody had to look." },
  large: { price: "$180", result: "Paid back by lunch, after one look from Marta." },
};

/** Right-angle line with rounded corners through the given points. */
export function line(points: Point[], radius = 18) {
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i - 1];
    const [x, y] = points[i];
    const [nx, ny] = points[i + 1];
    const a = Math.hypot(x - px, y - py);
    const b = Math.hypot(nx - x, ny - y);
    const r = Math.min(radius, a / 2, b / 2);
    d += ` L${x - ((x - px) / a) * r} ${y - ((y - py) / a) * r}`;
    d += ` Q${x} ${y} ${x + ((nx - x) / b) * r} ${y + ((ny - y) / b) * r}`;
  }
  const [ex, ey] = points[points.length - 1];
  return `${d} L${ex} ${ey}`;
}
