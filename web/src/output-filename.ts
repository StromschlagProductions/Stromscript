/** A frozen project label becomes a portable suggestion, never a path. */
export function outputFilename(projectName: string | undefined, extension: string, detail?: string) {
  const clean = (value: string) => {
    let stem = value.normalize("NFC").trim().replace(/[<>:"/\\|?*\u0000-\u001f]/g, "_").replace(/[. ]+$/g, "").slice(0, 150).replace(/[. ]+$/g, "");
    if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(stem)) stem = "_" + stem;
    return stem;
  };
  const name = clean((projectName ?? "").replace(/\.stromscript$/i, "")) || "Unbenannt";
  const suffix = detail ? clean(detail) : "";
  return name + (suffix ? " – " + suffix : "") + "." + extension;
}
