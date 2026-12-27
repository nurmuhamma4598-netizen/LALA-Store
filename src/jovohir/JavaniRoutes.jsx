import { useState, useEffect, useRef, useMemo } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { categoryChangeError, orderedCategories, sameId } from "./JavaniModel";
import { JavaniAdmin } from "./JavaniAdmin";
import { JavaniCatalog } from "./JavaniCatalog";
import { JavaniAgeSection } from "./JavaniAgeSection";
import { JavaniSearchBar } from "./JavaniSearchBar";
function makeClient(apiBase) {
  return async function api(path, options) {
    const result = await fetch(apiBase + "/" + path, options);
    if (!result.ok) throw Error(result.status);
    if (options?.method) {
      // Запись уже подтверждена HTTP-статусом. Тело может быть пустым.
      return result.status === 204 ? null : result.json().catch(() => null);
    }
    return result.json();
  };
}

export function JavaniRoutes({ apiBase = "/api", card, showSearch = true }) {
  const api = useMemo(() => makeClient(apiBase), [apiBase]);
  const [products, setProducts] = useState([]),
    [categories, setCategories] = useState([]),
    [status, setStatus] = useState("Загрузка…");

  const location = useLocation();

  const updates = useRef(null);
  function load() {
    Promise.all([api("products"), api("categories")])
      .then(([p, c]) => {
        setProducts(p);
        setCategories(c);
        setStatus("");
      })
      .catch(() =>
        setStatus(
          "Не удалось загрузить товары. Проверьте подключение к JSON Server.",
        ),
      );
  }
  useEffect(load, [api]);
  useEffect(() => {
    if (!window.BroadcastChannel) return;
    const channel = new BroadcastChannel("lala-categories");
    updates.current = channel;
    channel.onmessage = () =>
      api("categories")
        .then(setCategories)
        .catch(() => {});
    return () => {
      updates.current = null;
      channel.close();
    };
  }, [api]);

  useEffect(() => {
    if (!location.state?.filterUpdate) window.scrollTo(0, 0);
  }, [location]);
  async function refresh() {
    setCategories(await api("categories"));
  }
  async function save(method, id, data) {
    // Во время редактирования другая вкладка могла добавить товары или подкатегории.
    let latest, items;
    try {
      [latest, items] = await Promise.all([api("categories"), api("products")]);
    } catch {
      return "Не удалось проверить данные перед сохранением. Повторите попытку.";
    }
    setCategories(latest);
    setProducts(items);
    const problem = categoryChangeError(method, id, data, latest, items);
    if (problem) return problem;
    const saved = await api(
      "categories" + (id != null ? "/" + encodeURIComponent(id) : ""),
      {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      },
    );
    // Если повторный GET недоступен, показываем подтверждённое изменение.
    if (method === "DELETE") {
      setCategories(latest.filter((c) => !sameId(c.id, id)));
    } else if (method === "PATCH") {
      setCategories(
        latest.map((c) => (sameId(c.id, id) ? { ...c, ...data, ...saved } : c)),
      );
    } else if (saved?.id != null) {
      setCategories([...latest, { ...data, ...saved }]);
    }
    updates.current?.postMessage("changed");
    try {
      await refresh();
    } catch {
      return { refreshFailed: true };
    }
  }

  if (status)
    return (
      <div className="p-10 text-center">
        {status}
        {status !== "Загрузка…" && (
          <button
            className="block m-auto underline"
            onClick={() => {
              setStatus("Загрузка…");
              load();
            }}
          >
            Повторить
          </button>
        )}
      </div>
    );

  const query = new URLSearchParams(location.search).get("q") || "";
  return (
    <div className="pb-12">
      {showSearch && ["/catalog", "/search"].includes(location.pathname) && (
        <div className="flex mx-auto px-4 pt-6 max-w-2xl">
          <JavaniSearchBar
            key={location.pathname + query}
            products={products}
          />
        </div>
      )}
      <Routes>
        {["/catalog", "/search"].map((path) => (
          <Route
            key={path}
            path={path}
            element={
              <JavaniCatalog
                card={card}
                products={products}
                categories={orderedCategories(categories)}
              />
            }
          />
        ))}
        <Route path="/landing" element={<JavaniAgeSection />} />
        <Route
          path="/admin/categories"
          element={
            <JavaniAdmin
              products={products}
              categories={categories}
              save={save}
              refresh={refresh}
            />
          }
        />
      </Routes>
    </div>
  );
}
