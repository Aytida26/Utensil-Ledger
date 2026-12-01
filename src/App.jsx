import { useEffect, useMemo, useState } from "react";
import "./Styles.css";
import { createPurchase, getPurchases } from "./api/purchases";
import { inr0 } from "./utils/format";
import { derive, SORTS } from "./utils/purchases";
import { PlusIcon } from "./components/Icons";
import Stat from "./components/Stat";
import Toolbar from "./components/Toolbar";
import PurchaseTable from "./components/PurchaseTable";
import AddPurchase from "./components/AddPurchase";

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
    getPurchases()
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
    const saved = await createPurchase(p);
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
        <Toolbar
          query={query}
          onQueryChange={setQuery}
          sort={sort}
          onSortChange={setSort}
          cat={cat}
          onCatChange={setCat}
        />
        <PurchaseTable shown={shown} maxSell={maxSell} emptyMessage={emptyMessage} />
        <p className="footnote">Purchases are saved in the database on the computer running the server.</p>
      </section>

      {adding && <AddPurchase onSave={addItem} onClose={() => setAdding(false)} />}
    </div>
  );
}
