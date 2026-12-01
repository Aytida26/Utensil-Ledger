import { useEffect, useMemo, useState } from "react";
import "./Styles.css";

/* ---------- formatting ---------- */
const inr0 = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const inr2 = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const count = new Intl.NumberFormat("en-IN");
const fmtDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

const CATEGORIES = ["Spoons", "Forks", "Knives", "Cutlery sets", "Other"];

const SORTS = {
  newest: { label: "Newest first", fn: (a, b) => new Date(b.date) - new Date(a.date) || b.id - a.id },
  margin: { label: "Highest margin", fn: (a, b) => b.margin - a.margin },
  stock: { label: "Lowest stock", fn: (a, b) => a.stockPct - b.stockPct },
  name: { label: "Name A to Z", fn: (a, b) => a.name.localeCompare(b.name) },
};

const SERVER_DOWN = "Can't reach the server. Start it with npm run dev and try again.";

/* ---------- talking to the server ---------- */
async function api(path, options) {
  let res;
  try {
    res = await fetch(path, options);
  } catch {
    throw new Error(SERVER_DOWN);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong. Try again.");
  return data;
}

/* ---------- derived numbers for one purchase ---------- */
function derive(p) {
  const buy = p.totalCost / p.qty;
  const stock = Math.max(p.qty - p.sold, 0);
  return {
    ...p,
    buy,
    stock,
    stockPct: stock / p.qty,
    margin: p.sell > 0 ? ((p.sell - buy) / p.sell) * 100 : 0,
    profitSoFar: p.sold * (p.sell - buy),
    retailLeft: stock * p.sell,
  };
}

/* ---------- inline icons ---------- */
const Svg = ({ children, className = "icon" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    {children}
  </svg>
);
const SearchIcon = () => (<Svg><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></Svg>);
const PlusIcon = () => (<Svg><path d="M12 5v14M5 12h14" /></Svg>);
const CloseIcon = () => (<Svg><path d="M6 6l12 12M18 6 6 18" /></Svg>);

/* ---------- small pieces ---------- */
function Stat({ label, value, note, tone = "tone-ink" }) {
  return (
    <div className="stat">
      <p className="stat-label">{label}</p>
      <p className={`stat-value ${tone}`}>{value}</p>
      <p className="stat-note">{note}</p>
    </div>
  );
}

/* Dark part = what he paid, green part = what he keeps. Whole bar = selling price. */
function PriceBar({ buy, sell, maxSell }) {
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

function StockBar({ pct }) {
  const low = pct < 0.2;
  return (
    <div className="stock-bar">
      <div className={low ? "stock-fill stock-fill-low" : "stock-fill stock-fill-ok"} style={{ width: `${pct * 100}%` }} />
    </div>
  );
}

/* ---------- add purchase dialog ---------- */
const EMPTY = { name: "", category: CATEGORIES[0], supplier: "", date: "", qty: "", totalCost: "", sell: "" };

function AddPurchase({ onSave, onClose }) {
  const [f, setF] = useState({ ...EMPTY, date: new Date().toISOString().slice(0, 10) });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const qty = Number(f.qty);
  const cost = Number(f.totalCost);
  const sell = Number(f.sell);
  const valid = f.name.trim() && Number.isInteger(qty) && qty > 0 && cost > 0 && sell > 0;
  const buy = qty > 0 && cost > 0 ? cost / qty : null;
  const margin = buy !== null && sell > 0 ? ((sell - buy) / sell) * 100 : null;

  const submit = async (e) => {
    e.preventDefault();
    if (!valid || saving) return;
    setSaving(true);
    setError("");
    try {
      await onSave({
        name: f.name.trim(),
        category: f.category,
        supplier: f.supplier.trim(),
        date: f.date,
        qty,
        totalCost: cost,
        sell,
      });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form onSubmit={submit} className="dialog" role="dialog" aria-modal="true" aria-label="Add bulk purchase">
        <div className="dialog-head">
          <h2 className="dialog-title">Add bulk purchase</h2>
          <button type="button" onClick={onClose} className="icon-btn" aria-label="Close">
            <CloseIcon />
          </button>
        </div>

        <div className="form-grid">
          <label className="field field-full">Item name
            <input className="input" value={f.name} onChange={set("name")} placeholder="White tea spoon" autoFocus />
          </label>
          <label className="field">Category
            <select className="input" value={f.category} onChange={set("category")}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label className="field">Purchase date
            <input type="date" className="input" value={f.date} onChange={set("date")} />
          </label>
          <label className="field field-full">Supplier
            <input className="input" value={f.supplier} onChange={set("supplier")} placeholder="Supplier name, city" />
          </label>
          <label className="field">Pieces bought
            <input type="number" min="1" step="1" className="input" value={f.qty} onChange={set("qty")} placeholder="10000" />
          </label>
          <label className="field">Total paid (₹)
            <input type="number" min="1" step="0.01" className="input" value={f.totalCost} onChange={set("totalCost")} placeholder="8000" />
          </label>
          <label className="field field-full">Selling price per piece (₹)
            <input type="number" min="0.01" step="0.01" className="input" value={f.sell} onChange={set("sell")} placeholder="1.00" />
          </label>
        </div>

        <div className="preview">
          {buy === null ? (
            <span className="muted">Enter pieces and total paid to see your buying price per piece.</span>
          ) : (
            <span>
              Buying price <b>{inr2.format(buy)}</b> per piece
              {margin !== null && (
                <> · Margin <b className={margin < 0 ? "margin-neg" : "margin-ok"}>{margin.toFixed(1)}%</b></>
              )}
            </span>
          )}
        </div>

        {error && <p role="alert" className="dialog-error">{error}</p>}

        <div className="actions">
          <button type="button" onClick={onClose} className="btn-cancel">Cancel</button>
          <button type="submit" disabled={!valid || saving} className="btn-primary">
            {saving ? "Saving…" : "Save purchase"}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ---------- main app ---------- */
export default function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("All");
  const [sort, setSort] = useState("newest");
  const [adding, setAdding] = useState(false);

  const load = () => {
    setLoading(true);
    setLoadError("");
    api("/api/purchases")
      .then(setItems)
      .catch((e) => setLoadError(e.message))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const all = useMemo(() => items.map(derive), [items]);
  const maxSell = Math.max(...all.map((i) => i.sell), 1);

  const totals = useMemo(() => ({
    invested: all.reduce((s, i) => s + i.totalCost, 0),
    retailLeft: all.reduce((s, i) => s + i.retailLeft, 0),
    profit: all.reduce((s, i) => s + i.profitSoFar, 0),
    low: all.filter((i) => i.stockPct < 0.2).length,
  }), [all]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all
      .filter((i) => (cat === "All" || i.category === cat) && (!q || `${i.name} ${i.supplier}`.toLowerCase().includes(q)))
      .sort(SORTS[sort].fn);
  }, [all, query, cat, sort]);

  const addItem = async (p) => {
    const saved = await api("/api/purchases", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(p),
    });
    setItems((prev) => [...prev, saved]);
    setAdding(false);
    setSort("newest");
    setCat("All");
    setQuery("");
  };

  let emptyMessage = null;
  if (loading) emptyMessage = "Loading purchases…";
  else if (loadError) emptyMessage = null;
  else if (all.length === 0) emptyMessage = "No purchases yet. Use Add purchase to record your first bulk buy.";
  else if (shown.length === 0) emptyMessage = "No purchases match. Clear the search or pick another category.";

  return (
    <div className="page">
      <header className="header">
        <div>
          <h1 className="title">Utensil stock ledger</h1>
          <p className="subtitle">What was bought in bulk, what it costs per piece, and what it sells for.</p>
        </div>
        <button onClick={() => setAdding(true)} className="btn-primary">
          <PlusIcon /> Add purchase
        </button>
      </header>

      {loadError && (
        <div role="alert" className="alert-box">
          <span>{loadError}</span>
          <button onClick={load} className="btn-retry">Try again</button>
        </div>
      )}

      <section className="stats" aria-label="Summary">
        <Stat label="Money spent on stock" value={inr0.format(totals.invested)} note={`${all.length} bulk purchases`} />
        <Stat label="Unsold stock, at selling price" value={inr0.format(totals.retailLeft)} note="What the remaining pieces will bring in" />
        <Stat label="Profit from sales so far" value={inr0.format(totals.profit)} note="Sold pieces × (sell − buy)" tone="tone-leaf" />
        <Stat label="Running low" value={totals.low} note="Less than 20% of the purchase left" tone={totals.low ? "tone-rust" : "tone-ink"} />
      </section>

      <section className="purchases" aria-label="Purchases">
        <div className="toolbar">
          <div className="search-wrap">
            <span className="search-icon"><SearchIcon /></span>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search item or supplier" aria-label="Search item or supplier"
              className="search-input" />
          </div>
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort purchases" className="sort-select">
            {Object.entries(SORTS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
          </select>
          <div className="chips">
            {["All", ...CATEGORIES].map((c) => (
              <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c}
                className={cat === c ? "chip chip-active" : "chip"}>
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead className="table-head">
              <tr>
                <th>Item</th>
                <th className="th-right">Bought</th>
                <th className="th-right">Buy price<span className="th-sub">per piece</span></th>
                <th className="th-right">Sell price<span className="th-sub">per piece</span></th>
                <th className="th-bar">
                  Buy vs sell
                  <span className="th-sub"><span className="c-ink">dark</span> = paid, <span className="c-leaf">green</span> = kept</span>
                </th>
                <th className="th-right">Margin</th>
                <th>In stock</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((i) => (
                <tr key={i.id}>
                  <td>
                    <p className="item-name">{i.name}</p>
                    <p className="item-meta">{i.category} · {i.supplier} · {fmtDate(i.date)}</p>
                  </td>
                  <td className="td-right">
                    {count.format(i.qty)} pcs
                    <span className="cell-sub">{inr0.format(i.totalCost)}</span>
                  </td>
                  <td className="td-right">{inr2.format(i.buy)}</td>
                  <td className="td-right td-strong">{inr2.format(i.sell)}</td>
                  <td><PriceBar buy={i.buy} sell={i.sell} maxSell={maxSell} /></td>
                  <td className={`td-right margin-cell ${i.margin < 0 ? "margin-neg" : "margin-ok"}`}>{i.margin.toFixed(1)}%</td>
                  <td>
                    <p className={i.stockPct < 0.2 ? "stock-low" : ""}>
                      {count.format(i.stock)} pcs{i.stockPct < 0.2 && " (low)"}
                    </p>
                    <StockBar pct={i.stockPct} />
                  </td>
                </tr>
              ))}
              {emptyMessage && (
                <tr>
                  <td colSpan={7} className="empty-cell">{emptyMessage}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="footnote">Purchases are saved in the database on the computer running the server.</p>
      </section>

      {adding && <AddPurchase onSave={addItem} onClose={() => setAdding(false)} />}
    </div>
  );
}