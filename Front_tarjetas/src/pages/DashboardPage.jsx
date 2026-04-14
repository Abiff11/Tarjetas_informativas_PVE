import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { IncidentHeatMap } from "../components/IncidentHeatMap";
import { fetchTarjetasKpiSummary } from "../tarjetas/tarjetas.api";
import { formatDateLabel } from "../tarjetas/tarjetas.formatters";

function normalizeFilterString(value) {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim();
}

function formatCurrency(value) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  }).format(Number(value ?? 0));
}

function DashboardMetricCard({ metric }) {
  return (
    <article
      className={`executive-metric-card executive-metric-card--${metric.tone}`}
    >
      <span className="executive-metric-card__label">{metric.label}</span>
      <strong className="executive-metric-card__value">{metric.value}</strong>
      <span className="executive-metric-card__detail">{metric.detail}</span>
    </article>
  );
}

function DistributionPanel({ items, title, metricLabel, emptyCopy, className = "" }) {
  const maxValue = items[0]?.accidentes ?? 0;

  return (
    <article className={`card executive-panel ${className}`.trim()}>
      <div className="card-header">
        <div>
          <h3>{title}</h3>
          <p>Distribución ejecutiva consolidada.</p>
        </div>
      </div>

      {items.length > 0 ? (
        <div className="executive-ranking">
          {items.map((item) => (
            <div className="executive-ranking__row" key={item.label}>
              <div className="executive-ranking__meta">
                <strong>{item.label}</strong>
                <span>
                  {item.accidentes} {metricLabel}
                </span>
              </div>
              <div className="executive-ranking__bar-shell">
                <div
                  className="executive-ranking__bar"
                  style={{
                    width: `${
                      maxValue > 0 ? Math.max((item.accidentes / maxValue) * 100, 12) : 0
                    }%`,
                  }}
                />
              </div>
              <div className="executive-ranking__aux">
                <span>{item.heridos} heridos</span>
                <span>{item.muertos} muertos</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="page-feedback">{emptyCopy}</p>
      )}
    </article>
  );
}

function DailyPulsePanel({ pulse, className = "" }) {
  const maxValue = pulse.reduce(
    (accumulator, currentItem) => Math.max(accumulator, currentItem.total),
    0,
  );

  return (
    <article className={`card executive-panel ${className}`.trim()}>
      <div className="card-header">
        <div>
          <h3>Pulso diario</h3>
          <p>Últimos siete días de actividad consolidada.</p>
        </div>
      </div>

      {pulse.length > 0 ? (
        <div className="executive-pulse">
          {pulse.map((item) => (
            <div className="executive-pulse__item" key={item.fecha}>
              <span className="executive-pulse__value">{item.total}</span>
              <div className="executive-pulse__bar-shell">
                <div
                  className="executive-pulse__bar"
                  style={{
                    height: `${
                      maxValue > 0 ? Math.max((item.total / maxValue) * 100, 16) : 0
                    }%`,
                  }}
                />
              </div>
              <span className="executive-pulse__label">
                {formatDateLabel(item.fecha)}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="page-feedback">Sin registros para construir pulso diario.</p>
      )}
    </article>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [cardsFilters, setCardsFilters] = useState({
    fechaDesde: "",
    fechaHasta: "",
    sector: "",
    tipoAccidente: "",
  });
  const [selectedIncidentId, setSelectedIncidentId] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadKpiSummary() {
      setIsLoading(true);
      setErrorMessage("");

      try {
        const response = await fetchTarjetasKpiSummary(cardsFilters);

        if (!isMounted) {
          return;
        }

        setSummary(response);
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "No se pudieron cargar los indicadores ejecutivos.",
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadKpiSummary();

    return () => {
      isMounted = false;
    };
  }, [cardsFilters]);

  const sectorOptions = summary?.filtrosDisponibles?.sectores ?? [];
  const tipoAccidenteOptions = summary?.filtrosDisponibles?.tiposAccidente ?? [];

  function handleFilterChange(event) {
    const { name, value } = event.target;

    setCardsFilters((previousFilters) => ({
      ...previousFilters,
      [name]: normalizeFilterString(value),
    }));
  }

  function clearFilters() {
    setCardsFilters({
      fechaDesde: "",
      fechaHasta: "",
      sector: "",
      tipoAccidente: "",
    });
  }

  const incidents = summary?.mapaCalor?.incidentes ?? [];
  const hotspots = summary?.mapaCalor?.hotspots ?? [];

  useEffect(() => {
    if (incidents.length === 0) {
      setSelectedIncidentId(null);
      return;
    }

    const isSelectedVisible = incidents.some(
      (incident) => incident.id === selectedIncidentId,
    );

    if (!isSelectedVisible) {
      setSelectedIncidentId(incidents[0].id);
    }
  }, [incidents, selectedIncidentId]);

  const metrics = useMemo(() => {
    if (!summary) {
      return [];
    }

    const geospatialCoverage =
      summary.totalTarjetas > 0
        ? `${Math.round((summary.geolocalizadas / summary.totalTarjetas) * 100)}%`
        : "0%";

    return [
      {
        label: "Incidentes consolidados",
        tone: "navy",
        value: summary.totalTarjetas,
        detail: "Fuente: endpoint KPI dedicado",
      },
      {
        label: "Cobertura geoespacial",
        tone: "teal",
        value: geospatialCoverage,
        detail: `${summary.geolocalizadas} con coordenadas`,
      },
      {
        label: "Lesionados / fallecidos",
        tone: "amber",
        value: `${summary.lesionados} / ${summary.fallecidos}`,
        detail: `${summary.sectoresActivos} sectores activos`,
      },
      {
        label: "Daños estimados",
        tone: "crimson",
        value: formatCurrency(summary.danosEstimados),
        detail: "Suma declarada en vehículos",
      },
    ];
  }, [summary]);

  return (
    <div className="executive-page">
      <section className="card executive-hero">
        <div className="executive-hero__content">
          <p className="hero-card__eyebrow">Comandancia y dirección</p>
          <h2 className="executive-hero__title">Dashboard ejecutivo KPI</h2>
          <p className="executive-hero__description">
            Vista ejecutiva desacoplada del flujo operativo de tarjetas, alimentada
            por un resumen dedicado de indicadores.
          </p>
        </div>

        <div className="executive-hero__aside">
          <span className="role-badge">
            {user?.rol?.toUpperCase() ?? "SIN ROL"}
          </span>
          <p className="executive-hero__note">
            Fuente actual: agregados de tarjetas para supervisión y dirección.
          </p>
        </div>
      </section>

      <section className="card executive-panel executive-panel--filters">
        <div className="filters executive-filters">
          <label className="filter-field" htmlFor="kpis-fecha-desde">
            <span>Fecha desde</span>
            <input
              className="filter-date"
              id="kpis-fecha-desde"
              name="fechaDesde"
              type="date"
              value={cardsFilters.fechaDesde}
              onChange={handleFilterChange}
              max={cardsFilters.fechaHasta || undefined}
            />
          </label>

          <label className="filter-field" htmlFor="kpis-fecha-hasta">
            <span>Fecha hasta</span>
            <input
              className="filter-date"
              id="kpis-fecha-hasta"
              name="fechaHasta"
              type="date"
              value={cardsFilters.fechaHasta}
              onChange={handleFilterChange}
              min={cardsFilters.fechaDesde || undefined}
            />
          </label>

          <label className="filter-field" htmlFor="kpis-sector">
            <span>Sector</span>
            <select
              className="filter-select"
              id="kpis-sector"
              name="sector"
              value={cardsFilters.sector}
              onChange={handleFilterChange}
            >
              <option value="">Todos los sectores</option>
              {sectorOptions.map((sector) => (
                <option key={sector} value={sector}>
                  {sector}
                </option>
              ))}
            </select>
          </label>

          <label className="filter-field" htmlFor="kpis-tipo-accidente">
            <span>Tipo de accidente</span>
            <select
              className="filter-select"
              id="kpis-tipo-accidente"
              name="tipoAccidente"
              value={cardsFilters.tipoAccidente}
              onChange={handleFilterChange}
            >
              <option value="">Todos los tipos</option>
              {tipoAccidenteOptions.map((tipoAccidente) => (
                <option key={tipoAccidente} value={tipoAccidente}>
                  {tipoAccidente}
                </option>
              ))}
            </select>
          </label>

          <button className="btn btn--secondary" onClick={clearFilters} type="button">
            Limpiar filtros
          </button>
        </div>

        <div className="executive-filter-summary">
          <strong>{summary?.totalTarjetas ?? 0} incidentes visibles</strong>
          <span>El mapa y los agregados ejecutivos responden al mismo filtro activo.</span>
        </div>
      </section>

      {errorMessage ? (
        <p className="page-feedback page-feedback--error">{errorMessage}</p>
      ) : null}
      {isLoading ? (
        <p className="page-feedback loading">Cargando indicadores ejecutivos...</p>
      ) : null}

      {!isLoading && summary ? (
        <>
          <section className="executive-metrics-grid" aria-label="Indicadores clave">
            {metrics.map((metric) => (
              <DashboardMetricCard key={metric.label} metric={metric} />
            ))}
          </section>

          <section className="executive-main-grid">
            <article className="card executive-panel executive-panel--map">
              <div className="card-header">
                <div>
                  <h3>Mapa de calor de incidentes</h3>
                  <p>Zonas de calor sobre fuente ejecutiva filtrada.</p>
                </div>
              </div>

              <IncidentHeatMap
                hotspots={hotspots}
                incidents={incidents}
                onSelectIncident={setSelectedIncidentId}
                selectedIncidentId={selectedIncidentId}
              />

              <div className="executive-map-legend">
                <span className="executive-map-legend__item">
                  <i className="executive-map-legend__dot executive-map-legend__dot--fatal" />
                  Fatal
                </span>
                <span className="executive-map-legend__item">
                  <i className="executive-map-legend__dot executive-map-legend__dot--injury" />
                  Con lesionados
                </span>
                <span className="executive-map-legend__item">
                  <i className="executive-map-legend__dot executive-map-legend__dot--material" />
                  Solo daños / evento simple
                </span>
              </div>
            </article>

            <DistributionPanel
              className="executive-panel--under-map"
              emptyCopy="No hay sectores suficientes para mostrar comparativa."
              items={summary.porSector.slice(0, 6)}
              metricLabel="incidentes"
              title="Presión por sector"
            />
            <DistributionPanel
              className="executive-panel--under-map"
              emptyCopy="No hay tipos de accidente suficientes para mostrar comparativa."
              items={summary.porTipoAccidente.slice(0, 6)}
              metricLabel="eventos"
              title="Tipo de accidente"
            />
            <DailyPulsePanel className="executive-panel--under-map executive-panel--pulse" pulse={summary.pulsoDiario} />
          </section>
        </>
      ) : null}
    </div>
  );
}
