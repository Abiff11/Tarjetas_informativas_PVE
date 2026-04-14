import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { fetchTarjetaById, fetchTarjetas } from "../tarjetas/tarjetas.api";
import {
  buildObservaciones,
  buildVehicleCausalidadLabel,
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
const CONNECTION_STATUS_LABELS = {
  [TARJETAS_CONNECTION_STATUS.CONNECTED]: "Conectado",
  [TARJETAS_CONNECTION_STATUS.DISCONNECTED]: "Desconectado",
  [TARJETAS_CONNECTION_STATUS.RECONNECTING]: "Reconectando",
};

function normalizeIdentifierToken(value) {
  return normalizeText(value).toLowerCase().replace(/[^0-9a-z]/g, "");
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
  const vehicleTokens = (card.vehiculos ?? []).flatMap((vehiculo) => [
    vehiculo.conductorNombre,
    vehiculo.placas,
    vehiculo.marca,
    vehiculo.tipo,
    vehiculo.causalidad,
  ]);

  return [
    card.nomenclatura,
    card.sector,
    card.tipoAccidente,
    card.lugar,
    card.causalidad,
    card.primerRespondiente,
    card.primerRespondienteUnidad,
    card.turno,
    card.unidad,
    ...vehicleTokens,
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

    return matchesSearch && matchesFrom && matchesTo;
  });
}

function buildStatusLabel(card) {
  if ((card.muertos ?? 0) > 0) {
    return "Critico";
  }

  if ((card.heridos ?? 0) > 0) {
    return "Lesionados";
  }

  return "Solo danos";
}

function buildStatusBadgeClass(card) {
  if ((card.muertos ?? 0) > 0) {
    return "badge badge--danger";
  }

  if ((card.heridos ?? 0) > 0) {
    return "badge badge--warning";
  }

  return "badge badge--success";
}

export function NovedadesPage() {
  const navigate = useNavigate();
  const { token, user } = useAuth();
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

        setCards(
          mergedCards.map(normalizeTarjeta).sort(compareCardsByRecency),
        );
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

  const filteredCards = useMemo(
    () => filterCards(cards, filters),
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

  function openCardDetail(cardId) {
    navigate(`/tarjetas/${cardId}`);
  }

  return (
    <div className="novedades-page">
      <section className="novedades-shell">
        <div className="novedades-shell__top">
          <div className="novedades-intro">
            <p className="hero-card__eyebrow">Consulta operativa</p>
            <h2 className="novedades-page__title">Novedades</h2>
            <p className="novedades-page__subtitle">
              Listado en tiempo real de tarjetas informativas conforme se van
              registrando y actualizando.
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
          <strong>{filteredCards.length} tarjetas visibles</strong>
            <span>
              La tabla se alimenta de `GET /tarjetas` y se actualiza por socket
              con `tarjeta.created` y `tarjeta.updated`.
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
            placeholder="Buscar por tarjeta, lugar, placas, conductor, unidad o causalidad"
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
                <th>Tarjeta</th>
                <th>Fecha</th>
                <th>Hora</th>
                <th>Sector</th>
                <th>Tipo</th>
                <th>Lugar</th>
                <th>Estado</th>
                <th>Unidad</th>
                <th>Observaciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredCards.length > 0 ? (
                filteredCards.map((card) => (
                  <tr
                    key={card.id}
                    className="novedades-table__row"
                    onClick={() => openCardDetail(card.id)}
                  >
                    <td>
                      <strong>{getDisplayValue(card.nomenclatura)}</strong>
                    </td>
                    <td>{formatDateLabel(card.fecha)}</td>
                    <td>{formatTimeLabel(card.horaInicio)}</td>
                    <td>{getDisplayValue(card.sector)}</td>
                    <td title={buildVehicleCausalidadLabel(card)}>
                      <div className="novedades-cell novedades-cell--md">
                        {getDisplayValue(card.tipoAccidente || inferMagnitud(card))}
                      </div>
                    </td>
                    <td title={card.lugar}>
                      <div className="novedades-cell novedades-cell--lg">
                        {getDisplayValue(card.lugar)}
                      </div>
                    </td>
                    <td>
                      <span className={buildStatusBadgeClass(card)}>
                        {buildStatusLabel(card)}
                      </span>
                    </td>
                    <td>{getDisplayValue(card.unidad || card.primerRespondienteUnidad)}</td>
                    <td title={buildObservaciones(card, 2)}>
                      <div className="novedades-cell novedades-cell--lg">
                        {buildObservaciones(card, 2)}
                      </div>
                    </td>
                  </tr>
                ))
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

