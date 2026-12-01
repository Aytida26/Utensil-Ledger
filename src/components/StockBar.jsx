export default function StockBar({ pct }) {
  const low = pct < 0.2;
  return (
    <div className="stock-bar">
      <div
        className={low ? "stock-fill stock-fill-low" : "stock-fill stock-fill-ok"}
        style={{ width: `${pct * 100}%` }}
      />
    </div>
  );
}
