import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { resolveTarjetasViewMetaByPathname } from "../auth/auth.constants";
import { fetchTarjetaById, fetchTarjetas } from "../tarjetas/tarjetas.api";

import {
  formatDateLabel,
  formatTimeLabel,
  getDisplayValue,
  normalizeTarjeta,
} from "../tarjetas/tarjetas.formatters";
import {
  buildPresentationRows,
  NOVEDADES_ROW_FIELDS,
} from "./novedadesPresentationRows";

import {
  connectTarjetasRealtime,
  TARJETAS_CONNECTION_STATUS,
} from "../tarjetas/tarjetas.realtime";

const PAGE_SIZE = 100;
const CONNECTION_STATUS_LABELS = {
  [TARJETAS_CONNECTION_STATUS.CONNECTED]: "Conectado",
  [TARJETAS_CONNECTION_STATUS.DISCONNECTED]: "Desconectado",
  [TARJETAS_CONNECTION_STATUS.RECONNECTING]: "Reconectando",
};

const VIEW_COPY_BY_MODE = {
  mis_tarjetas: {
    eyebrow: "Operación",
    title: "Mis tarjetas",
    subtitle:
      "Consulta y seguimiento de tus tarjetas informativas registradas y actualizadas en tiempo real.",
    reportLabel: "Tus tarjetas visibles",
    reportDescription:
      "La tabla muestra tus tarjetas con filtros operativos y actualización por socket.",
  },
  tarjetas_informativas: {
    eyebrow: "Consulta operativa",
    title: "Tarjetas informativas",
    subtitle:
      "Listado global de tarjetas informativas conforme se van registrando y actualizando.",
    reportLabel: "Tarjetas visibles",
    reportDescription:
      "La tabla muestra el listado global con filtros operativos y actualización por socket.",
  },
};

const DEFAULT_VIEW_COPY = VIEW_COPY_BY_MODE.tarjetas_informativas;

function normalizeTextValue(value) {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim();
}

function isTarjetaPendingForCompletion(tarjeta) {
  const missingHoraTermino = !normalizeTextValue(tarjeta?.horaTermino);
  const missingResultados = !normalizeTextValue(tarjeta?.resultados);

  return missingHoraTermino || missingResultados;
}

function resolveListingPathFromMode(viewMode) {
  if (viewMode === "mis_tarjetas") {
    return "/mis-tarjetas";
  }

  return "/tarjetas-informativas";
}


function upsertCard(cards, tarjeta) {

  const normalizedTarjeta = normalizeTarjeta(tarjeta);
  const cardsWithoutCurrent = cards.filter(
    (currentCard) => currentCard.id !== normalizedTarjeta.id,
  );

  return [...cardsWithoutCurrent, normalizedTarjeta];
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


export function NovedadesPage() {

  const navigate = useNavigate();
  const location = useLocation();
  const { token, user } = useAuth();
  const tarjetasViewMeta = useMemo(
    () => resolveTarjetasViewMetaByPathname(location.pathname),
    [location.pathname],
  );
  const viewMode = tarjetasViewMeta?.viewKey ?? "tarjetas_informativas";
  const currentViewCopy = VIEW_COPY_BY_MODE[viewMode] ?? DEFAULT_VIEW_COPY;
  const detailFromPath = resolveListingPathFromMode(viewMode);

  const [cards, setCards] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState(
    TARJETAS_CONNECTION_STATUS.DISCONNECTED,
  );
  const [errorMessage, setErrorMessage] = useState("");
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

        setCards(mergedCards.map(normalizeTarjeta));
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

  const filteredRows = useMemo(
    () => buildPresentationRows(cards, filters),
    [cards, filters],
  );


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

  function buildStatusLabelFromRow(row) {
    if ((Number(row[NOVEDADES_ROW_FIELDS.DEATHS]) || 0) > 0) {
      return "Critico";
    }

    if ((Number(row[NOVEDADES_ROW_FIELDS.INJURED]) || 0) > 0) {
      return "Lesionados";
    }

    return "Solo daños";
  }

  function buildStatusBadgeClassFromRow(row) {
    if ((Number(row[NOVEDADES_ROW_FIELDS.DEATHS]) || 0) > 0) {
      return "badge badge--danger";
    }

    if ((Number(row[NOVEDADES_ROW_FIELDS.INJURED]) || 0) > 0) {
      return "badge badge--warning";
    }

    return "badge badge--success";
  }

  function openCardDetail(cardId) {
    navigate(`/tarjetas/${cardId}`, {
      state: {
        from: detailFromPath,
      },
    });
  }

  function openCardCompletion(event, cardId) {
    event.stopPropagation();
    navigate(`/tarjetas/${cardId}/completar`);
  }

  const canShowCompletionAction =
    viewMode === "mis_tarjetas" && user?.rol === "oficial";

  return (

    <div className="novedades-page">
      <section className="novedades-shell">
        <div className="novedades-shell__top">
          <div className="novedades-intro">
            <p className="hero-card__eyebrow">{currentViewCopy.eyebrow}</p>
            <h2 className="novedades-page__title">{currentViewCopy.title}</h2>
            <p className="novedades-page__subtitle">{currentViewCopy.subtitle}</p>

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
            <strong>{filteredRows.length} {currentViewCopy.reportLabel}</strong>

            <span>{currentViewCopy.reportDescription}</span>

        </div>
      </section>

      {errorMessage ? (
        <p className="page-feedback page-feedback--error">{errorMessage}</p>
      ) : null}
      {isLoading ? (
        <p className="page-feedback loading">
          Cargando tarjetas informativas...
        </p>
      ) : null}

      <section className="card novedades-board">
        <div className="filters novedades-filters">
          <input
            className="search-input"
            name="search"
            onChange={handleFilterChange}
            placeholder="Buscar por tarjeta, fecha, hora, tipo, lugar, unidad, observaciones o causalidad"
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

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Tarjeta informativa</th>

                <th>Fecha</th>
                <th>Hora</th>
                <th>Tipo</th>
                <th>Lugar</th>
                <th>Estado</th>
                <th>Unidad</th>
                <th>Observaciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.length > 0 ? (
                filteredRows.map(({ cardId, row }) => {
                  const tarjeta = cards.find((card) => card.id === cardId);
                  const isPendingForCompletion = isTarjetaPendingForCompletion(tarjeta);

                  return (
                    <tr
                      key={cardId}
                      className="novedades-table__row"
                      onClick={() => openCardDetail(cardId)}
                    >
                      <td>
                        <strong>{getDisplayValue(row[NOVEDADES_ROW_FIELDS.PRESENTATION_ID])}</strong>
                      </td>
                      <td>
                        <strong>{getDisplayValue(row[NOVEDADES_ROW_FIELDS.CARD])}</strong>
                      </td>
                      <td>{formatDateLabel(row[NOVEDADES_ROW_FIELDS.DATE])}</td>
                      <td>{formatTimeLabel(row[NOVEDADES_ROW_FIELDS.TIME])}</td>
                      <td title={getDisplayValue(row[NOVEDADES_ROW_FIELDS.DETERMINING_CAUSE])}>
                        <div className="novedades-cell novedades-cell--md">
                          {getDisplayValue(
                            row[NOVEDADES_ROW_FIELDS.ACCIDENT_TYPE] || row[NOVEDADES_ROW_FIELDS.ACCIDENT_MAGNITUDE],
                          )}
                        </div>
                      </td>
                      <td title={row[NOVEDADES_ROW_FIELDS.LOCATION]}>
                        <div className="novedades-cell novedades-cell--lg">
                          {getDisplayValue(row[NOVEDADES_ROW_FIELDS.LOCATION])}
                        </div>
                      </td>
                      <td>
                        <span className={buildStatusBadgeClassFromRow(row)}>
                          {buildStatusLabelFromRow(row)}
                        </span>
                      </td>
                      <td>{getDisplayValue(row[NOVEDADES_ROW_FIELDS.UNIT])}</td>
                      <td title={getDisplayValue(row[NOVEDADES_ROW_FIELDS.OBSERVATIONS])}>
                        <div className="novedades-cell novedades-cell--lg">
                          {getDisplayValue(row[NOVEDADES_ROW_FIELDS.OBSERVATIONS])}
                        </div>
                        {canShowCompletionAction && isPendingForCompletion ? (
                          <button
                            className="btn btn--secondary btn--sm"
                            onClick={(event) => openCardCompletion(event, cardId)}
                            type="button"
                          >
                            Completar
                          </button>
                        ) : null}
                      </td>
                    </tr>
                  );
                })
              ) : (

                <tr>
                  <td className="table-empty empty-state" colSpan={9}>

                    No hay tarjetas que coincidan con los filtros actuales.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

