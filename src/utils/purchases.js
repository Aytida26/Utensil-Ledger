export const CATEGORIES = ["Spoons", "Forks", "Knives", "Cutlery sets", "Other"];

export const SORTS = {
  newest: { label: "Newest first", fn: (a, b) => new Date(b.date) - new Date(a.date) || b.id - a.id },
  margin: { label: "Highest margin", fn: (a, b) => b.margin - a.margin },
  stock: { label: "Lowest stock", fn: (a, b) => a.stockPct - b.stockPct },
  name: { label: "Name A to Z", fn: (a, b) => a.name.localeCompare(b.name) },
};

export function derive(p) {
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
