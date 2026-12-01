import { MdDeleteOutline } from "react-icons/md";
import { count, fmtDate, inr0, inr2 } from "../utils/format";
import PriceBar from "./PriceBar";
import StockBar from "./StockBar";
import { CiEdit } from "react-icons/ci";

export default function PurchaseTable({ shown, maxSell, emptyMessage }) {
  return (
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
              <span className="th-sub">
                <span className="c-ink">dark</span> = paid, <span className="c-leaf">green</span> = kept
              </span>
            </th>
            <th className="th-right">Margin</th>
            <th>In stock</th>
            <th>Edit</th>
            <th>Delete</th>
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
              <td className={`td-right margin-cell ${i.margin < 0 ? "margin-neg" : "margin-ok"}`}>
                {i.margin.toFixed(1)}%
              </td>
              <td>
                <p className={i.stockPct < 0.2 ? "stock-low" : ""}>
                  {count.format(i.stock)} pcs{i.stockPct < 0.2 && " (low)"}
                </p>
                <StockBar pct={i.stockPct} />
              </td>
              <td><CiEdit /></td>
              <td><MdDeleteOutline /></td>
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
  );
}
