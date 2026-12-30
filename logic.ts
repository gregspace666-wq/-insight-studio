import Papa from "papaparse";
export type Row = {
  date: string;
  category: string;
  value: number;
  count: number;
};
export const groups = [
  ["Электроника", "Дом и сад", "Одежда", "Спорт", "Красота"],
  ["Москва", "Север", "Восток", "Юг", "Запад"],
  ["Чат", "Почта", "Телефон", "Сайт", "Мессенджеры"],
];
export function demo(k: number) {
  let seed = 72 + k;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 90 }, (_, i) =>
    groups[k].map((category, j) => {
      const count = Math.round(
        (50 - j * 9) *
          (0.45 +
            i / 125 +
            rand() * 0.45 +
            0.22 * Math.sin(i * 1.11) +
            0.16 * Math.sin(i * 0.39)),
      );
      return {
        date: new Date(Date.UTC(2026, 6, 3 + i)).toISOString().slice(0, 10),
        category,
        count,
        value: Math.round(count * [2170, 430, 14][k] * (0.65 + rand() * 0.7)),
      };
    }),
  ).flat();
}
export const filter = (rows: Row[], start: string, end: string, cat: string) =>
  rows.filter(
    (r) => r.date >= start && r.date <= end && (!cat || cat === r.category),
  );
export function stats(rows: Row[]) {
  let value = 0,
    count = 0,
    max = 0;
  for (const r of rows) {
    value += r.value;
    count += r.count;
    max = Math.max(max, r.value);
  }
  return [value, count, count ? value / count : 0, max];
}
export function grouped(rows: Row[], by: "category" | "date") {
  const m = new Map<string, Row[]>();
  for (const r of rows) {
    if (!m.has(r[by])) m.set(r[by], []);
    m.get(r[by])!.push(r);
  }
  return Array.from(m, ([key, v]) => ({ key, data: stats(v) }));
}
const header = "date,category,value,count";
export function parse(text: string): Row[] {
  const p = Papa.parse<string[]>(text, {
    skipEmptyLines: "greedy",
    delimitersToGuess: [",", ";"],
  });
  if (
    p.errors.length ||
    JSON.stringify(p.data.shift()) !== JSON.stringify(header.split(","))
  )
    throw Error("Проверьте заголовок и разделители CSV");
  if (!p.data.length || p.data.length > 10000)
    throw Error("Допустимо от 1 до 10 000 строк");
  const rows = p.data.map((a, i) => {
    let [date, category, v, c] = a.map((s) => s.trim());
    if (
      a.length !== 4 ||
      !/^\d{4}-\d\d-\d\d$/.test(date) ||
      !Number.isFinite(Date.parse(date)) ||
      new Date(date).toISOString().slice(0, 10) !== date ||
      !category ||
      category.length > 40 ||
      /^[=+@-]|[\r\n]/.test(category) ||
      !/^\d+(\.\d{1,2})?$/.test(v) ||
      +v > 1e9 ||
      !/^\d+$/.test(c) ||
      +c < 1 ||
      +c > 1e9
    )
      throw Error("Ошибка данных в записи № " + (i + 1));
    return { date, category, value: +v, count: +c };
  });
  if (new Set(rows.map((r) => r.category)).size > 12)
    throw Error("Максимум 12 категорий");
  return rows.sort((a, b) => a.date.localeCompare(b.date));
}
export const csv = (rows: Row[]) =>
  "\uFEFF" +
  Papa.unparse(rows, { columns: header.split(","), escapeFormulae: true });
