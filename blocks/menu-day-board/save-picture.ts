const COLOURS = ["bg", "fg", "muted", "accent", "sky", "leaf", "yolk"].map((c) => `--sec-${c}`);

const first = (family: string) => family.split(",")[0].trim().replace(/["']/g, "");

const dataUrl = (blob: Blob) =>
  new Promise<string>((ok, no) => {
    const reader = new FileReader();
    reader.onload = () => ok(String(reader.result));
    reader.onerror = () => no(reader.error);
    reader.readAsDataURL(blob);
  });

/** Finds the Latin file of a font the page already uses and packs it into a rule of its own. */
async function packFont(family: string) {
  for (const sheet of document.styleSheets) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue;
    }
    for (const rule of rules) {
      if (!(rule instanceof CSSFontFaceRule)) continue;
      const st = rule.style;
      if (first(st.getPropertyValue("font-family")) !== family) continue;
      const range = st.getPropertyValue("unicode-range");
      const url = st.getPropertyValue("src").match(/url\(["']?([^"')]+)/)?.[1];
      if (!url || (range && !/U\+0{1,4}-0{0,2}FF/i.test(range))) continue;
      const res = await fetch(new URL(url, sheet.href ?? location.href));
      if (!res.ok) continue;
      const weight = st.getPropertyValue("font-weight") || "400";
      return `@font-face{font-family:"${family}";font-weight:${weight};src:url(${await dataUrl(await res.blob())})}`;
    }
  }
  return "";
}

/** A copy of the drawing that needs nothing from this page: its colours and its letters travel inside. */
export async function standalone(svg: SVGSVGElement) {
  const css = getComputedStyle(svg);
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.removeAttribute("class");
  const display = first(css.getPropertyValue("--font-display"));
  const body = first(css.getPropertyValue("--font-body"));
  const fonts = await Promise.all([display, body].map(packFont));
  const style = document.createElementNS("http://www.w3.org/2000/svg", "style");
  const vars = COLOURS.map((c) => `${c}:${css.getPropertyValue(c).trim()}`);
  vars.push(`--font-display:"${display}",sans-serif`, `--font-body:"${body}",sans-serif`);
  style.textContent = `${fonts.join("")}svg{${vars.join(";")}}`;
  copy.prepend(style);
  return new Blob([new XMLSerializer().serializeToString(copy)], { type: "image/svg+xml" });
}

export async function toPng(svg: Blob) {
  const url = URL.createObjectURL(svg);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    canvas.getContext("2d")?.drawImage(img, 0, 0, 1080, 1350);
    return await new Promise<Blob>((ok, no) =>
      canvas.toBlob((b) => (b ? ok(b) : no(new Error("No picture"))), "image/png"),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function download(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
