import "./JavaniStyles.css";
import {
  LuSearch as Search,
  LuArrowUpRight as ArrowUpRight,
  LuX as X,
} from "react-icons/lu";
import { useState, useRef, useId } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { matches } from "./JavaniModel";
import { JavaniPhoto } from "./JavaniProductCard";
export function JavaniSearchBar({ products, onClose }) {
  const [params] = useSearchParams();
  const query = params.get("q") || "";
  return (
    <SearchInput
      key={query}
      query={query}
      products={products}
      onClose={onClose}
    />
  );
}
function SearchInput({ query, products, onClose }) {
  const [q, setQ] = useState(query);
  const [show, setShow] = useState(false);
  const [active, setActive] = useState(-1);
  const input = useRef(null);
  const listId = useId();
  const navigate = useNavigate();
  const suggestions = [];
  if (q.trim()) {
    const seen = new Set();
    for (const product of products) {
      if (!matches(product, q) || seen.has(product.name)) continue;
      seen.add(product.name);
      suggestions.push(product);
      if (suggestions.length === 6) break;
    }
  }
  const expanded = show && Boolean(q.trim());
  const selected = expanded ? suggestions[active] : null;
  function submit(value) {
    setShow(false);
    setActive(-1);
    setQ(value.trim());
    input.current?.blur();
    onClose?.();
    navigate(
      value.trim()
        ? "/search?q=" + encodeURIComponent(value.trim())
        : "/catalog",
    );
  }
  function keydown(e) {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Escape") {
      e.preventDefault();
      if (expanded) {
        setShow(false);
        setActive(-1);
      } else onClose?.();
    }
    if (["ArrowDown", "ArrowUp"].includes(e.key) && suggestions.length) {
      e.preventDefault();
      setShow(true);
      const n = suggestions.length;
      const index =
        e.key === "ArrowDown"
          ? (active + 1) % n
          : active <= 0
            ? n - 1
            : active - 1;
      setActive(index);
      requestAnimationFrame(() =>
        document
          .getElementById(listId + "-" + index)
          ?.scrollIntoView({ block: "nearest" }),
      );
    }
  }
  return (
    <form
      role="search"
      className="javani search-bar relative flex flex-1 items-center rounded-full min-w-0"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setShow(false);
          setActive(-1);
        }
      }}
      onSubmit={(e) => {
        e.preventDefault();
        submit(selected?.name ?? q);
      }}
    >
      <Search size={19} className="mx-3 text-gray-500 shrink-0" />
      <input
        ref={input}
        aria-label="Поиск"
        aria-autocomplete="list"
        aria-controls={expanded ? listId : undefined}
        aria-expanded={expanded}
        aria-activedescendant={selected ? listId + "-" + active : undefined}
        role="combobox"
        autoComplete="off"
        autoFocus={!!onClose}
        onKeyDown={keydown}
        className="py-2 flex-1 min-w-0 outline-none"
        type="search"
        value={q}
        placeholder="Найти товар"
        onFocus={() => setShow(true)}
        onClick={() => setShow(true)}
        onChange={(e) => {
          setQ(e.target.value);
          setShow(true);
          setActive(-1);
        }}
      />
      {q && (
        <button
          type="button"
          className="p-2"
          aria-label="Очистить поиск"
          onClick={() => {
            setQ("");
            setActive(-1);
            input.current?.focus();
          }}
        >
          <X size={16} />
        </button>
      )}
      <button className="yellow px-5 md:px-9">Найти</button>
      {expanded && (
        <div
          className="suggestions"
          id={listId}
          role="listbox"
          aria-label="Подсказки"
        >
          {suggestions.length ? (
            suggestions.map((item, i) => (
              <div
                key={item.name}
                id={listId + "-" + i}
                role="option"
                aria-selected={active === i}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => submit(item.name)}
              >
                <div
                  className="size-11 shrink-0 rounded-lg overflow-hidden"
                  aria-hidden="true"
                >
                  <JavaniPhoto product={item} />
                </div>
                <span className="grow">{item.name}</span>
                <ArrowUpRight size={17} className="shrink-0" />
              </div>
            ))
          ) : (
            <div role="option" aria-disabled="true" aria-selected="false">
              Ничего не найдено
            </div>
          )}
        </div>
      )}
    </form>
  );
}
