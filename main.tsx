import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import Chart from "chart.js/auto";
import {
  Layers,
  Sun,
  Moon,
  Upload,
  Download,
  SlidersHorizontal,
  CalendarDays,
  Shapes,
  RotateCcw,
  ArrowUp,
  ArrowDown,
  Trash2,
  Plus,
  X,
  ShoppingBag,
  Truck,
  Headphones,
  FileSpreadsheet,
  ChartSpline,
  ChartColumn,
  ChartPie,
  Table2,
  Wallet,
  Package,
  Receipt,
  TrendingUp,
  ChevronDown,
} from "lucide-react";
import { demo, stats, grouped, filter, csv, parse, type Row } from "./logic";
import "@fontsource-variable/manrope";
import "./style.css";
const colors = [
  "#12866c",
  "#9481ee",
  "#ffac59",
  "#61bde2",
  "#ed839f",
  "#8fc753",
  "#6472ce",
  "#bc684e",
  "#70cbaa",
  "#bb86ca",
  "#dfcb58",
  "#78989b",
];
const fmt = (n: number) =>
  n.toLocaleString("ru-RU", { maximumFractionDigits: 2 });
const short = (d: string) =>
  new Date(d).toLocaleDateString("ru", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
function plotDownload(rows: Row[]) {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([csv(rows)], { type: "text/csv;charset=utf-8" }),
  );
  a.download = "insight.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
function Plot({
  mode,
  labels,
  values,
  dark,
  index = 0,
}: {
  mode: string;
  labels: string[];
  values: number[];
  dark: boolean;
  index?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      spark = mode === "spark",
      ring = mode === "ring",
      bar = mode === "bar",
      color = dark && !index ? "#40d9ae" : colors[index];
    let gradient = canvas
      .getContext("2d")!
      .createLinearGradient(0, 0, 0, canvas.parentElement!.clientHeight);
    gradient.addColorStop(0, color + "50");
    gradient.addColorStop(1, color + "00");
    let ticks = {
      color: dark ? "#b3c5c6" : "#758184",
      font: { family: "Manrope Variable", size: 11 },
      maxRotation: 0,
      maxTicksLimit: 7,
    };
    const chart = new Chart(canvas, {
      type: ring ? "doughnut" : bar ? "bar" : "line",
      data: {
        labels,
        datasets: [
          {
            data: values,
            backgroundColor: ring || bar ? colors : gradient,
            borderColor: color,
            borderWidth: ring || bar ? 0 : spark ? 2 : 3,
            borderRadius: ring ? 5 : bar ? 7 : 0,
            spacing: ring ? 4 : 0,
            fill: true,
            pointRadius: values.length === 1 ? 4 : 0,
            pointHoverRadius: 5,
            tension: 0.34,
            maxBarThickness: 55,
          },
        ],
      },
      options: {
        animation: false,
        maintainAspectRatio: false,
        locale: "ru-RU",
        ...(ring ? { cutout: "76%" } : {}),
        interaction: { intersect: ring, mode: ring ? "nearest" : "index" },
        plugins: {
          legend: { display: false },
          tooltip: { enabled: !spark, padding: 12, displayColors: false },
        },
        scales: ring
          ? {}
          : {
              x: {
                display: !spark,
                grid: { display: false },
                border: { display: false },
                ticks,
              },
              y: {
                beginAtZero: bar,
                display: !spark,
                border: { display: false },
                grid: { color: dark ? "#324041" : "#edf0ef" },
                ticks: {
                  ...ticks,
                  maxTicksLimit: 6,
                  callback: (n) =>
                    Number(n).toLocaleString("ru", { notation: "compact" }),
                },
              },
            },
      },
    });
    return () => chart.destroy();
  }, [mode, JSON.stringify(labels), JSON.stringify(values), dark, index]);
  return <canvas ref={ref} />;
}
const sets = ["Продажи", "Логистика", "Поддержка", "Мой CSV"],
  icons = [ShoppingBag, Truck, Headphones, FileSpreadsheet],
  types = [
    Wallet,
    Package,
    Receipt,
    TrendingUp,
    ChartSpline,
    ChartPie,
    ChartColumn,
    Table2,
  ];
const initial = [3, 3, 3, 3, 8, 4, 6, 6].map((w, id) => ({ id, w }));
function read<T>(key: string, fallback: T): T {
  try {
    return (
      JSON.parse(localStorage.getItem("insight." + key) ?? "null") ?? fallback
    );
  } catch {
    return fallback;
  }
}
const demos = sets.slice(0, 3).map((_, i) => demo(i));
function App() {
  const [k, setK] = useState(0),
    [custom, setCustom] = useState<Row[]>([]),
    [dark, theme] = useState(() => read("theme", false)),
    [layout, save] = useState(() => read("widgets", initial)),
    [modal, open] = useState(""),
    [error, fail] = useState(""),
    [cat, category] = useState(""),
    [dates, range] = useState(["2026-09-01", "2026-09-30"]),
    [storage, warn] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    try {
      localStorage.setItem("insight.widgets", JSON.stringify(layout));
      localStorage.setItem("insight.theme", JSON.stringify(dark));
    } catch {
      warn(true);
    }
  }, [layout, dark]);
  useEffect(() => {
    if (modal) dialog.current?.showModal();
    else dialog.current?.close();
  }, [modal]);
  const rows = demos[k] ?? custom,
    min = rows[0].date,
    max = rows.at(-1)!.date;
  function select(i: number, list = demos[i] ?? custom) {
    setK(i);
    category("");
    range([i === 3 ? list[0].date : "2026-09-01", list.at(-1)!.date]);
    open("");
  }
  const [start, end] = dates,
    subset = filter(rows, start, end, cat),
    days = grouped(subset, "date"),
    cats = grouped(subset, "category").sort((a, b) => b.data[0] - a.data[0]),
    total = stats(subset);
  const units = [" ₽", " ₽", " мин", ""][k],
    names = [
      ["Выручка", "Заказы", "Средний чек", "Макс. выручка*"],
      ["Расходы", "Доставки", "За доставку", "Макс. расходы*"],
      ["Время работы", "Обращения", "На обращение", "Макс. время*"],
      ["Сумма", "Количество", "На единицу", "Макс. сумма*"],
    ][k].concat([
      "Динамика по дням",
      "Доли категорий",
      "Объём по категориям",
      "Сводка",
    ]);
  const show = (n: number, i: number) => fmt(n) + (i === 1 ? "" : units);
  function move(i: number, d: number) {
    let list = [...layout];
    list.splice(i + d, 0, ...list.splice(i, 1));
    save(list);
  }
  const edit = () => open("Виджеты"),
    reset = () => {
      category("");
      range([min, max]);
    };
  async function upload(file?: File) {
    if (!file) return;
    try {
      if (file.size > 2e6) throw Error("Размер файла превышает 2 МБ");
      const data = parse(await file.text());
      setCustom(data);
      select(3, data);
    } catch (e) {
      fail(String(e).replace("Error: ", ""));
    }
  }
  return (
    <div className={dark ? "app dark" : "app"}>
      <header>
        <nav>
          <strong>
            <i>
              <Layers />
            </i>
            Insight Studio
          </strong>
          <section>
            {sets.slice(0, custom.length ? 4 : 3).map((s, i) => {
              const Icon = icons[i];
              return (
                <button
                  key={i}
                  className={k === i ? "active" : ""}
                  onClick={() => select(i)}
                >
                  <Icon />
                  {s}
                </button>
              );
            })}
          </section>
          <div className="row">
            <button title="Сменить тему" onClick={() => theme(!dark)}>
              {dark ? <Sun /> : <Moon />}
            </button>
            <button
              onClick={() => {
                fail("");
                open("Импорт CSV");
              }}
            >
              <Upload />
              Импорт CSV
            </button>
          </div>
        </nav>
      </header>
      <main>
        <div className="row spread title">
          <div>
            <small>
              <b /> {k === 3 ? "Локальный файл" : "Демоданные"} ·{" "}
              {fmt(subset.length)} записей
            </small>
            <h1>
              {
                [
                  "Обзор продаж",
                  "Обзор логистики",
                  "Обзор поддержки",
                  "Мои данные",
                ][k]
              }
            </h1>
          </div>
          <div className="row">
            <button onClick={edit}>
              <SlidersHorizontal />
              Виджеты
            </button>
            <button
              className="primary"
              disabled={!subset.length}
              onClick={() => plotDownload(subset)}
            >
              <Download />
              Экспорт CSV
            </button>
          </div>
        </div>
        <div className="row filters">
          <button
            onClick={() => {
              fail("");
              open("Период");
            }}
          >
            <CalendarDays />
            {short(start)}{" "}
            {start.slice(0, 4) !== end.slice(0, 4) && start.slice(0, 4)} —{" "}
            {short(end)} {end.slice(0, 4)}
            <ChevronDown />
          </button>
          <button onClick={() => open("Категории")}>
            <Shapes />
            {cat || "Все категории"}
            <ChevronDown />
          </button>
          <button title="Весь период и все категории" onClick={reset}>
            <RotateCcw />
          </button>
          <button className="plain" onClick={() => open("Сбросить демо?")}>
            Сбросить демо
          </button>
        </div>
        {storage && <p>Браузер запретил сохранение настроек</p>}
        <div className="grid">
          {!subset.length || !layout.length ? (
            <article style={{ gridColumn: "1/-1" }}>
              <h2>
                {!subset.length
                  ? "Нет данных за выбранный период"
                  : "Панель пуста"}
              </h2>
              <button onClick={!subset.length ? reset : edit}>
                {!subset.length ? "Очистить фильтры" : "Добавить виджет"}
              </button>
            </article>
          ) : (
            layout.map(({ id, w }) => {
              const Icon = types[id],
                ring = id === 5,
                bar = id === 6,
                source = id === 4 ? days : cats;
              return (
                <article
                  key={id}
                  style={{ gridColumn: "span " + w }}
                  className={id < 4 ? "metric" : "chart"}
                >
                  <h2>
                    <Icon style={{ color: colors[id % 4] }} />
                    {names[id]}
                    {id >= 4 && id !== 7 && <small>{names[bar ? 1 : 0]}</small>}
                  </h2>
                  {id < 4 ? (
                    <>
                      <strong>{show(total[id], id)}</strong>
                      <div className="spark">
                        <Plot
                          mode="spark"
                          index={id}
                          dark={dark}
                          labels={days.map((d) => d.key)}
                          values={days.map((d) => d.data[id])}
                        />
                      </div>
                    </>
                  ) : id === 7 ? (
                    <div className="scroll">
                      <table>
                        <thead>
                          <tr>
                            <th>Категория</th>
                            <th>{names[1]}</th>
                            <th>{names[0]}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {cats.map((c, i) => (
                            <tr key={c.key}>
                              <td>
                                <b style={{ background: colors[i] }} />
                                {c.key}
                              </td>
                              <td>{fmt(c.data[1])}</td>
                              <td>{show(c.data[0], 0)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : ring && !total[0] ? (
                    <p>Сумма равна нулю</p>
                  ) : (
                    <>
                      <div className={ring ? "ring" : "plot"}>
                        <Plot
                          mode={ring ? "ring" : bar ? "bar" : "line"}
                          dark={dark}
                          labels={source.map((r) =>
                            id === 4 ? short(r.key) : r.key,
                          )}
                          values={source.map((r) => r.data[bar ? 1 : 0])}
                        />
                        {ring && (
                          <center>
                            {cats.length}
                            <small>
                              из {new Set(rows.map((r) => r.category)).size}
                            </small>
                          </center>
                        )}
                      </div>
                      {ring && (
                        <div className="legend">
                          {cats.map((c, i) => (
                            <div className="row" key={i}>
                              <b style={{ background: colors[i] }} />
                              {c.key}
                              <span>{fmt((100 * c.data[0]) / total[0])}%</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </article>
              );
            })
          )}
        </div>
        {layout.some((w) => w.id === 3) && (
          <p>* Максимум по одной записи за выбранный период</p>
        )}
      </main>
      <dialog ref={dialog} onCancel={() => open("")}>
        <div className="row spread">
          <h3>{modal}</h3>
          <button title="Закрыть" onClick={() => open("")}>
            <X />
          </button>
        </div>
        {modal === "Виджеты" ? (
          <>
            <p>Порядок и ширина на компьютере сохраняются автоматически.</p>
            {layout.map(({ id, w }, i) => {
              const Icon = types[id];
              return (
                <div key={id} className="row item">
                  <Icon />
                  <span>{names[id]}</span>
                  <select
                    aria-label="Ширина"
                    value={w}
                    onChange={(e) =>
                      save(
                        layout.map((x) =>
                          x.id === id ? { id, w: +e.target.value } : x,
                        ),
                      )
                    }
                  >
                    {[3, 4, 6, 8, 9, 12]
                      .filter((x) => id < 4 || x >= 4)
                      .map((n) => (
                        <option key={n} value={n}>
                          {Math.round((n / 12) * 100)}%
                        </option>
                      ))}
                  </select>
                  <button
                    title="Выше"
                    disabled={!i}
                    onClick={() => move(i, -1)}
                  >
                    <ArrowUp />
                  </button>
                  <button
                    title="Ниже"
                    disabled={i === layout.length - 1}
                    onClick={() => move(i, 1)}
                  >
                    <ArrowDown />
                  </button>
                  <button
                    title="Удалить"
                    onClick={() => save(layout.filter((x) => x.id !== id))}
                  >
                    <Trash2 />
                  </button>
                </div>
              );
            })}
            {initial
              .filter((x) => !layout.some((y) => y.id === x.id))
              .map((x) => (
                <button key={x.id} onClick={() => save([...layout, x])}>
                  <Plus />
                  {names[x.id]}
                </button>
              ))}
            <button className="primary done" onClick={() => open("")}>
              Готово
            </button>
          </>
        ) : modal === "Категории" ? (
          ["", ...new Set(rows.map((r) => r.category))].map((s) => (
            <button
              key={s}
              className={cat === s ? "active done" : "done"}
              onClick={() => {
                category(s);
                open("");
              }}
            >
              {s || "Все категории"}
            </button>
          ))
        ) : modal === "Период" ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              if (String(f.get("from")) > String(f.get("to"))) {
                fail("Начальная дата позже конечной");
                return;
              }
              range([String(f.get("from")), String(f.get("to"))]);
              open("");
            }}
          >
            <p role="alert">{error}</p>
            <p>Даты включительно</p>С{" "}
            <input
              required
              type="date"
              name="from"
              min={min}
              max={max}
              defaultValue={start}
            />{" "}
            по{" "}
            <input
              required
              type="date"
              name="to"
              min={min}
              max={max}
              defaultValue={end}
            />
            <button className="primary done">Применить</button>
          </form>
        ) : modal === "Импорт CSV" ? (
          <>
            <p>
              Данные обрабатываются на устройстве и доступны до перезагрузки
              страницы.
            </p>
            <label
              className="drop"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                upload(e.dataTransfer.files[0]);
              }}
            >
              <FileSpreadsheet size={36} />
              Выберите или перетащите CSV
              <small>UTF-8 · до 2 МБ · до 10 000 строк</small>
              <input
                type="file"
                accept=".csv"
                onChange={(e) => {
                  upload(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
            {error && <p role="alert">{error}</p>}
            <pre>date,category,value,count{"\n"}2026-09-01,Спорт,4200,3</pre>
            <p>
              Дата, категория, сумма и количество. Разделитель — запятая или
              точка с запятой.
            </p>
            <button onClick={() => plotDownload(demos[0].slice(0, 15))}>
              <Download />
              Скачать пример
            </button>
          </>
        ) : (
          <>
            <p>Вернуть исходную панель продаж и удалить импорт из памяти?</p>
            <button
              className="primary"
              onClick={() => {
                save(initial);
                setCustom([]);
                select(0);
              }}
            >
              Сбросить
            </button>
          </>
        )}
      </dialog>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
