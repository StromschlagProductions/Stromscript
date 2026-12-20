export const planId = (n: number) => `98000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
export function planningFixture(target: number | null = 3000, at = .34) {
  const blocks: any[] = [];
  const add = (kind: number, text: string, role?: string) => blocks.push({ id: planId(100 + blocks.length), kind, runs: [[text, false, false]], ...(role ? { role } : {}) });
  for (let scene = 0; scene < 2; scene++) {
    add(0, `INT. SYNTHETISCHER PLANRAUM ${scene + 1} – TAG`);
    add(5, "Atmo: SYNTHETISCHER WIND.");
    add(2, "MARA", planId(1));
    add(3, Array.from({ length: 122 }, () => "Probe").join(" ") + ".");
    add(6, "SFX: Ein Gong."); add(7, "Musik: Ein leiser Ton.");
  }
  return { format: "stromscript", version: 2, blocks, speakers: {}, project: {
    roles: { [planId(1)]: { name: "MARA", color: "#aa55bb" } },
    ideas: [{ id: planId(2), text: "SYNTHETISCHE GEPLANTE IDEE", plan: { at }, extraProbe: "erhalten" }],
    ...(target === null ? {} : { forgePlan: { targetSeconds: target, probe: "unverändert" } }),
  } };
}
