import { inr2 } from "../utils/format";

/* Dark part = what he paid, green part = what he keeps. Whole bar = selling price. */
export default function PriceBar({ buy, sell, maxSell }) {
  const total = (sell / maxSell) * 100;
  const paid = (Math.min(buy, sell) / sell) * 100;

  return (
    <div
      className="price-bar"
      role="img"
      aria-label={`Buy ${inr2.format(buy)}, sell ${inr2.format(sell)} per piece`}
    >
      <div className="price-bar-inner" style={{ width: `${total}%` }}>
        <div className="price-paid" style={{ width: `${paid}%` }} />
        <div className="price-kept" />
      </div>
    </div>
  );
}
