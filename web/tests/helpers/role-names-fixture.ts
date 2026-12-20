export const roleId = (n: number) => `97000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
export function roleNamesFixture() {
  return { format: "stromscript", version: 2, speakers: { [roleId(1)]: "SYNTHETISCHER ALIAS" }, project: {
    roles: {
      [roleId(1)]: { name: "Darius", description: "Bestehende Beschreibung", voice: "ruhig", color: "#456789", extraProbe: "erhalten" },
      [roleId(2)]: { name: "Barlo", description: "Tierrolle" },
      [roleId(3)]: { name: "Dr. Änne Nord" },
      [roleId(4)]: { name: "Straße" },
      [roleId(5)]: { name: "Mara", description: "Getrennte Rolle A" },
      [roleId(6)]: { name: "MARA", description: "Getrennte Rolle B" },
    },
    people: { [roleId(20)]: { alias: "SYNTHETISCHER ALIAS" } }, final: { [roleId(1)]: roleId(20) },
    coordination: { [roleId(1)]: { notes: "Bestehender Stand" } }, applications: [], credits: [],
    ideas: [{ id: roleId(30), text: "SYNTHETISCHER GEDANKE", plan: { at: .34 } }],
    forgePlan: { targetSeconds: 3000 }, ideaConsultation: { format: "SYNTHETISCHES-ZUKUNFTSFORMAT", probe: "unverändert" },
  }, blocks: [
    { id: roleId(100), kind: 0, runs: [["INT. SYNTHETISCHER ROLLENRAUM – TAG", false, false]] },
    { id: roleId(101), kind: 2, role: roleId(7), runs: [["Irmgard (OFF)", false, false]] },
    { id: roleId(102), kind: 3, runs: [["Darius und Barlo sprechen. Dr. Änne Nord wartet.", false, false]] },
    { id: roleId(103), kind: 5, runs: [["Atmo: Schritte von Irmgard. Barlo bellt neben Barlometer, XBarlo, Barlo2 und Barlo_meter. Darius’ Tür.", false, false]] },
    { id: roleId(104), kind: 6, runs: [["Dari", true, false], ["us", false, true], [" schaltet; (Barlo), [Dr. Änne Nord]! Stra", false, false], ["ße.", false, false, true]] },
    { id: roleId(105), kind: 7, runs: [["Musik: Theme darius und IRMGARD.", false, false]] },
    { id: roleId(106), kind: 10, runs: [["Darius und Barlo bleiben hier unverändert.", false, false]] },
  ] };
}
