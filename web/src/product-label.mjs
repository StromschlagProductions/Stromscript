/** The one visible spelling of a product version. "1.0.0 stable" reads "V1.0",
 * a later correction "V1.0.1"; development versions keep their suffix. */
export function productLabel({ version, stromscript }) {
  const channel = stromscript?.channel ?? "DEV";
  return channel === "stable" ? "V" + version.replace(/\.0$/, "") : `${version} ${channel}`;
}
