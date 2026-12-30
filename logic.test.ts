import test from "node:test";
import assert from "node:assert/strict";
import { demo, stats, filter, grouped, csv, parse } from "./logic.ts";
const rows = demo(0);
test("Три набора по 90 дней", () => {
  for (const i of [0, 1, 2]) assert.equal(grouped(demo(i), "date").length, 90);
});
test("Границы и категория", () =>
  assert.deepEqual(filter(rows, rows[0].date, rows[0].date, rows[0].category), [
    rows[0],
  ]));
test("Пустой результат", () =>
  assert.deepEqual(stats(filter(rows, "", "", "")), [0, 0, 0, 0]));
test("Среднее взвешенное", () =>
  assert.deepEqual(
    stats([
      { ...rows[0], value: 12, count: 3 },
      { ...rows[1], value: 18, count: 2 },
    ]),
    [30, 5, 6, 18],
  ));
test("CSV туда и обратно", () => assert.deepEqual(parse(csv(rows)), rows));
test("Кавычки и разделитель", () =>
  assert.equal(
    parse('date;category;value;count\n2026-01-02;"A;B";2.5;2')[0].category,
    "A;B",
  ));
for (const line of [
  "2026-02-29,A,1,2",
  "2026-02-28,=1,3,1",
  "2026-01-01,A,1,0",
  "2026-01-01,A,x,1",
  "2026-01-01,A,2",
])
  test("Ошибка " + line, () =>
    assert.throws(() => parse("date,category,value,count\n" + line)),
  );
