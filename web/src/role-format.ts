import studio from "../../shared/studio.json" with { type: "json" };

/** Ordinary and generated role headings use the same physical format.
 * Coordinates are measured from the sheet edge in mm, type sizes in pt. */
export function roleFormat(profile: string | undefined) {
  const layout = studio.profiles[profile === "compact" ? 1 : profile === "hybrid" ? 2 : 0];
  return {
    family: studio.roleStyle.family,
    font: studio.roleStyle.bold ? "bold" : "regular",
    weight: studio.roleStyle.bold ? 700 : 400,
    size: 12,
    leading: 12,
    color: studio.roleStyle.color,
    left: layout.left + layout.role,
    right: layout.right,
  };
}
