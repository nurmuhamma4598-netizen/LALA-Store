export const ages = ["0-1", "1-3", "3-7"];
export const normalize = (value) =>
  value.trim().toLowerCase().replaceAll("ё", "е").replace(/\s+/g, " ");
export function matches(product, query) {
  return normalize(query)
    .split(" ")
    .every((word) => normalize(product.name).includes(word));
}
export function inCategory(product, id, categories) {
  return (
    !id ||
    product.categoryId == id ||
    categories.some((c) => c.id == product.categoryId && c.parentId == id)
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
    categories.some((c) => c.id !== id && normalize(c.name) === normalize(name))
  )
    return "Категория с таким названием уже существует";
}
export function deletionError(category, categories, products) {
  if (products.some((p) => inCategory(p, category.id, categories)))
    return "Нельзя удалить категорию с товарами. Сначала перенесите товары.";
  if (categories.some((c) => c.parentId === category.id))
    return "Сначала удалите подкатегории.";
}

export function categoryChangeError(method, id, data, categories, products) {
  const target = categories.find((c) => c.id === id);
  if (method !== "POST" && !target)
    return "Категория уже удалена. Обновите список.";
  if (method === "DELETE") return deletionError(target, categories, products);
  if (data.name === undefined && method === "PATCH") return;
  const error = categoryError(categories, data.name, id);
  if (error) return error;
  if (data.parentId != null) {
    const parent = categories.find((c) => c.id === data.parentId);
    if (!parent || parent.parentId != null || parent.id === id)
      return "Выберите существующую основную категорию";
    if (target && categories.some((c) => c.parentId === id))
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
