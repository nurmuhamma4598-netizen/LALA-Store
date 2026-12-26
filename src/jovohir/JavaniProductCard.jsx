import "./JavaniStyles.css";
import { LuHeart as Heart, LuCheck as Check } from "react-icons/lu";
import { ageLabel } from "./JavaniModel";
export function JavaniPhoto({ product: p }) {
  return p.image ? (
    <img
      src={p.image}
      alt={p.name}
      className="aspect-square object-cover w-full"
    />
  ) : (
    <div
      role="img"
      aria-label={p.name}
      className="aspect-square javani-sample-photo"
      style={{
        backgroundSize: "400% 300%",
        backgroundPosition:
          ((p.photo % 4) * 100) / 3 + "% " + Math.floor(p.photo / 4) * 50 + "%",
      }}
    />
  );
}

export function JavaniProductCard({
  product: p,
  onAdd,
  onOpen,
  favorite,
  onFavorite,
  quantity,
  heart,
}) {
  const unavailable = p.status === "Нет в наличии";
  const ProductLink = onOpen ? "button" : "div";
  const openProps = onOpen ? { type: "button", onClick: () => onOpen(p) } : {};
  return (
    <article
      data-stock={unavailable ? "out" : "available"}
      className="javani product flex flex-col text-center"
    >
      <div className="relative">
        <ProductLink
          className="photo-frame block w-full overflow-hidden"
          {...openProps}
        >
          <JavaniPhoto product={p} />
        </ProductLink>
        <span
          data-available={p.status === "В наличии"}
          className={
            "badge " +
            (unavailable
              ? "bg-[#fa8583]"
              : p.status === "На складе"
                ? "bg-[#8dc8ff]"
                : "bg-[#d6f96c]")
          }
        >
          {p.status}
        </span>
        <div className="absolute right-2 top-2">
          {heart ?? (
            <button
              aria-label={"Избранное " + p.name}
              type="button"
              disabled={!onFavorite}
              title={
                !onFavorite
                  ? "Избранное доступно в общей версии магазина"
                  : undefined
              }
              aria-pressed={favorite}
              onClick={() => onFavorite(p)}
              className="love bg-white/95 rounded-full p-1.5"
            >
              <Heart size={15} fill={favorite ? "#ffca42" : "none"} />
            </button>
          )}
        </div>
      </div>
      <div className="flex flex-col grow items-center">
        <ProductLink
          className="product-name font-bold grow flex items-center"
          {...openProps}
        >
          {p.name}
        </ProductLink>
        <span className="product-meta">
          Размер {p.size}
          {p.age && <> · {ageLabel(p.age)}</>}
        </span>
        <b className="product-price">
          {p.price.toLocaleString("ru-RU")} ₽<small> / шт</small>
        </b>
        <button
          className="yellow w-full"
          type="button"
          title={
            !onAdd && !unavailable
              ? "Корзина доступна в общей версии магазина"
              : undefined
          }
          disabled={unavailable || !onAdd}
          onClick={() => onAdd(p)}
        >
          {unavailable ? (
            "Нет в наличии"
          ) : quantity ? (
            <>
              <Check size={15} /> В корзине · {quantity}
            </>
          ) : (
            "В корзину"
          )}
        </button>
      </div>
    </article>
  );
}
