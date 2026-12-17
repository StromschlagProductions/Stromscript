export const storyId = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
export const storyRoles = { lotte: storyId(9001), clemens: storyId(9002), reserve: storyId(9003) };
export function storyAnalysisFixture(preamble = false) {
  const block = (n: number, kind: number, text: string, role?: string) => ({ id: storyId(n), kind, runs: [[text, false, false]], ...(role ? { role } : {}) });
  return { format: "stromscript", version: 2, project: { roles: {
    [storyRoles.lotte]: { name: "LOTTE" }, [storyRoles.clemens]: { name: "CLEMENS" }, [storyRoles.reserve]: { name: "RESERVE" },
  } }, blocks: [
    ...(preamble ? [block(1, 9, "Synthetischer Vorspann")] : []),
    block(10, 0, "INT. WERKSTATT – NACHT"), block(11, 5, "Wind"), block(12, 2, "LOTTE", storyRoles.lotte),
    block(13, 3, Array(10).fill("Wort").join(" ")), block(14, 4, "leise"), block(15, 3, Array(15).fill("Wort").join(" ")),
    block(16, 6, "Signal [Dauer: 0 s]"),
    block(20, 0, "EXT. HOF – NACHT"), block(21, 10, "LOTTE wird hier nur erwähnt."), block(22, 2, "CLEMENS", storyRoles.clemens),
    block(23, 3, "Hier ist nur Clemens zu hören."), block(24, 6, "Ein unbekannt langes Knarren"), block(25, 4, "Pause"),
    block(30, 0, "INT. TURM – MORGEN"), block(31, 2, "LOTTE", storyRoles.lotte), block(32, 3, "Jetzt bin ich wieder da."),
    block(33, 7, "Thema [Dauer: 4 s]"),
    block(40, 0, "EXT. WALD – TAG"), block(41, 2, "RESERVE", storyRoles.reserve), block(42, 3, ""),
  ] };
}
