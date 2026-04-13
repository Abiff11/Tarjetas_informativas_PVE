import { Fragment, useEffect, useMemo, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { fetchTarjetaById, fetchTarjetas } from "../tarjetas/tarjetas.api";
import {
  connectTarjetasRealtime,
  TARJETAS_CONNECTION_STATUS,
} from "../tarjetas/tarjetas.realtime";

const EMPTY_VALUE = "—";
const VEHICLE_GROUP_TOTAL = 3;
const TABLE_COLUMN_TOTAL = 58;
const PAGE_SIZE = 100;
const VEHICLE_SUBHEADERS = [
  "NOMBRE",
  "SEXO",
  "EDAD",
  "ESTADO FISICO DEL CONDUCTOR",
  "VEHICULO",
  "SERVICIO",
  "SITIO / RAZON SOCIAL",
  "MARCA",
  "SUBMARCA",
  "MODELO",
  "COLOR",
  "PLACAS",
  "ENTIDAD",
];
const CONNECTION_STATUS_LABELS = {
  [TARJETAS_CONNECTION_STATUS.CONNECTED]: "Conectado",
  [TARJETAS_CONNECTION_STATUS.DISCONNECTED]: "Desconectado",
  [TARJETAS_CONNECTION_STATUS.RECONNECTING]: "Reconectando",
};

function normalizeText(value) {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim();
}

function getDisplayValue(value) {
  if (typeof value === "number") {
    return String(value);
  }

  const normalizedValue = normalizeText(value);
  return normalizedValue || EMPTY_VALUE;
}

function buildDateFromValue(dateValue) {
  const normalizedDate = normalizeText(dateValue);

  if (!normalizedDate) {
    return null;
  }

  const parsedDate = new Date(`${normalizedDate}T00:00:00`);
  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
}

function buildCardDateTime(card) {
  const dateValue = normalizeText(card.fecha);
  const timeValue = normalizeText(card.horaInicio) || "00:00:00";

  if (dateValue) {
    const parsedDate = new Date(`${dateValue}T${timeValue}`);

    if (!Number.isNaN(parsedDate.getTime())) {
      return parsedDate;
    }
  }

  const createdAt = new Date(card.createdAt);
  return Number.isNaN(createdAt.getTime()) ? new Date(0) : createdAt;
}

function sortVehiculos(vehiculos = []) {
  return [...vehiculos].sort(
    (leftVehiculo, rightVehiculo) =>
      (leftVehiculo.numeroVehiculo ?? 0) - (rightVehiculo.numeroVehiculo ?? 0),
  );
}

function normalizeTarjeta(tarjeta) {
  return {
    ...tarjeta,
    vehiculos: sortVehiculos(tarjeta.vehiculos ?? []),
  };
}

function compareCardsByRecency(leftCard, rightCard) {
  return (
    buildCardDateTime(rightCard).getTime() -
    buildCardDateTime(leftCard).getTime()
  );
}

function upsertCard(cards, tarjeta) {
  const normalizedTarjeta = normalizeTarjeta(tarjeta);
  const cardsWithoutCurrent = cards.filter(
    (currentCard) => currentCard.id !== normalizedTarjeta.id,
  );

  return [...cardsWithoutCurrent, normalizedTarjeta].sort(
    compareCardsByRecency,
  );
}

function formatDateLabel(dateValue) {
  const parsedDate = buildDateFromValue(dateValue);

  if (!parsedDate) {
    return EMPTY_VALUE;
  }

  return new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(parsedDate);
}

function formatTimeLabel(timeValue) {
  const normalizedTime = normalizeText(timeValue);

  if (!normalizedTime) {
    return EMPTY_VALUE;
  }

  return `${normalizedTime.slice(0, 5)} HORAS`;
}

function buildVehicleCausalidadLabel(card) {
  const vehiculosCausalidad = (card.vehiculos ?? [])
    .map((vehiculo) => normalizeText(vehiculo.causalidad))
    .filter(Boolean)
    .join(" | ");

  return getDisplayValue(vehiculosCausalidad || card.causalidad);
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
    card.lugar,
    card.causalidad,
    card.primerRespondiente,
    card.primerRespondienteUnidad,
    card.sector,
    ...vehiculoTokens,
  ]
    .map((value) => normalizeText(value).toLowerCase())
    .filter(Boolean)
    .join(" ");
}

function filterCards(cards, filters) {
  const normalizedSearch = normalizeText(filters.search).toLowerCase();

  return cards.filter((card) => {
    const cardDate = normalizeText(card.fecha);
    const matchesSearch =
      !normalizedSearch || buildSearchValue(card).includes(normalizedSearch);
    const matchesFrom = !filters.dateFrom || cardDate >= filters.dateFrom;
    const matchesTo = !filters.dateTo || cardDate <= filters.dateTo;

    return matchesSearch && matchesFrom && matchesTo;
  });
}

function inferMagnitud(card) {
  const resultsText = normalizeText(card.resultados).toLowerCase();

  if (!resultsText) {
    return "PENDIENTE";
  }

  if (
    ["muerto", "muertos", "fallecido", "fallecidos", "deceso", "fatal"].some(
      (term) => resultsText.includes(term),
    )
  ) {
    return "FATAL";
  }

  if (
    ["herido", "heridos", "lesionado", "lesionados"].some((term) =>
      resultsText.includes(term),
    )
  ) {
    return "NO FATAL";
  }

  if (
    ["danos materiales", "daños materiales", "solo danos", "solo daños"].some(
      (term) => resultsText.includes(term),
    )
  ) {
    return "SOLO DANOS MATERIALES";
  }

  return EMPTY_VALUE;
}

function buildObservaciones(card) {
  const baseText = normalizeText(card.resultados);
  const extraVehicleCount = Math.max(
    (card.vehiculos?.length ?? 0) - VEHICLE_GROUP_TOTAL,
    0,
  );
  const extraVehicleLabel =
    extraVehicleCount > 0
      ? `[+${extraVehicleCount} vehiculos adicionales]`
      : "";

  return getDisplayValue(
    [baseText, extraVehicleLabel].filter(Boolean).join(" "),
  );
}

function getVehicleAt(card, index) {
  return card.vehiculos?.[index] ?? null;
}

function buildVehicleCells(vehicle) {
  if (!vehicle) {
    return Array.from({ length: VEHICLE_SUBHEADERS.length }, () => EMPTY_VALUE);
  }

  return [
    getDisplayValue(vehicle.conductorNombre),
    EMPTY_VALUE,
    getDisplayValue(vehicle.conductorEdad),
    getDisplayValue(vehicle.estadoClinico),
    getDisplayValue(vehicle.claseVehiculo),
    EMPTY_VALUE,
    EMPTY_VALUE,
    getDisplayValue(vehicle.marca),
    getDisplayValue(vehicle.tipo),
    getDisplayValue(vehicle.modelo),
    getDisplayValue(vehicle.color),
    getDisplayValue(vehicle.placas),
    getDisplayValue(vehicle.estadoPlacas),
  ];
}

function getReportReferenceDate(filters) {
  const filterDate = filters.dateFrom || filters.dateTo;

  if (filterDate) {
    return buildDateFromValue(filterDate) ?? new Date();
  }

  return new Date();
}

function buildReportTitle(filters) {
  const referenceDate = getReportReferenceDate(filters);
  const monthLabel = new Intl.DateTimeFormat("es-MX", { month: "long" })
    .format(referenceDate)
    .toUpperCase();
  const year = referenceDate.getFullYear();
  const lastDay = new Date(year, referenceDate.getMonth() + 1, 0)
    .getDate()
    .toString()
    .padStart(2, "0");

  return `NOVEDADES DEL MES DE ${monthLabel} DEL 01 AL ${lastDay} DEL ${year}`;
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

function DetailValue({ label, value }) {
  return (
    <div className="novedades-detail-item">
      <span>{label}</span>
      <strong>{getDisplayValue(value)}</strong>
    </div>
  );
}

function DetailText({ title, value }) {
  return (
    <article className="surface-card">
      <h3>{title}</h3>
      <p>{getDisplayValue(value)}</p>
    </article>
  );
}

export function DashboardPage() {
  const { token, user } = useAuth();
  const [cards, setCards] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState(
    TARJETAS_CONNECTION_STATUS.DISCONNECTED,
  );
  const [errorMessage, setErrorMessage] = useState("");
  const [expandedCardId, setExpandedCardId] = useState(null);
  const [filters, setFilters] = useState({
    dateFrom: "",
    dateTo: "",
    search: "",
  });
  const [isLoading, setIsLoading] = useState(true);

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

        const sortedCards = mergedCards
          .map(normalizeTarjeta)
          .sort(compareCardsByRecency);

        setCards(sortedCards);
        setExpandedCardId((currentExpandedCardId) => {
          const cardStillExists = sortedCards.some(
            (card) => card.id === currentExpandedCardId,
          );

          return cardStillExists ? currentExpandedCardId : null;
        });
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
      onCreated: refreshCardFromBackend,
      onUpdated: refreshCardFromBackend,
    });

    return () => {
      isMounted = false;
      socket.disconnect();
    };
  }, [token]);

  const filteredCards = useMemo(
    () => filterCards(cards, filters),
    [cards, filters],
  );
  const reportTitle = useMemo(() => buildReportTitle(filters), [filters]);

  function handleFilterChange(event) {
    const { name, value } = event.target;

    setFilters((currentFilters) => ({
      ...currentFilters,
      [name]: value,
    }));
  }

  function handleResetFilters() {
    setFilters({
      dateFrom: "",
      dateTo: "",
      search: "",
    });
  }

  function toggleExpandedRow(cardId) {
    setExpandedCardId((currentExpandedCardId) =>
      currentExpandedCardId === cardId ? null : cardId,
    );
  }

  return (
    <div className="novedades-page">
      <section className="novedades-shell">
        <div className="novedades-shell__top">
          <div className="novedades-intro">
            <p className="hero-card__eyebrow">Consulta operativa</p>
            <h2 className="novedades-page__title">Novedades</h2>
            <p className="novedades-page__subtitle">
              Consulta en tiempo real de tarjetas informativas
            </p>
          </div>

          <div className="novedades-shell__meta">
            <span className="role-badge">
              {user?.rol?.toUpperCase() ?? "SIN ROL"}
            </span>
            <span
              className={`novedades-connection-badge novedades-connection-badge--${connectionStatus}`}
            >
              {CONNECTION_STATUS_LABELS[connectionStatus]}
            </span>
          </div>
        </div>

        <div className="novedades-report-bar">
          <strong>{reportTitle}</strong>
          <span>
            Listado sincronizado con `GET /tarjetas` y eventos `tarjeta.created`
            / `tarjeta.updated`.
          </span>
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

      <section className="card novedades-board">
        <div className="filters novedades-filters">
          <input
            className="search-input"
            name="search"
            onChange={handleFilterChange}
            placeholder="Buscar por tarjeta, lugar, nomenclatura, causalidad, conductor, placas, turno o unidad"
            type="search"
            value={filters.search}
          />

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

        <div className="novedades-table-shell">
          <div className="table-wrapper novedades-table-wrap">
            <table className="data-table novedades-table">
              <thead>
                <tr>
                  <th rowSpan="2">ID</th>
                  <th rowSpan="2">TARJETA INFORMATIVA</th>
                  <th rowSpan="2">FECHA</th>
                  <th rowSpan="2">HORA</th>
                  <th rowSpan="2">LUGAR</th>
                  <th rowSpan="2">MAGNITUD DEL ACCIDENTE</th>
                  <th rowSpan="2">TIPO DE ACCIDENTE</th>
                  <th rowSpan="2">CAUSA DETERMINANTE</th>
                  <th rowSpan="2">VEHICULOS INVOLUCRADOS</th>
                  <th colSpan="13">CONDUCTOR Y DATOS DEL VEHICULO 1</th>
                  <th colSpan="13">CONDUCTOR Y DATOS DEL VEHICULO 2</th>
                  <th colSpan="13">CONDUCTOR Y DATOS DEL VEHICULO 3</th>
                  <th rowSpan="2">PERSONAS INVOLUCRADAS</th>
                  <th rowSpan="2">MUERTOS</th>
                  <th rowSpan="2">HERIDOS</th>
                  <th rowSpan="2">ILESOS</th>
                  <th rowSpan="2">VALOR DE DANOS MATERIALES $$$$$$$</th>
                  <th rowSpan="2">TIPO DE ACUERDO</th>
                  <th rowSpan="2">
                    MOTIVO POR LO QUE SE PONE A DISP. DEL M.P.
                  </th>
                  <th rowSpan="2">OBSERVACIONES</th>
                  <th rowSpan="2">TURNO</th>
                  <th rowSpan="2">UNIDAD</th>
                </tr>
                <tr>
                  {Array.from(
                    { length: VEHICLE_GROUP_TOTAL },
                    (_, groupIndex) =>
                      VEHICLE_SUBHEADERS.map((subheader) => (
                        <th key={`${groupIndex + 1}-${subheader}`}>
                          {subheader}
                        </th>
                      )),
                  ).flat()}
                </tr>
              </thead>

              <tbody>
                {filteredCards.length > 0 ? (
                  filteredCards.map((card, index) => {
                    const isExpanded = expandedCardId === card.id;
                    const groupedVehicleCells = Array.from(
                      { length: VEHICLE_GROUP_TOTAL },
                      (_, vehicleIndex) =>
                        buildVehicleCells(getVehicleAt(card, vehicleIndex)),
                    ).flat();

                    return (
                      <Fragment key={card.id}>
                        <tr
                          className={isExpanded ? "table-row--selected" : ""}
                          onClick={() => toggleExpandedRow(card.id)}
                        >
                          <td>{index + 1}</td>
                          <td title={card.nomenclatura}>
                            <div className="novedades-cell novedades-cell--sm">
                              {getDisplayValue(card.nomenclatura)}
                            </div>
                          </td>
                          <td>{formatDateLabel(card.fecha)}</td>
                          <td>{formatTimeLabel(card.horaInicio)}</td>
                          <td title={card.lugar}>
                            <div className="novedades-cell novedades-cell--md">
                              {getDisplayValue(card.lugar)}
                            </div>
                          </td>
                          <td>{inferMagnitud(card)}</td>
                          <td title={card.nomenclatura}>
                            <div className="novedades-cell novedades-cell--sm">
                              {getDisplayValue(card.nomenclatura)}
                            </div>
                          </td>
                          <td title={buildVehicleCausalidadLabel(card)}>
                            <div className="novedades-cell novedades-cell--md">
                              {buildVehicleCausalidadLabel(card)}
                            </div>
                          </td>
                          <td>{card.vehiculos?.length ?? 0}</td>
                          {groupedVehicleCells.map(
                            (cellValue, vehicleCellIndex) => (
                              <td
                                key={`${card.id}-vehicle-${vehicleCellIndex}`}
                                title={cellValue}
                              >
                                <div className="novedades-cell novedades-cell--sm">
                                  {cellValue}
                                </div>
                              </td>
                            ),
                          )}
                          <td>{EMPTY_VALUE}</td>
                          <td>{EMPTY_VALUE}</td>
                          <td>{EMPTY_VALUE}</td>
                          <td>{EMPTY_VALUE}</td>
                          <td>{EMPTY_VALUE}</td>
                          <td>{EMPTY_VALUE}</td>
                          <td>{EMPTY_VALUE}</td>
                          <td title={buildObservaciones(card)}>
                            <div className="novedades-cell novedades-cell--lg">
                              {buildObservaciones(card)}
                            </div>
                          </td>
                          <td>{EMPTY_VALUE}</td>
                          <td>
                            {getDisplayValue(card.primerRespondienteUnidad)}
                          </td>
                        </tr>

                        {isExpanded ? (
                          <tr className="novedades-row-details">
                            <td colSpan={TABLE_COLUMN_TOTAL}>
                              <div className="novedades-detail-layout">
                                <section className="novedades-detail-card">
                                  <div className="section-header">
                                    <div>
                                      <h3>Detalle de la tarjeta</h3>
                                      <p>
                                        Primer respondiente, resultados y datos
                                        que no caben en la tabla principal.
                                      </p>
                                    </div>
                                  </div>

                                  <div className="novedades-detail-grid">
                                    <DetailValue
                                      label="Primer respondiente"
                                      value={card.primerRespondiente}
                                    />
                                    <DetailValue
                                      label="Grado del primer respondiente"
                                      value={card.primerRespondienteGrado}
                                    />
                                    <DetailValue
                                      label="Acompanantes"
                                      value={
                                        card.primerRespondienteAcompanantesCantidad
                                      }
                                    />
                                    <DetailValue
                                      label="Unidad"
                                      value={card.primerRespondienteUnidad}
                                    />
                                    <DetailValue
                                      label="Hora de termino"
                                      value={
                                        card.horaTermino
                                          ? formatTimeLabel(card.horaTermino)
                                          : EMPTY_VALUE
                                      }
                                    />
                                    <DetailValue
                                      label="Firmante / perito"
                                      value={card.elaboraNombre}
                                    />
                                    <DetailValue
                                      label="Grado de quien elabora"
                                      value={card.elaboraGrado}
                                    />
                                    <DetailValue
                                      label="Adscripcion"
                                      value={card.elaboraAdscripcion}
                                    />
                                  </div>

                                  <div className="content-grid">
                                    <DetailText
                                      title="Resultados"
                                      value={card.resultados}
                                    />
                                    <DetailText
                                      title="Causalidad consolidada"
                                      value={buildVehicleCausalidadLabel(card)}
                                    />
                                  </div>
                                </section>

                                <section className="novedades-detail-card">
                                  <div className="section-header">
                                    <div>
                                      <h3>Vehiculos reales vinculados</h3>
                                      <p>
                                        Se muestran todos los vehiculos del
                                        arreglo real, incluidos los que no caben
                                        en los primeros tres grupos del formato.
                                      </p>
                                    </div>
                                  </div>

                                  <div className="vehicle-grid">
                                    {card.vehiculos?.length ? (
                                      card.vehiculos.map((vehiculo) => (
                                        <article
                                          className="vehicle-card novedades-vehicle-card"
                                          key={`${card.id}-${vehiculo.numeroVehiculo}`}
                                        >
                                          <div className="vehicle-card__header">
                                            <strong>
                                              Vehiculo {vehiculo.numeroVehiculo}
                                            </strong>
                                            <span>
                                              {getDisplayValue(vehiculo.placas)}
                                            </span>
                                          </div>
                                          <p>
                                            {getDisplayValue(
                                              vehiculo.claseVehiculo,
                                            )}{" "}
                                            · {getDisplayValue(vehiculo.marca)}{" "}
                                            · {getDisplayValue(vehiculo.tipo)}
                                          </p>
                                          <p>
                                            Conductor:{" "}
                                            {getDisplayValue(
                                              vehiculo.conductorNombre,
                                            )}
                                          </p>
                                          <p>
                                            Estado clinico:{" "}
                                            {getDisplayValue(
                                              vehiculo.estadoClinico,
                                            )}
                                          </p>
                                          <p>
                                            Modelo:{" "}
                                            {getDisplayValue(vehiculo.modelo)}
                                          </p>
                                          <p>
                                            Color:{" "}
                                            {getDisplayValue(vehiculo.color)}
                                          </p>
                                          <p>
                                            Entidad:{" "}
                                            {getDisplayValue(
                                              vehiculo.estadoPlacas,
                                            )}
                                          </p>
                                          <p>
                                            Propietario:{" "}
                                            {getDisplayValue(
                                              vehiculo.propietarioNombre,
                                            )}
                                          </p>
                                          <p>
                                            Domicilio:{" "}
                                            {getDisplayValue(
                                              vehiculo.domicilio,
                                            )}
                                          </p>
                                          <p>
                                            Causalidad:{" "}
                                            {getDisplayValue(
                                              vehiculo.causalidad,
                                            )}
                                          </p>
                                          <p>
                                            Aseguradora:{" "}
                                            {getDisplayValue(
                                              vehiculo.aseguradora,
                                            )}
                                          </p>
                                          <p>
                                            Danos:{" "}
                                            {getDisplayValue(vehiculo.danos)}
                                          </p>
                                          <p>
                                            Estimado de danos:{" "}
                                            {getDisplayValue(
                                              vehiculo.estimadoDanos,
                                            )}
                                          </p>
                                        </article>
                                      ))
                                    ) : (
                                      <p className="empty-state__copy">
                                        La tarjeta no tiene vehiculos
                                        vinculados.
                                      </p>
                                    )}
                                  </div>
                                </section>
                              </div>
                            </td>
                          </tr>
                        ) : null}
                      </Fragment>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      className="table-empty empty-state"
                      colSpan={TABLE_COLUMN_TOTAL}
                    >
                      No hay tarjetas que coincidan con los filtros actuales.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
