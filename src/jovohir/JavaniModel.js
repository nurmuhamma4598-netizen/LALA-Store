export const ages = ["0-1", "1-3", "3-7"];
export const normalize = (value) =>
  value.trim().toLowerCase().replaceAll("ё", "е").replace(/\s+/g, " ");

const swatches = new Map(
  Object.entries({
    белый: "#ffffff",
    голубой: "#9dcaed",
    желтый: "#ffda67",
    зеленый: "#91b398",
    розовый: "#efb0bf",
    серый: "#b1b5c0",
    бежевый: "#e3cfb1",
    черный: "#191919",
    красный: "#dc394b",
    синий: "#365bb5",
    оранжевый: "#f88b32",
    фиолетовый: "#8757ac",
    коричневый: "#895b43",
    сиреневый: "#c4a2db",
    молочный: "#fff8e7",
    бирюзовый: "#48beb9",
    бордовый: "#842749",
    персиковый: "#ffbe9d",
  }),
);

export function colorLabel(value) {
  return /(?:ого|его)$/i.test(value.trim()) ? "Оттенки " + value : value;
}

export function colorSwatch(value, hex) {
  if (/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(hex)) return hex;
  const name = normalize(value);
  const key =
    name === "голубого"
      ? "голубой"
      : name.replace(/ого$/, "ый").replace(/его$/, "ий");
  return (
    swatches.get(key) ??
    "linear-gradient(135deg, #f5f5f5 45%, #81889a 45% 55%, #f5f5f5 55%)"
  );
}

// URL и select возвращают строки. В запросах сохраняем тип ID из API.
export function sameId(a, b) {
  return a == null || b == null
    ? a == null && b == null
    : String(a) === String(b);
}

export function orderedCategories(categories) {
  return categories
    .map((c, index) => ({
      ...c,
      order: Number.isFinite(c.order) ? c.order : index + 1,
    }))
    .sort((a, b) => a.order - b.order);
}

export function categoryRows(categories) {
  return categories
    .filter((c) => c.parentId == null)
    .flatMap((c) => [
      c,
      ...categories.filter((child) => sameId(child.parentId, c.id)),
    ]);
}

export function matches(product, query) {
  return normalize(query)
    .split(" ")
    .every((word) => normalize(product.name).includes(word));
}
export function inCategory(product, id, categories) {
  return (
    id == null ||
    id === "" ||
    sameId(product.categoryId, id) ||
    categories.some(
      (c) => sameId(c.id, product.categoryId) && sameId(c.parentId, id),
    )
  );
}
export function priceLimit(products) {
  return products.reduce((max, p) => Math.max(max, p.price), 1);
}
// URL может быть скопирован из старой версии каталога или исправлен вручную.
export function catalogParams(input, products, categories) {
  const params = new URLSearchParams(input);
  const limit = priceLimit(products);
  for (const field of ["min", "max"]) {
    const raw = params.get(field);
    if (raw === null) continue;
    if (!/^\d+$/.test(raw)) params.delete(field);
    else params.set(field, String(Math.min(limit, Number(raw))));
  }
  if (Number(params.get("min")) > Number(params.get("max") ?? limit)) {
    const min = params.get("min");
    params.set("min", params.get("max"));
    params.set("max", min);
  }
  const options = {
    age: ages,
    color: products.map((p) => p.color),
    size: products.map((p) => String(p.size)),
  };
  for (const [key, values] of Object.entries(options)) {
    const valid = new Set(values);
    const selected = [
      ...new Set(
        (params.get(key) || "").split(",").filter((v) => valid.has(v)),
      ),
    ];
    if (selected.length) params.set(key, selected.join(","));
    else params.delete(key);
  }
  for (const [key, values] of Object.entries({
    category: categories.map((c) => String(c.id)),
    sort: ["desc", "title"],
    view: ["grid", "large", "list"],
  })) {
    if (!values.includes(params.get(key))) params.delete(key);
  }
  return params;
}
export function filterProducts(products, categories, params) {
  const get = (k) => params.get(k);
  const filtered = products.filter(
    (p) =>
      matches(p, get("q") || "") &&
      inCategory(p, get("category"), categories) &&
      ["color", "size", "age"].every(
        (k) => !get(k) || get(k).split(",").includes(String(p[k])),
      ) &&
      (!get("min") || p.price >= Number(get("min"))) &&
      (!get("max") || p.price <= Number(get("max"))),
  );
  if (get("sort") === "title")
    return filtered.sort((a, b) => a.name.localeCompare(b.name, "ru"));
  return filtered.sort(
    (a, b) => (get("sort") === "desc" ? -1 : 1) * (a.price - b.price),
  );
}
export function categoryError(categories, name, id) {
  if (!name.trim()) return "Введите название категории";
  if (
    categories.some(
      (c) => !sameId(c.id, id) && normalize(c.name) === normalize(name),
    )
  )
    return "Категория с таким названием уже существует";
}
export function deletionError(category, categories, products) {
  if (products.some((p) => inCategory(p, category.id, categories)))
    return "Нельзя удалить категорию с товарами. Сначала перенесите товары.";
  if (categories.some((c) => sameId(c.parentId, category.id)))
    return "Сначала удалите подкатегории.";
}

export function categoryChangeError(method, id, data, categories, products) {
  const target = categories.find((c) => sameId(c.id, id));
  if (method !== "POST" && !target)
    return "Категория уже удалена. Обновите список.";
  if (method === "DELETE") return deletionError(target, categories, products);
  if (data.name === undefined && method === "PATCH") return;
  const error = categoryError(categories, data.name, id);
  if (error) return error;
  if (data.parentId != null) {
    const parent = categories.find((c) => sameId(c.id, data.parentId));
    if (!parent || parent.parentId != null || sameId(parent.id, id))
      return "Выберите существующую основную категорию";
    if (target && categories.some((c) => sameId(c.parentId, id)))
      return "Сначала перенесите подкатегории";
  }
}

export function ageLabel(age) {
  return (
    age.replace("-", "–") +
    " " +
    ({ "0-1": "год", "1-3": "года", "3-7": "лет" }[age] || "лет")
  );
}
