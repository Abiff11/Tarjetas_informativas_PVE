import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { IncidentHeatMap } from "../components/IncidentHeatMap";
import { fetchTarjetaById, fetchTarjetas } from "../tarjetas/tarjetas.api";
import {
  compareCardsByRecency,
  formatDateLabel,
  formatTimeLabel,
  getDisplayValue,
  inferMagnitud,
  normalizeTarjeta,
  normalizeText,
} from "../tarjetas/tarjetas.formatters";
import {
  connectTarjetasRealtime,
  TARJETAS_CONNECTION_STATUS,
} from "../tarjetas/tarjetas.realtime";

const PAGE_SIZE = 100;
const HOTSPOT_BUCKET_SIZE = 0.01;
const CONNECTION_STATUS_LABELS = {
  [TARJETAS_CONNECTION_STATUS.CONNECTED]: "Conectado",
  [TARJETAS_CONNECTION_STATUS.DISCONNECTED]: "Desconectado",
  [TARJETAS_CONNECTION_STATUS.RECONNECTING]: "Reconectando",
};

function normalizeIdentifierToken(value) {
  return normalizeText(value).toLowerCase().replace(/[^0-9a-z]/g, "");
}

function normalizeOptionalNumber(value) {
  if (value === null || value === undefined || value === "") {
    return 0;
  }

  const parsedValue =
    typeof value === "number" ? value : Number.parseFloat(String(value));

  return Number.isFinite(parsedValue) ? parsedValue : 0;
}

function buildAccidentTypeLabel(card) {
  return normalizeText(card.tipoAccidente) || "Sin clasificar";
}

function buildSectorLabel(card) {
  return normalizeText(card.sector) || "Sin sector";
}

function hasCoordinates(card) {
  return Number.isFinite(card.latitud) && Number.isFinite(card.longitud);
}

function buildDamageEstimate(card) {
  return (card.vehiculos ?? []).reduce(
    (accumulator, vehiculo) =>
      accumulator + normalizeOptionalNumber(vehiculo.estimadoDanos),
    0,
  );
}

function buildSeverityScore(card) {
  return (
    normalizeOptionalNumber(card.muertos) * 10 +
    normalizeOptionalNumber(card.heridos) * 5 +
    normalizeOptionalNumber(card.personasInvolucradas) * 2 +
    normalizeOptionalNumber(card.vehiculos?.length ?? 0) +
    (hasCoordinates(card) ? 1 : 0)
  );
}

function buildIncidentVariant(card) {
  if (normalizeOptionalNumber(card.muertos) > 0 || inferMagnitud(card) === "FATAL") {
    return "fatal";
  }

  if (
    normalizeOptionalNumber(card.heridos) > 0 ||
    inferMagnitud(card) === "NO FATAL"
  ) {
    return "injury";
  }

  if ((card.vehiculos?.length ?? 0) >= 3) {
    return "multi";
  }

  return "material";
}

function upsertCard(cards, tarjeta) {
  const normalizedTarjeta = normalizeTarjeta(tarjeta);
  const cardsWithoutCurrent = cards.filter(
    (currentCard) => currentCard.id !== normalizedTarjeta.id,
  );

  return [...cardsWithoutCurrent, normalizedTarjeta].sort(compareCardsByRecency);
}

function buildRealtimeFallback(payload) {
  return normalizeTarjeta({
    ...payload,
    elaboraAdscripcion: payload.elaboraAdscripcion ?? "",
    elaboraGrado: payload.elaboraGrado ?? "",
    elaboraNombre: payload.elaboraNombre ?? "",
    primerRespondienteAcompanantesCantidad:
      payload.primerRespondienteAcompanantesCantidad ?? null,
    primerRespondienteGrado: payload.primerRespondienteGrado ?? "",
    primerRespondiente: payload.primerRespondiente ?? "",
    primerRespondienteUnidad: payload.primerRespondienteUnidad ?? "",
    resultados: payload.resultados ?? "",
    vehiculos: (payload.vehiculos ?? []).map((vehiculo) => ({
      ...vehiculo,
      aseguradora: vehiculo.aseguradora ?? null,
      conductorEdad: vehiculo.conductorEdad ?? null,
      estadoClinico: vehiculo.estadoClinico ?? null,
      conductorNombre: vehiculo.conductorNombre ?? null,
      causalidad: vehiculo.causalidad ?? null,
      danos: vehiculo.danos ?? null,
      estadoPlacas: vehiculo.estadoPlacas ?? null,
      estimadoDanos: vehiculo.estimadoDanos ?? null,
      modelo: vehiculo.modelo ?? null,
      numeroSerie: vehiculo.numeroSerie ?? null,
      domicilio: vehiculo.domicilio ?? null,
      propietarioEdad: vehiculo.propietarioEdad ?? null,
      propietarioNombre: vehiculo.propietarioNombre ?? null,
    })),
  });
}

function buildSearchValue(card) {
  const vehiculoTokens = (card.vehiculos ?? []).flatMap((vehiculo) => [
    vehiculo.conductorNombre,
    vehiculo.placas,
    vehiculo.marca,
    vehiculo.tipo,
    vehiculo.causalidad,
  ]);

  return [
    card.nomenclatura,
    buildSectorLabel(card),
    buildAccidentTypeLabel(card),
    card.lugar,
    card.causalidad,
    card.primerRespondiente,
    card.primerRespondienteUnidad,
    card.turno,
    card.unidad,
    ...vehiculoTokens,
  ]
    .map((value) => normalizeText(value).toLowerCase())
    .filter(Boolean)
    .join(" ");
}

function buildIdentifierSearchValue(card) {
  return normalizeIdentifierToken(card.nomenclatura);
}

function filterCards(cards, filters) {
  const normalizedSearch = normalizeText(filters.search).toLowerCase();
  const normalizedIdentifierSearch = normalizeIdentifierToken(filters.search);

  return cards.filter((card) => {
    const cardDate = normalizeText(card.fecha);
    const matchesSearch =
      !normalizedSearch ||
      buildSearchValue(card).includes(normalizedSearch) ||
      (normalizedIdentifierSearch &&
        buildIdentifierSearchValue(card).includes(normalizedIdentifierSearch));
    const matchesFrom = !filters.dateFrom || cardDate >= filters.dateFrom;
    const matchesTo = !filters.dateTo || cardDate <= filters.dateTo;
    const matchesSector =
      !filters.sector || buildSectorLabel(card) === filters.sector;
    const matchesAccidentType =
      !filters.accidentType ||
      buildAccidentTypeLabel(card) === filters.accidentType;

    return (
      matchesSearch &&
      matchesFrom &&
      matchesTo &&
      matchesSector &&
      matchesAccidentType
    );
  });
}

function incrementGroup(map, key, card) {
  const currentValue = map.get(key) ?? {
    accidentes: 0,
    heridos: 0,
    muertos: 0,
    severidad: 0,
  };

  currentValue.accidentes += 1;
  currentValue.heridos += normalizeOptionalNumber(card.heridos);
  currentValue.muertos += normalizeOptionalNumber(card.muertos);
  currentValue.severidad += buildSeverityScore(card);
  map.set(key, currentValue);
}

function buildDistribution(cards, labelBuilder) {
  const groups = new Map();

  cards.forEach((card) => {
    incrementGroup(groups, labelBuilder(card), card);
  });

  return [...groups.entries()]
    .map(([label, value]) => ({
      label,
      ...value,
    }))
    .sort(
      (leftEntry, rightEntry) =>
        rightEntry.accidentes - leftEntry.accidentes ||
        rightEntry.severidad - leftEntry.severidad,
    );
}

function quantizeCoordinate(value) {
  return (
    Math.round(normalizeOptionalNumber(value) / HOTSPOT_BUCKET_SIZE) *
    HOTSPOT_BUCKET_SIZE
  );
}

function buildHotspots(cards) {
  const groups = new Map();

  // Agrupamos coordenadas cercanas para aproximar zonas de calor sin depender de una libreria extra.
  cards.filter(hasCoordinates).forEach((card) => {
    const latitud = quantizeCoordinate(card.latitud);
    const longitud = quantizeCoordinate(card.longitud);
    const key = `${latitud.toFixed(2)}:${longitud.toFixed(2)}`;
    const currentValue = groups.get(key) ?? {
      id: key,
      latitud,
      longitud,
      incidentCount: 0,
      sectors: new Set(),
      accidentTypes: new Map(),
      severity: 0,
    };

    currentValue.incidentCount += 1;
    currentValue.severity += buildSeverityScore(card);
    currentValue.sectors.add(buildSectorLabel(card));
    incrementGroup(currentValue.accidentTypes, buildAccidentTypeLabel(card), card);
    groups.set(key, currentValue);
  });

  return [...groups.values()]
    .map((hotspot) => {
      const dominantAccidentType = [...hotspot.accidentTypes.entries()].sort(
        (leftEntry, rightEntry) =>
          rightEntry[1].accidentes - leftEntry[1].accidentes ||
          rightEntry[1].severidad - leftEntry[1].severidad,
      )[0]?.[0];
      const weight = hotspot.incidentCount + hotspot.severity / 5;

      return {
        id: hotspot.id,
        latitud: hotspot.latitud,
        longitud: hotspot.longitud,
        dominantType: dominantAccidentType ?? "Sin clasificar",
        incidentCount: hotspot.incidentCount,
        radius: 260 + hotspot.incidentCount * 120 + hotspot.severity * 18,
        sectors: [...hotspot.sectors],
        weight,
      };
    })
    .sort((leftHotspot, rightHotspot) => rightHotspot.weight - leftHotspot.weight);
}

function buildDailyPulse(cards) {
  const groups = new Map();

  cards.forEach((card) => {
    const currentValue = groups.get(card.fecha) ?? 0;
    groups.set(card.fecha, currentValue + 1);
  });

  return [...groups.entries()]
    .sort((leftEntry, rightEntry) => leftEntry[0].localeCompare(rightEntry[0]))
    .slice(-7)
    .map(([fecha, total]) => ({
      fecha,
      label: formatDateLabel(fecha),
      total,
    }));
}

function buildIncidentPoints(cards) {
  return cards
    .filter(hasCoordinates)
    .map((card) => ({
      id: card.id,
      latitud: card.latitud,
      longitud: card.longitud,
      nomenclatura: getDisplayValue(card.nomenclatura),
      sectorLabel: buildSectorLabel(card),
      tipoAccidenteLabel: buildAccidentTypeLabel(card),
      variant: buildIncidentVariant(card),
    }));
}

function buildCriticalIncidents(cards) {
  return [...cards]
    .sort(
      (leftCard, rightCard) =>
        buildSeverityScore(rightCard) - buildSeverityScore(leftCard) ||
        compareCardsByRecency(leftCard, rightCard),
    )
    .slice(0, 6);
}

function buildTopInsights(cards, hotspots, sectorDistribution, accidentDistribution) {
  const topSector = sectorDistribution[0]?.label ?? "Sin datos";
  const topAccidentType = accidentDistribution[0]?.label ?? "Sin datos";
  const mostIntenseHotspot = hotspots[0];

  return [
    {
      label: "Sector dominante",
      value: topSector,
      detail: sectorDistribution[0]
        ? `${sectorDistribution[0].accidentes} incidentes en el periodo`
        : "Sin registros para el filtro actual",
    },
    {
      label: "Accidente recurrente",
      value: topAccidentType,
      detail: accidentDistribution[0]
        ? `${accidentDistribution[0].accidentes} eventos acumulados`
        : "Sin registros para el filtro actual",
    },
    {
      label: "Punto mas caliente",
      value: mostIntenseHotspot
        ? `${mostIntenseHotspot.incidentCount} eventos agrupados`
        : "Sin geolocalizacion",
      detail: mostIntenseHotspot
        ? `${mostIntenseHotspot.dominantType} en ${mostIntenseHotspot.sectors.join(", ")}`
        : "Las zonas de calor requieren coordenadas en la tarjeta",
    },
  ];
}

function buildMetricCards(filteredCards, totalCards) {
  const geolocatedCount = filteredCards.filter(hasCoordinates).length;
  const fatalCount = filteredCards.reduce(
    (accumulator, card) => accumulator + normalizeOptionalNumber(card.muertos),
    0,
  );
  const injuredCount = filteredCards.reduce(
    (accumulator, card) => accumulator + normalizeOptionalNumber(card.heridos),
    0,
  );
  const damageEstimate = filteredCards.reduce(
    (accumulator, card) => accumulator + buildDamageEstimate(card),
    0,
  );
  const activeSectors = new Set(filteredCards.map(buildSectorLabel)).size;
  const coverage =
    filteredCards.length > 0
      ? `${Math.round((geolocatedCount / filteredCards.length) * 100)}%`
      : "0%";

  return [
    {
      label: "Incidentes visibles",
      tone: "navy",
      value: filteredCards.length,
      detail: `${totalCards} registrados en total`,
    },
    {
      label: "Cobertura geoespacial",
      tone: "teal",
      value: coverage,
      detail: `${geolocatedCount} con coordenadas`,
    },
    {
      label: "Lesionados / fallecidos",
      tone: "amber",
      value: `${injuredCount} / ${fatalCount}`,
      detail: `${activeSectors} sectores con actividad`,
    },
    {
      label: "Danos estimados",
      tone: "crimson",
      value: new Intl.NumberFormat("es-MX", {
        style: "currency",
        currency: "MXN",
        maximumFractionDigits: 0,
      }).format(damageEstimate),
      detail: "Suma declarada en vehiculos involucrados",
    },
  ];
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

function DistributionPanel({ items, metricLabel, title, emptyCopy }) {
  const maxValue = items[0]?.accidentes ?? 0;

  return (
    <article className="card executive-panel">
      <div className="card-header">
        <div>
          <h3>{title}</h3>
          <p>Distribucion del periodo filtrado.</p>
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

function HotspotPanel({ hotspots }) {
  return (
    <article className="card executive-panel">
      <div className="card-header">
        <div>
          <h3>Zonas de calor</h3>
          <p>Agrupacion por proximidad geoespacial.</p>
        </div>
      </div>

      {hotspots.length > 0 ? (
        <div className="executive-list">
          {hotspots.slice(0, 5).map((hotspot, index) => (
            <div className="executive-list__item" key={hotspot.id}>
              <div className="executive-list__badge">{index + 1}</div>
              <div className="executive-list__body">
                <strong>{hotspot.dominantType}</strong>
                <span>
                  {hotspot.incidentCount} incidentes | {hotspot.sectors.join(", ")}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="page-feedback">
          No hay suficientes coordenadas para construir zonas de calor.
        </p>
      )}
    </article>
  );
}

function DailyPulsePanel({ pulse }) {
  const maxValue = pulse.reduce(
    (accumulator, currentItem) => Math.max(accumulator, currentItem.total),
    0,
  );

  return (
    <article className="card executive-panel">
      <div className="card-header">
        <div>
          <h3>Pulso diario</h3>
          <p>Ultimos siete dias con actividad dentro del filtro.</p>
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
              <span className="executive-pulse__label">{item.label}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="page-feedback">
          Todavia no hay suficientes fechas para mostrar tendencia.
        </p>
      )}
    </article>
  );
}

function CriticalIncidentCard({ incident, onOpen }) {
  return (
    <button
      className={`executive-incident executive-incident--${buildIncidentVariant(
        incident,
      )}`}
      onClick={() => onOpen(incident.id)}
      type="button"
    >
      <div className="executive-incident__top">
        <span className="executive-incident__id">
          {getDisplayValue(incident.nomenclatura)}
        </span>
        <span className="executive-incident__sector">{buildSectorLabel(incident)}</span>
      </div>
      <strong className="executive-incident__type">
        {buildAccidentTypeLabel(incident)}
      </strong>
      <p className="executive-incident__location">{getDisplayValue(incident.lugar)}</p>
      <div className="executive-incident__meta">
        <span>{formatDateLabel(incident.fecha)}</span>
        <span>{formatTimeLabel(incident.horaInicio)}</span>
        <span>{normalizeOptionalNumber(incident.heridos)} heridos</span>
        <span>{normalizeOptionalNumber(incident.muertos)} muertos</span>
      </div>
    </button>
  );
}

export function DashboardPage() {
  const navigate = useNavigate();
  const { token, user } = useAuth();
  const [cards, setCards] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState(
    TARJETAS_CONNECTION_STATUS.DISCONNECTED,
  );
  const [errorMessage, setErrorMessage] = useState("");
  const [filters, setFilters] = useState({
    accidentType: "",
    dateFrom: "",
    dateTo: "",
    search: "",
    sector: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [selectedIncidentId, setSelectedIncidentId] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadAllTarjetas() {
      setIsLoading(true);
      setErrorMessage("");

      try {
        const firstPage = await fetchTarjetas({ limit: PAGE_SIZE, page: 1 });
        const totalPages = firstPage.meta?.totalPages ?? 1;
        let mergedCards = firstPage.data ?? [];

        for (let page = 2; page <= totalPages; page += 1) {
          const response = await fetchTarjetas({ limit: PAGE_SIZE, page });
          mergedCards = [...mergedCards, ...(response.data ?? [])];
        }

        if (!isMounted) {
          return;
        }

        const normalizedCards = mergedCards
          .map(normalizeTarjeta)
          .sort(compareCardsByRecency);
        setCards(normalizedCards);
        setSelectedIncidentId(normalizedCards[0]?.id ?? null);
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "No se pudieron cargar las tarjetas informativas.",
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadAllTarjetas();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!token) {
      return undefined;
    }

    let isMounted = true;

    async function refreshCardFromBackend(payload) {
      if (!payload?.id || !isMounted) {
        return;
      }

      try {
        const tarjeta = await fetchTarjetaById(payload.id);

        if (!isMounted) {
          return;
        }

        setCards((currentCards) => upsertCard(currentCards, tarjeta));
      } catch {
        if (!isMounted) {
          return;
        }

        setCards((currentCards) =>
          upsertCard(currentCards, buildRealtimeFallback(payload)),
        );
      }
    }

    setConnectionStatus(TARJETAS_CONNECTION_STATUS.RECONNECTING);

    const socket = connectTarjetasRealtime({
      token,
      onConnectionChange: (status) => {
        if (isMounted) {
          setConnectionStatus(status);
        }
      },
      onError: (error) => {
        if (error?.message) {
          console.warn(
            "No fue posible conectar el socket de tarjetas:",
            error.message,
          );
          return;
        }

        console.warn("No fue posible conectar el socket de tarjetas.");
      },
      onCreated: refreshCardFromBackend,
      onUpdated: refreshCardFromBackend,
    });

    return () => {
      isMounted = false;
      socket.disconnect();
    };
  }, [token]);

  const filteredCards = useMemo(() => filterCards(cards, filters), [cards, filters]);
  const sectorOptions = useMemo(
    () =>
      [...new Set(cards.map(buildSectorLabel))]
        .filter(Boolean)
        .sort((leftValue, rightValue) => leftValue.localeCompare(rightValue)),
    [cards],
  );
  const accidentTypeOptions = useMemo(
    () =>
      [...new Set(cards.map(buildAccidentTypeLabel))]
        .filter(Boolean)
        .sort((leftValue, rightValue) => leftValue.localeCompare(rightValue)),
    [cards],
  );
  const metrics = useMemo(
    () => buildMetricCards(filteredCards, cards.length),
    [cards.length, filteredCards],
  );
  const sectorDistribution = useMemo(
    () => buildDistribution(filteredCards, buildSectorLabel).slice(0, 6),
    [filteredCards],
  );
  const accidentDistribution = useMemo(
    () => buildDistribution(filteredCards, buildAccidentTypeLabel).slice(0, 6),
    [filteredCards],
  );
  const hotspots = useMemo(() => buildHotspots(filteredCards), [filteredCards]);
  const incidentPoints = useMemo(
    () => buildIncidentPoints(filteredCards),
    [filteredCards],
  );
  const pulse = useMemo(() => buildDailyPulse(filteredCards), [filteredCards]);
  const criticalIncidents = useMemo(
    () => buildCriticalIncidents(filteredCards),
    [filteredCards],
  );
  const topInsights = useMemo(
    () =>
      buildTopInsights(
        filteredCards,
        hotspots,
        sectorDistribution,
        accidentDistribution,
      ),
    [accidentDistribution, filteredCards, hotspots, sectorDistribution],
  );

  useEffect(() => {
    if (incidentPoints.length === 0) {
      setSelectedIncidentId(null);
      return;
    }

    const stillVisible = incidentPoints.some(
      (incident) => incident.id === selectedIncidentId,
    );

    if (!stillVisible) {
      setSelectedIncidentId(incidentPoints[0].id);
    }
  }, [incidentPoints, selectedIncidentId]);

  function handleFilterChange(event) {
    const { name, value } = event.target;

    setFilters((currentFilters) => ({
      ...currentFilters,
      [name]: value,
    }));
  }

  function handleResetFilters() {
    setFilters({
      accidentType: "",
      dateFrom: "",
      dateTo: "",
      search: "",
      sector: "",
    });
  }

  function openCardDetail(cardId) {
    navigate(`/tarjetas/${cardId}`);
  }

  return (
    <div className="executive-page">
      <section className="card executive-hero">
        <div className="executive-hero__content">
          <p className="hero-card__eyebrow">Comandancia y direccion</p>
          <h2 className="executive-hero__title">Dashboard ejecutivo preliminar</h2>
          <p className="executive-hero__description">
            Vista concentrada para detectar presion operativa, sectores con mayor
            incidencia y zonas de calor construidas a partir de la geolocalizacion
            registrada en las tarjetas de infracciones.
          </p>
        </div>

        <div className="executive-hero__aside">
          <span className="role-badge">
            {user?.rol?.toUpperCase() ?? "SIN ROL"}
          </span>
          <span
            className={`novedades-connection-badge novedades-connection-badge--${connectionStatus}`}
          >
            {CONNECTION_STATUS_LABELS[connectionStatus]}
          </span>
          <p className="executive-hero__note">
            El mapa de calor es preliminar y agrupa eventos por cercania para dar
            lectura directiva rapida.
          </p>
        </div>
      </section>

      {errorMessage ? (
        <p className="page-feedback page-feedback--error">{errorMessage}</p>
      ) : null}
      {isLoading ? (
        <p className="page-feedback loading">
          Cargando tarjetas desde el backend...
        </p>
      ) : null}

      <section className="card executive-panel executive-panel--filters">
        <div className="filters executive-filters">
          <input
            className="search-input"
            name="search"
            onChange={handleFilterChange}
            placeholder="Buscar por tarjeta, lugar, placas, unidad o causalidad"
            type="search"
            value={filters.search}
          />

          <select
            className="filter-select"
            name="sector"
            onChange={handleFilterChange}
            value={filters.sector}
          >
            <option value="">Todos los sectores</option>
            {sectorOptions.map((sector) => (
              <option key={sector} value={sector}>
                {sector}
              </option>
            ))}
          </select>

          <select
            className="filter-select"
            name="accidentType"
            onChange={handleFilterChange}
            value={filters.accidentType}
          >
            <option value="">Todos los accidentes</option>
            {accidentTypeOptions.map((accidentType) => (
              <option key={accidentType} value={accidentType}>
                {accidentType}
              </option>
            ))}
          </select>

          <input
            className="filter-date"
            name="dateFrom"
            onChange={handleFilterChange}
            type="date"
            value={filters.dateFrom}
          />

          <input
            className="filter-date"
            name="dateTo"
            onChange={handleFilterChange}
            type="date"
            value={filters.dateTo}
          />

          <button
            className="btn btn--secondary"
            onClick={handleResetFilters}
            type="button"
          >
            Limpiar filtros
          </button>
        </div>

        <div className="executive-filter-summary">
          <strong>{filteredCards.length} incidentes visibles</strong>
          <span>
            Filtrado visual por fecha, sector y tipo de accidente sobre el total
            sincronizado en tiempo real.
          </span>
        </div>
      </section>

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
              <p>
                Zonas con mayor concentracion de eventos geolocalizados y puntos
                individuales por tarjeta.
              </p>
            </div>
          </div>

          <IncidentHeatMap
            hotspots={hotspots}
            incidents={incidentPoints}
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
              Solo danos / evento simple
            </span>
          </div>
        </article>

        <div className="executive-stack">
          <article className="card executive-panel">
            <div className="card-header">
              <div>
                <h3>Lectura rapida</h3>
                <p>Tres hallazgos principales del filtro actual.</p>
              </div>
            </div>

            <div className="executive-insights">
              {topInsights.map((insight) => (
                <div className="executive-insight" key={insight.label}>
                  <span className="executive-insight__label">{insight.label}</span>
                  <strong className="executive-insight__value">
                    {insight.value}
                  </strong>
                  <span className="executive-insight__detail">
                    {insight.detail}
                  </span>
                </div>
              ))}
            </div>
          </article>

          <HotspotPanel hotspots={hotspots} />
        </div>
      </section>

      <section className="executive-analytics-grid">
        <DistributionPanel
          emptyCopy="No hay sectores suficientes para mostrar comparativa."
          items={sectorDistribution}
          metricLabel="incidentes"
          title="Presion por sector"
        />
        <DistributionPanel
          emptyCopy="No hay tipos de accidente suficientes para mostrar comparativa."
          items={accidentDistribution}
          metricLabel="eventos"
          title="Tipo de accidente"
        />
        <DailyPulsePanel pulse={pulse} />
      </section>

      <section className="card executive-panel">
        <div className="card-header">
          <div>
            <h3>Incidentes prioritarios</h3>
            <p>
              Seleccion calculada por severidad, lesionados, fallecidos y volumen
              de involucrados.
            </p>
          </div>
        </div>

        {criticalIncidents.length > 0 ? (
          <div className="executive-incidents">
            {criticalIncidents.map((incident) => (
              <CriticalIncidentCard
                incident={incident}
                key={incident.id}
                onOpen={openCardDetail}
              />
            ))}
          </div>
        ) : (
          <p className="page-feedback">
            No hay tarjetas que coincidan con los filtros actuales.
          </p>
        )}
      </section>
    </div>
  );
}

