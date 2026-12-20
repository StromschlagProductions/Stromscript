export const id = (n: number) => `97000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
export const fixture = (scenes = 9) => {
  const blocks: any[] = [];
  const add = (kind: number, value: string, role?: string) => blocks.push({ id: id(100 + blocks.length), kind, runs: [[value, false, false]], ...(role ? { role } : {}) });
  for (let i = 0; i < scenes; i++) {
    add(0, `INT. SYNTHETISCHER PRÜFRAUM ${i + 1} – NACHT`);
    add(5, "Atmo: Wind hinter der Tür."); add(2, "MARA", id(1)); add(4, "leise");
    add(3, (`Das ist die synthetische Fortsetzungsprobe ${i + 1}. Wir prüfen den vollständigen Text mit seinen Seiten und Farben. `).repeat(i === 0 ? 100 : 8));
    add(6, "SFX: Ein Gong."); add(2, "JONAS", id(2)); add(3, `Jonas antwortet in Szene ${i + 1}.`); add(7, "Musik: Ein Übergang.");
  }
  return { format: "stromscript", version: 2, blocks, speakers: { [id(1)]: "Synthetische Stimme" }, project: {
    roles: { [id(1)]: { name: "MARA", color: "#d97a9e" }, [id(2)]: { name: "JONAS" } },
    cover: { enabled: true, items: [{ id: id(99), type: "text", text: "SYNTHETISCHE SEITENPROBE", x: 25, y: 80, width: 160, height: 35, size: 18, font: "Courier Prime", bold: true, align: "center" }] },
  } };
};
