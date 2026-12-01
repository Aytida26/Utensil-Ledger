import { useEffect, useState } from "react";
import { inr2 } from "../utils/format";
import { CATEGORIES } from "../utils/purchases";
import { CloseIcon } from "./Icons";

const EMPTY = {
  name: "",
  category: CATEGORIES[0],
  supplier: "",
  date: "",
  qty: "",
  totalCost: "",
  sell: "",
};

export default function AddPurchase({ onSave, onClose }) {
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
