import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  filterProducts,
  categoryError,
  deletionError,
  catalogParams,
  categoryChangeError,
  sameId,
  categoryRows,
  orderedCategories,
  colorSwatch,
  colorLabel,
  inCategory,
} from "./JavaniModel.js";
const { products, categories } = JSON.parse(
  readFileSync(new URL("./JavaniDb.example.json", import.meta.url)),
);
const filter = (query) =>
  filterProducts(products, categories, new URLSearchParams(query));
const clean = (query) =>
  catalogParams(new URLSearchParams(query), products, categories);
test("Диапазон цен упорядочен, нечисловые значения и устаревшие параметры отброшены", () => {
  const params = clean("min=800&max=200&category=1");
  assert.equal(params.get("min"), "200");
  assert.equal(params.get("max"), "800");
  assert.equal(filter(params).length, 29);
  assert.equal(
    clean("min=NaN&max=-5&category=77&size=нет&age=99&view=bad").toString(),
    "",
  );
  assert.equal(filter(clean("max=0")).length, 0);
});
test("Ссылка на результаты поиска сохраняет активные варианты и сортировку", () => {
  const params = clean(
    "q=боди&size=56,56,нет&age=0-1&color=розового&max=500&sort=desc&view=list",
  );
  assert.equal(params.get("size"), "56");
  assert.equal(params.get("view"), "list");
  assert.equal(params.get("sort"), "desc");
  assert.deepEqual(
    filter(params).map((p) => p.id),
    [1],
  );
  assert.equal(clean(params).toString(), params.toString());
});
test("Числовые размеры товара сравниваются со строкой в URL", () => {
  const data = [{ ...products[0], size: 56 }];
  const params = catalogParams("size=56", data, categories);
  assert.equal(params.get("size"), "56");
  assert.equal(filterProducts(data, categories, params).length, 1);
});
test("После изменений в соседней вкладке нельзя создать дубль, потерять родителя или удалить занятый раздел", () => {
  const check = (method, id, data) =>
    categoryChangeError(method, id, data, categories, products);
  assert.ok(check("POST", null, { name: " БОДИ " }));
  assert.ok(check("POST", null, { name: "Тест", parentId: 999 }));
  assert.ok(check("PATCH", 1, { name: "Одежда", parentId: 7 }));
  assert.ok(check("DELETE", 1));
  assert.ok(check("DELETE", 999));
  assert.equal(check("DELETE", 7), undefined);
  assert.equal(
    check("POST", null, { name: "Детские пижамы", parentId: 1 }),
    undefined,
  );
  assert.equal(
    check("POST", undefined, { name: "Детские пижамы", parentId: 1 }),
    undefined,
  );
});
test("По запросу боди выводятся только боди", () => {
  const found = filter("q=БоДи");
  assert.equal(found.length, 24);
  assert.ok(found.every((p) => p.categoryId === 2));
  assert.equal(filter("q=лошадь").length, 0);
});
test("Цена, возраст, размер и цвет действуют вместе", () => {
  const found = filter("age=0-1&color=розового&min=300&max=380&size=56");
  assert.deepEqual(
    found.map((p) => p.id),
    [1],
  );
  assert.equal(filter("").length, products.length);
});
test("Категория включает вложенные товары, возрастные ссылки работают", () => {
  assert.equal(filter("category=1").length, 36);
  for (const a of ["0-1", "1-3", "3-7"]) assert.ok(filter("age=" + a).length);
});
test("Запрет дублей и удаления категорий с товарами", () => {
  assert.ok(categoryError(categories, "  БОДИ "));
  assert.ok(deletionError(categories[0], categories, products));
  assert.ok(deletionError(categories[1], categories, products));
  assert.equal(deletionError(categories[6], categories, products), undefined);
});

test("Строки и числа из URL сравниваются без потери нулей", () => {
  assert.ok(sameId("0", 0));
  assert.ok(!sameId(0, null));
  assert.ok(!sameId("01", 1));
  assert.ok(!sameId("null", null));
  assert.equal(categoryError(categories, "Боди", "2"), undefined);
  assert.ok(
    categoryChangeError(
      "PATCH",
      "1",
      { name: "Одежда", parentId: "1" },
      categories,
      [],
    ),
  );
});

test("Строковая подкатегория с родителем 0 видна в фильтре и защищена от удаления", () => {
  const root = { id: 0, name: "Дети" };
  const child = { id: "kids&sale", parentId: "0", name: "Акции" };
  const rows = [child, root];
  const product = { ...products[0], categoryId: child.id };
  assert.deepEqual(categoryRows(rows), [root, child]);
  assert.ok(inCategory(product, 0, rows));
  assert.ok(!inCategory({ ...product, categoryId: "1" }, 0, rows));
  assert.ok(deletionError(root, rows, []));
  assert.ok(deletionError(child, rows, [product]));
  assert.equal(
    categoryChangeError(
      "PATCH",
      child.id,
      { name: child.name, parentId: 0 },
      rows,
      [],
    ),
    undefined,
  );
  const params = catalogParams("category=kids%26sale", [product], rows);
  assert.equal(params.get("category"), child.id);
  assert.deepEqual(filterProducts([product], rows, params), [product]);
});

test("Порядок категорий не зависит от формата ID", () => {
  const data = [{ id: "kids" }, { id: "01" }, { id: 0, order: 1.5 }];
  const sorted = orderedCategories(data);
  assert.deepEqual(
    sorted.map((c) => c.id),
    ["kids", 0, "01"],
  );
  assert.deepEqual(
    sorted.map((c) => c.order),
    [1, 1.5, 2],
  );
  assert.equal(data[0].order, undefined);
});

test("Палитра покрывает демо-базу и разные формы названий", () => {
  for (const p of products)
    assert.match(colorSwatch(p.color), /^#[0-9a-f]{6}$/);
  assert.equal(colorSwatch("  ЧЁРНЫЙ "), colorSwatch("черного"));
  assert.equal(colorSwatch("бежевого"), "#e3cfb1");
  assert.equal(colorSwatch("бежевый"), "#e3cfb1");
  assert.equal(colorSwatch("синего"), colorSwatch("синий"));
  assert.equal(colorLabel("голубого"), "Оттенки голубого");
  assert.equal(colorLabel("чёрный"), "чёрный");
  assert.equal(colorSwatch("пыльная роза", "#d59a9a"), "#d59a9a");
  assert.match(colorSwatch("неизвестный", "url(bad)"), /^linear-gradient/);
});
