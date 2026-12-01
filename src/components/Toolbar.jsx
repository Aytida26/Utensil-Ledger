import { CATEGORIES, SORTS } from "../utils/purchases";
import { SearchIcon } from "./Icons";

export default function Toolbar({ query, onQueryChange, sort, onSortChange, cat, onCatChange }) {
  return (
    <div className="toolbar">
      <div className="search-wrap">
        <span className="search-icon"><SearchIcon /></span>
        <input
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search item or supplier"
          aria-label="Search item or supplier"
          className="search-input"
        />
      </div>

      <select
        value={sort}
        onChange={(e) => onSortChange(e.target.value)}
        aria-label="Sort purchases"
        className="sort-select"
      >
        {Object.entries(SORTS).map(([k, s]) => (
          <option key={k} value={k}>{s.label}</option>
        ))}
      </select>

      <div className="chips">
        {["All", ...CATEGORIES].map((c) => (
          <button
            key={c}
            onClick={() => onCatChange(c)}
            aria-pressed={cat === c}
            className={cat === c ? "chip chip-active" : "chip"}
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}
