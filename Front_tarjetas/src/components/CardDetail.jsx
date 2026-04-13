const toneClassNames = {
  success: "status-pill status-pill--success",
  warning: "status-pill status-pill--warning",
  danger: "status-pill status-pill--danger",
};

export function CardDetail({
  activityFeed,
  sectorSummary,
  selectedCard,
  summaryItems,
}) {
  const causalidadLabel =
    (selectedCard?.vehiculos ?? [])
      .map((vehicle) => vehicle.causalidad)
      .filter(Boolean)
      .join(" | ") ||
    selectedCard?.causalidad ||
    "";

  if (!selectedCard) {
    return (
      <section className="card empty-state">
        <div className="section-header">
          <div>
            <h2>Sin tarjeta seleccionada</h2>
            <p>Selecciona un registro de la tabla para ver su detalle.</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="dashboard-grid">
      <section className="card card--detail">
        <div className="detail-header">
          <div>
            <p className="detail-kicker">{selectedCard.sector}</p>
            <h2>{selectedCard.nomenclatura}</h2>
            <p className="detail-subtitle">{selectedCard.lugar}</p>
          </div>

          <div className="detail-actions">
            <button className="btn btn--secondary" type="button">
              {selectedCard.fecha}
            </button>
            <button className="btn btn--primary" type="button">
              {selectedCard.id}
            </button>
          </div>
        </div>

        <div className="detail-grid">
          <div className="detail-row">
            <span>Fecha</span>
            {selectedCard.fecha}
          </div>
          <div className="detail-row">
            <span>Primer respondiente</span>
            {selectedCard.primerRespondiente}
          </div>
          <div className="detail-row">
            <span>Unidad</span>
            {selectedCard.primerRespondienteUnidad ?? "No capturada"}
          </div>
          <div className="detail-row">
            <span>Elabora</span>
            {selectedCard.elaboraNombre}
          </div>
        </div>

        <div className="content-grid">
          <article className="surface-card">
            <h3>Causalidad</h3>
            <p>{causalidadLabel || "Sin causalidad registrada."}</p>
          </article>

          <article className="surface-card">
            <h3>Resultado operativo</h3>
            <p>{selectedCard.resultados ?? "Sin resultados registrados."}</p>
          </article>
        </div>

        <article className="surface-card">
          <h3>Vehiculos relacionados</h3>
          <div className="vehicle-grid">
            {selectedCard.vehiculos.map((vehicle) => (
              <div className="vehicle-card" key={vehicle.numeroVehiculo}>
                <div className="vehicle-card__header">
                  <strong>Vehiculo {vehicle.numeroVehiculo}</strong>
                  <span>{vehicle.placas ?? "Sin placas"}</span>
                </div>
                <p>
                  {vehicle.marca} {vehicle.tipo} · {vehicle.color}
                </p>
                <p>Conductor: {vehicle.conductorNombre ?? "No capturado"}</p>
                <p>Estado clinico: {vehicle.estadoClinico ?? "No capturado"}</p>
                <p>Domicilio: {vehicle.domicilio ?? "No capturado"}</p>
                <p>Causalidad: {vehicle.causalidad ?? "No capturada"}</p>
                <p>Danos: {vehicle.danos ?? "Sin danos registrados"}</p>
              </div>
            ))}
          </div>
        </article>
      </section>

      <div className="stack-grid">
        <section className="card">
          <div className="card-header">
            <h3>Resumen operativo</h3>
            <span className="role-badge">Derivado de BD</span>
          </div>

          <div className="status-list">
            {summaryItems.map((statusItem) => (
              <div className="status-row" key={statusItem.label}>
                <span>{statusItem.label}</span>
                <strong className={toneClassNames[statusItem.tone]}>
                  {statusItem.value}
                </strong>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <h3>Actividad reciente</h3>
            <span className="link">Ultimos cambios</span>
          </div>

          <div className="timeline">
            {activityFeed.map((activityItem) => (
              <div
                className="timeline-item"
                key={`${activityItem.timestamp}-${activityItem.title}`}
              >
                <div className="timeline-dot" />
                <div className="timeline-content">
                  <div className="timeline-header">
                    <strong>{activityItem.title}</strong>
                    <span className="timeline-date">
                      {activityItem.timestamp}
                    </span>
                  </div>
                  <p>{activityItem.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <h3>Sectores con mayor carga</h3>
            <span className="link">Registros cargados</span>
          </div>

          <div className="ocupacion-list">
            {sectorSummary.map((sectorItem) => (
              <div className="ocupacion-item" key={sectorItem.name}>
                <div className="encierro-name">{sectorItem.name}</div>
                <div className="encierro-stats">
                  <span>{sectorItem.cards} tarjetas</span>
                  <span>{sectorItem.responseTime}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
