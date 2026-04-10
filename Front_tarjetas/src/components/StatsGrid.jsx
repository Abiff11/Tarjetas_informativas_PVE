export function StatsGrid({ metrics }) {
  return (
    <section className="stats-grid" aria-label="Resumen operativo">
      {metrics.map((metric) => (
        <article className="stat-card" key={metric.label}>
          <span className="stat-label">{metric.label}</span>
          <strong className="stat-number">{metric.value}</strong>
          <span className="stat-trend">{metric.trend}</span>
        </article>
      ))}
    </section>
  );
}
