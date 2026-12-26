import "./JavaniStyles.css";
import { useState, useEffect, useRef } from "react";
import { Link, useSearchParams, useLocation } from "react-router-dom";
import {
  LuGrid3X3 as Grid3x3,
  LuLayoutGrid as LayoutGrid,
  LuList as List,
  LuSlidersHorizontal as SlidersHorizontal,
  LuChevronDown as ChevronDown,
  LuX as X,
  LuSearchX as SearchX,
} from "react-icons/lu";

import {
  filterProducts,
  ages,
  catalogParams,
  priceLimit,
  matches,
  ageLabel,
} from "./JavaniModel";
import { JavaniProductCard } from "./JavaniProductCard";

const swatches = {
  белого: "#fff",
  голубого: "#9dcaed",
  жёлтого: "#ffda67",
  зелёного: "#91b398",
  розового: "#efb0bf",
  серого: "#b1b5c0",
};
function Group({ title, children, open = true }) {
  return (
    <details open={open}>
      <summary className="flex items-center justify-between font-bold cursor-pointer">
        {title}
        <ChevronDown size={18} />
      </summary>
      {children}
    </details>
  );
}
function PriceField({ label, value, placeholder, min, max, onChange }) {
  const [draft, setDraft] = useState(null);
  return (
    <label className="price-field">
      {label}
      <input
        className="w-full"
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        placeholder={String(placeholder)}
        value={draft ?? value}
        onChange={(e) => {
          const raw = e.target.value;
          setDraft(raw);
          // При вводе «500» промежуточное «5» может быть меньше нижней границы.
          onChange(
            raw === ""
              ? ""
              : Math.max(min, Math.min(max, Math.round(Number(raw)))),
          );
        }}
        onBlur={() => setDraft(null)}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
      />
    </label>
  );
}
export function JavaniCatalog({ products, categories, card }) {
  const [raw, set] = useSearchParams(),
    [mobile, setMobile] = useState(false);
  const params = catalogParams(raw, products, categories);
  const canonical = params.toString();
  const filterPanel = useRef(null);
  const filterButton = useRef(null);
  useEffect(() => {
    if (raw.toString() !== canonical) set(canonical, { replace: true });
  }, [raw, canonical, set]);
  useEffect(() => {
    if (!mobile) return;
    const desktop = window.matchMedia("(min-width: 768px)");
    function resize() {
      if (desktop.matches) setMobile(false);
    }
    desktop.addEventListener("change", resize);
    const panel = filterPanel.current;
    panel.querySelector("button").focus();
    function trapFocus(event) {
      if (event.key !== "Tab") return;
      const focusable = [
        ...panel.querySelectorAll("summary,button,input,select"),
      ].filter((el) => el.getClientRects().length && !el.disabled);
      const first = focusable[0],
        last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    panel.addEventListener("keydown", trapFocus);
    return () => {
      desktop.removeEventListener("change", resize);
      panel.removeEventListener("keydown", trapFocus);
    };
  }, [mobile]);
  function closeFilters() {
    setMobile(false);
    filterButton.current?.focus({ preventScroll: true });
  }
  const get = (k) => params.get(k) || "";
  function update(k, v) {
    const next = new URLSearchParams(params);
    if (v === "") next.delete(k);
    else next.set(k, v);
    set(next, { replace: true, state: { filterUpdate: true } });
  }
  const category = categories.find((c) => c.id == get("category"));
  const search = useLocation().pathname === "/search";
  const title = search ? "Результаты поиска" : category?.name || "Каталог";
  const list = filterProducts(products, categories, params);
  const view = get("view") || "grid";
  const applied = [];
  if (category) applied.push(["category", category.name, ""]);
  for (const key of ["min", "max"]) {
    if (get(key))
      applied.push([
        key,
        (key === "min" ? "От " : "До ") + get(key) + " ₽",
        "",
      ]);
  }
  for (const key of ["color", "size", "age"]) {
    const values = get(key).split(",").filter(Boolean);
    for (const value of values) {
      const text =
        key === "age"
          ? ageLabel(value)
          : key === "size"
            ? "Размер " + value
            : "Оттенки " + value;
      applied.push([key, text, values.filter((v) => v !== value).join(",")]);
    }
  }
  function checks(k, values) {
    const selected = get(k).split(",").filter(Boolean);
    return (
      <div className={"choices " + k}>
        {values.map((value) => (
          <label key={value} className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              aria-label={k === "color" ? "Оттенки " + value : value}
              className="size-4 accent-[#343b52]"
              checked={selected.includes(value)}
              onChange={(e) =>
                update(
                  k,
                  (e.target.checked
                    ? [...selected, value]
                    : selected.filter((v) => v !== value)
                  ).join(","),
                )
              }
            />
            {k === "color" ? (
              <>
                <span>Оттенки {value}</span>
                <i style={{ background: swatches[value] }} />
              </>
            ) : k === "age" ? (
              ageLabel(value)
            ) : (
              value
            )}
          </label>
        ))}
      </div>
    );
  }
  const limit = priceLimit(products);
  const range = [Number(get("min") || 0), Number(get("max") || limit)];
  const sort = (
    <select
      aria-label="Сортировка"
      value={get("sort")}
      onChange={(e) => update("sort", e.target.value)}
      className="font-semibold max-w-full"
    >
      <option value="">Сначала недорогие</option>
      <option value="desc">Сначала дорогие</option>
      <option value="title">По названию</option>
    </select>
  );
  const reset = () => set(get("q") ? { q: get("q") } : {}, { replace: true });
  const noMatches =
    !list.length && get("q") && !products.some((p) => matches(p, get("q")));
  return (
    <div className="javani">
      <div className="wrap catalog-heading flex items-center gap-3">
        <h1 className="min-w-0 wrap-anywhere">{title}</h1>
        <span aria-live="polite" className="item-count">
          {list.length}
        </span>
      </div>
      <div className="wrap grid md:grid-cols-[195px_1fr] xl:grid-cols-[222px_1fr] gap-5 xl:gap-7">
        <aside
          ref={filterPanel}
          role={mobile ? "dialog" : undefined}
          aria-modal={mobile || undefined}
          aria-label="Фильтры"
          onKeyDown={(e) => mobile && e.key === "Escape" && closeFilters()}
          className={
            "filters " +
            (mobile
              ? "fixed inset-0 bg-white z-40 overflow-y-auto px-4 pb-10"
              : "hidden md:block")
          }
        >
          <h2 className="filter-heading">
            <button
              aria-label="Закрыть фильтры"
              className="md:hidden absolute left-0"
              onClick={closeFilters}
            >
              <X />
            </button>
            Фильтры
          </h2>
          <div className="md:hidden py-3">{sort}</div>
          <Group title="Раздел">
            <select
              aria-label="Раздел"
              className="category-select w-full"
              value={get("category")}
              onChange={(e) => update("category", e.target.value)}
            >
              <option value="">Все разделы</option>
              {categories
                .filter((c) => !c.parentId)
                .flatMap((c) => [
                  c,
                  ...categories.filter((d) => d.parentId === c.id),
                ])
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.parentId ? "— " : ""}
                    {c.name}
                  </option>
                ))}
            </select>
          </Group>
          <Group title="Цена">
            <div className="flex gap-2">
              {["min", "max"].map((k, i) => (
                <PriceField
                  key={k}
                  label={i ? "До" : "От"}
                  placeholder={i ? limit : 0}
                  min={i ? range[0] : 0}
                  max={i ? limit : range[1]}
                  value={get(k)}
                  onChange={(v) => update(k, v)}
                />
              ))}
            </div>
            <div
              className="slider"
              style={{
                "--start": (range[0] / limit) * 100 + "%",
                "--stop": (range[1] / limit) * 100 + "%",
              }}
            >
              {["min", "max"].map((k, i) => (
                <input
                  key={k}
                  aria-label={i ? "Максимальная цена" : "Минимальная цена"}
                  type="range"
                  style={{ zIndex: !i && range[0] === limit ? 1 : 0 }}
                  max={limit}
                  value={range[i]}
                  onChange={(e) =>
                    update(
                      k,
                      i
                        ? Math.max(range[0], +e.target.value)
                        : Math.min(range[1], +e.target.value),
                    )
                  }
                />
              ))}
            </div>
            <div className="flex justify-between text-xs">
              {range.map((v, i) => (
                <span key={i}>{v} ₽</span>
              ))}
            </div>
          </Group>
          <Group title="Цвета">
            {checks("color", [...new Set(products.map((p) => p.color))].sort())}
          </Group>
          <Group title="Размер">
            {checks(
              "size",
              [...new Set(products.map((p) => String(p.size)))].sort((a, b) =>
                a.localeCompare(b, "ru", { numeric: true }),
              ),
            )}
          </Group>
          <Group title="Возраст">{checks("age", ages)}</Group>
          <div className="filter-actions sticky md:static bottom-0 bg-white py-3 flex gap-2">
            <button onClick={reset} className="yellow grow px-4">
              Сбросить
            </button>
            <button className="yellow grow md:hidden!" onClick={closeFilters}>
              Показать ({list.length})
            </button>
          </div>
        </aside>
        <section className="min-w-0">
          <div className="view-bar flex items-center justify-between">
            <div className="hidden md:block">{sort}</div>
            <button
              className="md:hidden flex items-center gap-2 font-bold"
              ref={filterButton}
              onClick={() => setMobile(true)}
            >
              <SlidersHorizontal size={20} />
              Фильтры
            </button>
            <div className="flex gap-2 items-center">
              <b className="hidden md:block">Вид:</b>
              {[Grid3x3, LayoutGrid, List].map((Icon, i) => {
                const mode = ["grid", "large", "list"][i];
                return (
                  <button
                    key={mode}
                    aria-label={["Сетка", "Крупно", "Список"][i]}
                    aria-pressed={view === mode}
                    className="view-option"
                    title={["Сетка", "Крупно", "Список"][i]}
                    onClick={() => update("view", mode)}
                  >
                    <Icon size={18} />
                  </button>
                );
              })}
            </div>
          </div>
          {!!applied.length && (
            <div className="applied flex flex-wrap gap-2">
              {applied.map(([key, text, next]) => (
                <button
                  key={key + text}
                  aria-label={"Убрать фильтр «" + text + "»"}
                  onClick={() => update(key, next)}
                >
                  {text}
                  <X size={14} />
                </button>
              ))}
              <button className="clear" onClick={reset}>
                Сбросить все
              </button>
            </div>
          )}
          {!list.length ? (
            <div className="text-center py-20">
              <div className="empty-symbol">
                <SearchX size={32} />
              </div>
              <h2 className="font-bold text-xl">Ничего не найдено</h2>
              {noMatches ? (
                <>
                  <p className="mt-2 wrap-anywhere">
                    Попробуйте другой запрос или откройте весь каталог.
                  </p>
                  <Link className="yellow px-5 mt-5" to="/catalog">
                    Сбросить фильтры
                  </Link>
                </>
              ) : (
                <button className="yellow px-5 mt-5" onClick={reset}>
                  Сбросить фильтры
                </button>
              )}
            </div>
          ) : (
            <div
              className={
                "products grid gap-x-4 gap-y-7 " +
                (view === "list"
                  ? "rows"
                  : view === "large"
                    ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                    : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5")
              }
            >
              {list.map((p) => (
                <JavaniProductCard key={p.id} product={p} {...card?.(p)} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
