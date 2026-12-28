import studio from "../../shared/studio.json" with { type: "json" };

export type Slot = "custom1" | "custom2";
export type Base = "classic" | "compact";
export type CustomLayout = {
  base: Base;
  bohemian: boolean;
  roleBold: boolean;
  role: number;
  dialogLeft: number;
  width: number;
  manual: boolean;
  directionLeft: number;
  tight: boolean;
};

export const isSlot = (v: unknown): v is Slot => v === "custom1" || v === "custom2";
const round = (x: number) => Math.round(x * 10) / 10;
const sheet = studio.profiles[0];
export const textWidth = round(210 - sheet.left - sheet.right);
const limit = (x: unknown, fallback: number, max: number, min=0) =>
  round(Math.max(min, Math.min(max, typeof x === "number" && Number.isFinite(x) ? x : fallback)));

export function template(base: Base): CustomLayout {
  const p = studio.profiles[base === "compact" ? 1 : 0];
  return { base, bohemian: p.compact, role: p.role, roleBold: true, dialogLeft: p.dialogLeft,
    width: round(textWidth - p.dialogLeft - p.dialogRight), manual: false,
    directionLeft: p.directionLeft, tight: false };
}

/** Values in imported projects are data, never CSS. Keep all boxes on the page. */
export function normalizeLayout(value: Partial<CustomLayout> | undefined, fallback: Base): CustomLayout {
  const v = value ?? {};
  const d = template(v.base === "compact" || v.base === "classic" ? v.base : fallback);
  const width = limit(v.width, d.width, textWidth, 70);
  const dialogLeft = limit(v.dialogLeft, d.dialogLeft, textWidth - width);
  const manual = v.manual === true;
  const auto = round(dialogLeft + d.directionLeft - d.dialogLeft);
  return { base: d.base, bohemian: typeof v.bohemian === "boolean" ? v.bohemian : d.bohemian,
    role: limit(v.role, d.role, 80), roleBold: v.roleBold !== false, tight: v.tight === true,
    dialogLeft, width, manual,
    directionLeft: manual ? limit(v.directionLeft, auto, textWidth - 40) : auto };
}

export function readSlot(saved: unknown, slot: Slot) {
  const entry = saved && typeof saved === "object" ? (saved as Record<string, CustomLayout>)[slot] : undefined;
  return normalizeLayout(entry, slot === "custom1" ? "classic" : "compact");
}

export function pageGeometry(profile: string | undefined, custom?: CustomLayout) {
  const p = studio.profiles[profile === "compact" ? 1 : profile === "hybrid" ? 2 : 0];
  const base = p.compact ? "compact" : "classic";
  const c = custom ?? template(base);
  const dialogRight = round(textWidth - c.width - c.dialogLeft);
  return { ...p, role: c.role, roleBold: c.roleBold, dialogLeft: c.dialogLeft, dialogRight,
    directionLeft: c.directionLeft,
    directionRight: round(Math.min(textWidth - c.directionLeft - 40, dialogRight + p.directionRight - p.dialogRight)),
    bohemian: c.bohemian, gap: c.tight ? 9 : 13.8,
    // At small role indents the number needs the outer gutter.
    takeOffset: profile === "classic" && c.role >= 12 ? 0 : -12 };
}
export type Geometry = ReturnType<typeof pageGeometry>;
