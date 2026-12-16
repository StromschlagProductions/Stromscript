import { readFileSync } from "node:fs";
export const workshopFixture = () => {
  const doc = JSON.parse(readFileSync("../shared/fixtures/studio-v1.json", "utf8"));
  const roles = [...new Map(doc.blocks.filter((b: any) => b.kind === 2).map((b: any) => [b.role, b.runs.map((r: any) => r[0]).join("")])).entries()] as [string, string][];
  const person = "96000000-0000-4000-8000-000000000001", applicant = "96000000-0000-4000-8000-000000000002";
  doc.project = { ...doc.project, roles: Object.fromEntries(roles.map(([id, name]) => [id, { name }])),
    people: { [person]: { alias: "Stimme Nord" }, [applicant]: { alias: "Studio West" } },
    final: { [roles[0][0]]: person }, applications: [{ id: "96000000-0000-4000-8000-000000000003", role: roles[1][0], person: applicant }],
    coordination: { [roles[0][0]]: { contacted: true, confirmed: true, sent: true } } };
  doc.speakers = { [roles[0][0]]: "Stimme Nord" };
  return doc;
};
