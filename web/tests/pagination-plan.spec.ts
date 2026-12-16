import { test, expect } from "@playwright/test";
import { keepPlan, type PageRow } from "../src/pagination-rules";

const rows = (blocks: [number, number][]) => blocks.flatMap(([kind, lines]) =>
  Array.from({ length: lines }, (_, i) => ({ kind, first: i === 0 })));

test("headings and roles retain direction chains and dialog starts; terminal directions stay with dialog", () => {
  const plan = keepPlan(rows([[0, 2], [2, 2], [4, 2], [4, 1], [3, 3], [4, 2], [0, 1]]));
  expect(plan[0], "scene heading keeps role, directions and first two dialog lines").toBe(8);
  expect(plan[2], "role keeps its direction chain and dialog start").toBe(8);
  expect(plan[6], "direction immediately before dialog keeps two lines").toBe(8);
  expect(plan[7], "dialog start keeps its second line").toBe(8);
  expect(plan[8], "last two dialog lines retain terminal direction").toBe(11);
  expect(plan[9]).toBe(11);
  expect(plan[12]).toBe(12);
});

test("single very long paragraphs and direction chains require bounded linear work", () => {
  for (const kind of [0, 2, 3, 4]) {
    const source = rows([[kind, 30000]]);
    let reads = 0;
    const observed = new Proxy(source, { get(target, key, receiver) {
      if (typeof key === "string" && /^\d+$/.test(key)) reads++;
      return Reflect.get(target, key, receiver);
    } });
    const plan = keepPlan(observed);
    expect(reads).toBeLessThan(source.length * 25);
    expect(plan[15000], "interior lines may split without keeping the whole paragraph").toBe(15000);
    expect(plan[0]).toBe(kind === 3 ? 1 : 29999);
    expect(plan[29998]).toBe(kind === 3 ? 29999 : 29998);
  }
  const chain: PageRow[] = [{ kind: 2, first: true },
    ...Array.from({ length: 30000 }, () => ({ kind: 4, first: true })),
    { kind: 3, first: true }, { kind: 3, first: false }];
  expect(keepPlan(chain)[0]).toBe(chain.length - 1);
});
