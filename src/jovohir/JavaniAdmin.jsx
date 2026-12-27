import "./JavaniStyles.css";
import { useState, useRef } from "react";
import {
  LuArrowUp as ArrowUp,
  LuArrowDown as ArrowDown,
  LuPencil as Pencil,
  LuTrash2 as Trash2,
  LuPlus as Plus,
  LuFolder as Folder,
  LuCornerDownRight as CornerDownRight,
  LuCircleCheckBig as CheckCircle2,
  LuCircleAlert as CircleAlert,
} from "react-icons/lu";

import {
  categoryError,
  deletionError,
  inCategory,
  sameId,
  categoryRows,
  orderedCategories,
} from "./JavaniModel";
import { Link } from "react-router-dom";

export function JavaniAdmin({ products, categories: data, save, refresh }) {
  const categories = orderedCategories(data);
  const siblings = (parentId) =>
    categories.filter((c) => sameId(c.parentId, parentId));
  const stale = "Изменения сохранены, но список не удалось обновить.";
  const [edit, setEdit] = useState(null),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  const actions = useRef(null);
  const count = (c) =>
    products.filter((p) => inCategory(p, c.id, categories)).length;
  function start(c) {
    if (busy) return;
    if (c && edit !== c && (!sameId(edit?.id, c.id) || !edit))
      actions.current.scrollIntoView({ block: "nearest" });
    setEdit(c);
    setMessage("");
  }
  async function change(method, id, data) {
    if (busy) return;
    setBusy(true);
    try {
      const result = await save(method, id, data);
      if (typeof result === "string" && result) {
        setMessage(result);
        return;
      }
      setEdit(null);
      setMessage(result?.refreshFailed ? stale : "Изменения сохранены");
    } catch {
      setMessage("Ошибка записи. Проверьте подключение к JSON Server.");
    } finally {
      setBusy(false);
    }
  }
  async function retryRefresh() {
    setBusy(true);
    try {
      await refresh();
      setMessage("Список обновлён");
    } catch {
      setMessage(stale);
    } finally {
      setBusy(false);
    }
  }
  function submit(e) {
    e.preventDefault();
    if (busy || edit.remove) return;
    const error = categoryError(categories, edit.name, edit.id);
    if (error) return setMessage(error);
    const current = categories.find((c) => sameId(c.id, edit.id));
    const payload = {
      name: edit.name.trim().replace(/\s+/g, " "),
      parentId: edit.parentId,
    };
    if (!current || !sameId(current.parentId, edit.parentId)) {
      payload.order =
        1 + Math.max(0, ...siblings(edit.parentId).map((c) => c.order));
    }
    change(edit.id != null ? "PATCH" : "POST", edit.id, payload);
  }
  function move(c, direction) {
    const group = siblings(c.parentId);
    const i = group.indexOf(c) + direction;
    const first = group[i].order;
    const second = group[i + direction]?.order ?? first + 2 * direction;
    change("PATCH", c.id, { order: (first + second) / 2 });
  }
  const roots = siblings(null);
  const rows = categoryRows(categories);
  return (
    <section className="javani wrap categories py-8">
      <div
        ref={actions}
        className="flex gap-3 items-center justify-between flex-wrap mb-5"
      >
        <h1>Категории</h1>
        <button
          className="yellow px-6"
          disabled={busy || !!edit}
          onClick={() => start({ name: "", parentId: null })}
        >
          <Plus size={18} />
          Добавить
        </button>
      </div>
      {edit && (
        <form
          key={edit.id ?? "new"}
          onKeyDown={(e) => {
            if (e.key === "Escape") start(null);
          }}
          onSubmit={submit}
          className="category-form"
        >
          {edit.remove ? (
            <b className="wrap-anywhere">Удалить «{edit.name}»?</b>
          ) : (
            <>
              <label>
                Название
                <input
                  autoFocus
                  disabled={busy}
                  className="field bg-white grow"
                  aria-label="Название категории"
                  placeholder="Название категории"
                  maxLength={65}
                  value={edit.name}
                  onChange={(e) => start({ ...edit, name: e.target.value })}
                />
              </label>
              <label>
                Родительская категория
                <select
                  aria-label="Родительская категория"
                  className="field max-w-full bg-white grow"
                  disabled={
                    busy ||
                    (edit.id != null &&
                      categories.some((c) => sameId(c.parentId, edit.id)))
                  }
                  value={edit.parentId ?? ""}
                  onChange={(e) =>
                    start({
                      ...edit,
                      parentId:
                        roots.find((c) => sameId(c.id, e.target.value))?.id ??
                        null,
                    })
                  }
                >
                  <option value="">Основная категория</option>
                  {roots
                    .filter((c) => !sameId(c.id, edit.id))
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                </select>
              </label>
            </>
          )}
          {edit.remove ? (
            <button
              className="delete-confirm"
              type="button"
              disabled={busy}
              onClick={() => change("DELETE", edit.id)}
            >
              Да, удалить
            </button>
          ) : (
            <button disabled={busy} className="yellow px-5">
              Сохранить
            </button>
          )}
          <button
            autoFocus={!!edit.remove}
            type="button"
            disabled={busy}
            onClick={() => start(null)}
          >
            Отмена
          </button>
        </form>
      )}
      {message && (
        <p role="status" className="category-notice">
          {message === "Изменения сохранены" ||
          message === "Список обновлён" ? (
            <CheckCircle2 size={18} />
          ) : (
            <CircleAlert size={18} />
          )}
          {message}
          {message === stale && refresh && (
            <button
              className="underline"
              disabled={busy}
              onClick={retryRefresh}
            >
              Обновить список
            </button>
          )}
        </p>
      )}
      <div className="category-grid">
        <div className="category-head">
          <span>Категория</span>
          <span>Товаров</span>
          <span>Действия</span>
        </div>
        {rows.map((c) => {
          const group = siblings(c.parentId);
          return (
            <div
              key={c.id}
              className={
                "category-row " + (c.parentId != null ? "sub" : "root")
              }
            >
              <Link to={"/catalog?category=" + encodeURIComponent(c.id)}>
                {c.parentId != null ? (
                  <CornerDownRight size={16} />
                ) : (
                  <Folder size={19} />
                )}
                <span>{c.name}</span>
              </Link>
              <span className="row-count">{count(c)}</span>
              <div className="row-actions">
                {[ArrowUp, ArrowDown, Pencil, Trash2].map((Icon, i) => (
                  <button
                    key={i}
                    title={
                      ["Выше", "Ниже", "Изменить", "Удалить"][i] + " " + c.name
                    }
                    className="p-1.5 hover:bg-amber-100 rounded-md"
                    disabled={
                      busy ||
                      !!edit ||
                      (i < 2 && !group[group.indexOf(c) + (i ? 1 : -1)])
                    }
                    onClick={() => {
                      if (i < 2) return move(c, i ? 1 : -1);
                      if (i === 2) return start(c);
                      const error = deletionError(c, categories, products);
                      if (error) {
                        actions.current.scrollIntoView({ block: "start" });
                        setEdit(null);
                        return setMessage(error);
                      }
                      start({ ...c, remove: true });
                    }}
                  >
                    <Icon size={17} />
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      {!rows.length && <p className="my-4">Ничего не найдено</p>}
    </section>
  );
}
