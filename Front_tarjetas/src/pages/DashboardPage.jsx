import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { CardDetail } from '../components/CardDetail';
import { CardsTable } from '../components/CardsTable';
import { StatsGrid } from '../components/StatsGrid';
import { fetchTarjetas } from '../tarjetas/tarjetas.api';
import {
  buildActivityFeed,
  buildDashboardMetrics,
  buildOperationalSummary,
  buildSectorOptions,
  buildSectorSummary,
  filterCards,
} from '../tarjetas/tarjetas.utils';

export function DashboardPage() {
  const [cards, setCards] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [filters, setFilters] = useState({
    fecha: '',
    search: '',
    sector: 'all',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCardId, setSelectedCardId] = useState(null);
  const [totalCards, setTotalCards] = useState(0);
  const { user } = useAuth();

  useEffect(() => {
    let isMounted = true;

    async function loadTarjetas() {
      setIsLoading(true);
      setErrorMessage('');

      try {
        const response = await fetchTarjetas({ limit: 100, page: 1 });

        if (!isMounted) {
          return;
        }

        setCards(response.data);
        setTotalCards(response.meta.total);
        setSelectedCardId((currentSelectedCardId) => {
          const cardStillExists = response.data.some(
            (card) => card.id === currentSelectedCardId,
          );

          return cardStillExists ? currentSelectedCardId : response.data[0]?.id ?? null;
        });
      } catch (error) {
        if (isMounted) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : 'No se pudieron cargar las tarjetas desde el backend.',
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadTarjetas();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredCards = useMemo(
    () => filterCards(cards, filters),
    [cards, filters],
  );
  const selectedCard =
    filteredCards.find((card) => card.id === selectedCardId) ?? filteredCards[0] ?? null;
  const dashboardMetrics = useMemo(
    () => buildDashboardMetrics(cards, totalCards),
    [cards, totalCards],
  );
  const summaryItems = useMemo(() => buildOperationalSummary(cards), [cards]);
  const activityFeed = useMemo(() => buildActivityFeed(cards), [cards]);
  const sectorSummary = useMemo(() => buildSectorSummary(cards), [cards]);
  const sectorOptions = useMemo(() => buildSectorOptions(cards), [cards]);
  const isOfficial = user?.rol === 'oficial';

  useEffect(() => {
    if (!selectedCard && filteredCards.length > 0) {
      setSelectedCardId(filteredCards[0].id);
    }
  }, [filteredCards, selectedCard]);

  function handleSelectCard(cardId) {
    setSelectedCardId(cardId);
  }

  return (
    <>
      <section className="hero-card">
        <div>
          <p className="hero-card__eyebrow">Front_tarjetas conectado</p>
          <h2 className="hero-card__title">Panel con datos reales de la base de datos</h2>
          <p className="hero-card__description">
            Lista, detalle, metricas y resumen operativo ya se calculan a partir del
            backend NestJS en lugar de usar datos simulados.
          </p>
        </div>

        <div className="hero-card__actions">
          <span className="role-badge">{totalCards} tarjeta(s)</span>
          <span className="role-badge">{cards.length} cargada(s)</span>
        </div>
      </section>

      {errorMessage ? <p className="page-feedback page-feedback--error">{errorMessage}</p> : null}
      {isLoading ? <p className="page-feedback">Cargando tarjetas desde la base de datos...</p> : null}

      <StatsGrid metrics={dashboardMetrics} />

      <CardsTable
        cards={filteredCards}
        fechaFilter={filters.fecha}
        isOfficial={isOfficial}
        onDateFilterChange={(fecha) =>
          setFilters((currentFilters) => ({ ...currentFilters, fecha }))
        }
        onSearchChange={(search) =>
          setFilters((currentFilters) => ({ ...currentFilters, search }))
        }
        onSectorChange={(sector) =>
          setFilters((currentFilters) => ({ ...currentFilters, sector }))
        }
        onSelectCard={handleSelectCard}
        searchTerm={filters.search}
        sectorFilter={filters.sector}
        sectorOptions={sectorOptions}
        selectedCardId={selectedCardId}
      />

      <CardDetail
        activityFeed={activityFeed}
        sectorSummary={sectorSummary}
        selectedCard={selectedCard}
        summaryItems={summaryItems}
      />
    </>
  );
}
