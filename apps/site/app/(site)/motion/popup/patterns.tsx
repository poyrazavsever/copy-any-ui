import type { ReactNode } from "react";
import {
  AvatarHoverCardDemo,
  CommandPaletteDemo,
  ConfirmShakeDemo,
  ConsentDemo,
  DrawerDemo,
  GrowFromButtonDemo,
  LightboxDemo,
  LinkPreviewDemo,
  PaywallDemo,
  SheetDemo,
  ToastMorphDemo,
  ToolbarTooltipDemo,
} from "./demos";

export interface PopupPattern {
  slug: string;
  title: string;
  /** What to try, shown on the page and in the index. */
  hint: string;
  render: () => ReactNode;
}

// minmax(0, 1fr): the app window can't stretch the column past a narrow screen.
const stage = (node: ReactNode) => (
  <section className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)] px-4 py-10 sm:px-6">
    {node}
  </section>
);

export const POPUPS: PopupPattern[] = [
  {
    slug: "grow-from-button",
    title: "Dialog that grows from its button",
    hint: "Open New project from the top button, then from Start from a template at the bottom. The same dialog grows out of whichever you pressed, and shrinks back into it when it closes.",
    render: () => stage(<GrowFromButtonDemo />),
  },
  {
    slug: "bottom-sheet",
    title: "Sheet you drag between snap points",
    hint: "Open Up next and drag the top bar: it stops half open or fully open, whichever your flick was heading for. Pull it down past half, or flick it, and it leaves. The dimming follows your finger.",
    render: () => stage(<SheetDemo />),
  },
  {
    slug: "side-drawer",
    title: "Drawer that pushes the page aside",
    hint: "Press Filters. The page steps back, shrinking a little, as the drawer slides in, and the filter groups follow it one by one. Apply really filters the table.",
    render: () => stage(<DrawerDemo />),
  },
  {
    slug: "confirm-shake",
    title: "Confirm that shakes when you click away",
    hint: "Press Delete workspace, then click outside the dialog. It doesn't close: it gives a short shake, because it needs an answer. Escape or Keep workspace still cancels.",
    render: () => stage(<ConfirmShakeDemo />),
  },
  {
    slug: "lightbox",
    title: "Photo that zooms out of its thumbnail",
    hint: "Click a photo: it lifts off the grid and grows to full size. Step through with the arrow keys, then close; it shrinks back into the thumbnail of the photo you're on.",
    render: () => stage(<LightboxDemo />),
  },
  {
    slug: "command-palette",
    title: "Command palette with results that rise in",
    hint: "Press the search bar (or ⌘K). Results rise in one after another; type to filter and the new ones arrive the same way. Arrow keys and Enter run a command.",
    render: () => stage(<CommandPaletteDemo />),
  },
  {
    slug: "upgrade",
    title: "Upgrade dialog with a list that builds",
    hint: "Press the locked Export as PDF. The dialog grows from it, then the features tick in one by one and the buttons arrive last. Switch Monthly and Yearly to change the price.",
    render: () => stage(<PaywallDemo />),
  },
  {
    slug: "toast-to-dialog",
    title: "Toast that opens into a dialog",
    hint: "When the toast comes up, press Details: the toast itself grows into the dialog, and the words arrive once it has room. Later plays it back into the toast; Retry all clears it.",
    render: () => stage(<ToastMorphDemo />),
  },
  {
    slug: "consent",
    title: "Cookie banner that opens into choices",
    hint: "The banner slides up a moment after the page loads. Customise opens the choices in place, the banner growing as they slide in. Any answer slides it away; Cookie settings brings it back.",
    render: () => stage(<ConsentDemo />),
  },
  {
    slug: "toolbar-tooltips",
    title: "One tooltip that glides along a toolbar",
    hint: "Rest on a button: the first tip waits a moment. Now move along the toolbar. The same tip slides over with its new label and shortcut instead of fading in again. Tab through it too.",
    render: () => stage(<ToolbarTooltipDemo />),
  },
  {
    slug: "avatar-hover-card",
    title: "Hover cards on an avatar stack",
    hint: "Point at the stack: the avatars spread a little. Rest on one and a card grows out of an arrow under them, with who they are and what they're on.",
    render: () => stage(<AvatarHoverCardDemo />),
  },
  {
    slug: "link-preview",
    title: "Link preview with an arrow that follows",
    hint: "Rest on a link for a moment. The first link has no room above, so its card opens below; the one at the right edge slides inward, and its arrow still points at the link.",
    render: () => stage(<LinkPreviewDemo />),
  },
];
