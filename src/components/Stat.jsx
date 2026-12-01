export default function Stat({ label, value, note, tone = "tone-ink" }) {
  return (
    <div className="stat">
      <p className="stat-label">{label}</p>
      <p className={`stat-value ${tone}`}>{value}</p>
      <p className="stat-note">{note}</p>
    </div>
  );
}
