import type { PriceState } from "./types";

const fmt = (n: number) =>
  n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: n < 1 ? 6 : 2 });

export function PriceRow({ symbol, state }: { symbol: string; state?: PriceState }) {
  if (!state) {
    return (
      <div className="row">
        <span className="sym">{symbol.replace("USDT", "")}</span>
        <span className="price muted">—</span>
      </div>
    );
  }
  const dir = state.prev === null || state.price === state.prev ? "" : state.price > state.prev ? "up" : "down";
  return (
    <div className="row">
      <span className="sym">{symbol.replace("USDT", "")}</span>
      {/* key değişince span yeniden oluşur, animasyon baştan oynar */}
      <span key={state.time} className={`price ${dir}`}>
        {fmt(state.price)}
      </span>
    </div>
  );
}
