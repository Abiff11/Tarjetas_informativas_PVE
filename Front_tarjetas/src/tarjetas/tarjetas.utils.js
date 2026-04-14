function parseIsoDate(dateValue) {
  const parsedDate = new Date(dateValue);

  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
}

function parseTimeToMinutes(timeValue) {
  if (!timeValue) {
    return null;
  }

  const [hours, minutes] = timeValue.split(':').map((value) => Number(value));

  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return null;
  }

  return hours * 60 + minutes;
}

function buildDurationMinutes(startTime, endTime) {
  const startMinutes = parseTimeToMinutes(startTime);
  const endMinutes = parseTimeToMinutes(endTime);

  if (startMinutes === null || endMinutes === null || endMinutes < startMinutes) {
    return null;
  }

  return endMinutes - startMinutes;
}

export function formatDateLabel(dateValue) {
  const parsedDate = parseIsoDate(dateValue);

  if (!parsedDate) {
    return 'Sin fecha';
  }

  return new Intl.DateTimeFormat('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsedDate);
}

export function formatDateTimeLabel(dateValue) {
  const parsedDate = parseIsoDate(dateValue);

  if (!parsedDate) {
    return 'Sin fecha';
  }

  return new Intl.DateTimeFormat('es-MX', {
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    month: 'short',
  }).format(parsedDate);
}

function formatAverageMinutes(durationValues) {
  if (durationValues.length === 0) {
    return 'Sin cierre';
  }

  const totalDuration = durationValues.reduce(
    (accumulator, currentValue) => accumulator + currentValue,
    0,
  );

  return `${Math.round(totalDuration / durationValues.length)} min promedio`;
}

export function buildDashboardMetrics(cards, total) {
  const totalVehiculos = cards.reduce(
    (accumulator, card) => accumulator + card.vehiculos.length,
    0,
  );
  const uniqueSectors = new Set(cards.map((card) => card.sector));
  const latestCard = [...cards].sort(
    (leftCard, rightCard) =>
      new Date(rightCard.createdAt).getTime() - new Date(leftCard.createdAt).getTime(),
  )[0];

  return [
    {
      label: 'Tarjetas en BD',
      trend: total > cards.length ? `Mostrando ${cards.length} de ${total}` : 'Carga completa',
      value: String(total),
    },
    {
      label: 'Sectores activos',
      trend: 'Con registros disponibles',
      value: String(uniqueSectors.size),
    },
    {
      label: 'Vehiculos ligados',
      trend: 'Asociados a las tarjetas cargadas',
      value: String(totalVehiculos),
    },
    {
      label: 'Ultima captura',
      trend: latestCard ? formatDateTimeLabel(latestCard.createdAt) : 'Sin registros',
      value: latestCard ? latestCard.nomenclatura : 'N/A',
    },
  ];
}

export function buildOperationalSummary(cards) {
  const openCards = cards.filter((card) => !card.horaTermino).length;
  const closedCards = cards.filter((card) => Boolean(card.horaTermino)).length;
  const cardsWithVehicles = cards.filter((card) => card.vehiculos.length > 0).length;

  return [
    {
      label: 'Con cierre',
      tone: 'success',
      value: closedCards,
    },
    {
      label: 'Sin cierre',
      tone: 'warning',
      value: openCards,
    },
    {
      label: 'Con vehiculos',
      tone: 'danger',
      value: cardsWithVehicles,
    },
  ];
}

export function buildActivityFeed(cards) {
  return [...cards]
    .sort(
      (leftCard, rightCard) =>
        new Date(rightCard.updatedAt).getTime() - new Date(leftCard.updatedAt).getTime(),
    )
    .slice(0, 4)
    .map((card) => ({
      description: `${card.sector} · ${card.vehiculos.length} vehiculo(s) relacionado(s).`,
      timestamp: formatDateTimeLabel(card.updatedAt),
      title: card.nomenclatura,
    }));
}

export function buildSectorSummary(cards) {
  const sectorMap = new Map();

  for (const card of cards) {
    const currentSector = sectorMap.get(card.sector) ?? {
      cards: 0,
      durations: [],
      name: card.sector,
    };

    currentSector.cards += 1;

    const durationMinutes = buildDurationMinutes(card.horaInicio, card.horaTermino);

    if (durationMinutes !== null) {
      currentSector.durations.push(durationMinutes);
    }

    sectorMap.set(card.sector, currentSector);
  }

  return [...sectorMap.values()]
    .sort((leftSector, rightSector) => rightSector.cards - leftSector.cards)
    .slice(0, 4)
    .map((sector) => ({
      cards: sector.cards,
      name: sector.name,
      responseTime: formatAverageMinutes(sector.durations),
    }));
}

export function buildSectorOptions(cards) {
  return [...new Set(cards.map((card) => card.sector))].sort((leftValue, rightValue) =>
    leftValue.localeCompare(rightValue),
  );
}

export function filterCards(cards, filters) {
  const normalizedSearchTerm = filters.search.trim().toLowerCase();

  return cards.filter((card) => {
    const matchesSearch =
      !normalizedSearchTerm ||
      `${card.id} ${card.sector} ${card.nomenclatura} ${card.lugar}`
        .toLowerCase()
        .includes(normalizedSearchTerm);
    const matchesSector =
      !filters.sector || filters.sector === 'all' || card.sector === filters.sector;
    const matchesDate = !filters.fecha || card.fecha === filters.fecha;

    return matchesSearch && matchesSector && matchesDate;
  });
}

