export const EMPTY_VALUE = '—';

export function normalizeText(value) {
  if (typeof value !== 'string') {
    return '';
  }

  return value.trim();
}

function normalizeOptionalNumber(value) {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  const parsedValue =
    typeof value === 'number' ? value : Number.parseFloat(String(value));

  return Number.isFinite(parsedValue) ? parsedValue : null;
}

export function getDisplayValue(value) {
  if (typeof value === 'number') {
    return String(value);
  }

  const normalizedValue = normalizeText(value);
  return normalizedValue || EMPTY_VALUE;
}

export function buildDateFromValue(dateValue) {
  const normalizedDate = normalizeText(dateValue);

  if (!normalizedDate) {
    return null;
  }

  const parsedDate = new Date(`${normalizedDate}T00:00:00`);
  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
}

function buildCardDateTime(card) {
  const dateValue = normalizeText(card.fecha);
  const timeValue = normalizeText(card.horaInicio) || '00:00:00';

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

export function normalizeTarjeta(tarjeta) {
  return {
    ...tarjeta,
    latitud: normalizeOptionalNumber(tarjeta.latitud),
    longitud: normalizeOptionalNumber(tarjeta.longitud),
    vehiculos: sortVehiculos(tarjeta.vehiculos ?? []),
  };
}

export function compareCardsByRecency(leftCard, rightCard) {
  return (
    buildCardDateTime(rightCard).getTime() -
    buildCardDateTime(leftCard).getTime()
  );
}

export function formatDateLabel(dateValue) {
  const parsedDate = buildDateFromValue(dateValue);

  if (!parsedDate) {
    return EMPTY_VALUE;
  }

  return new Intl.DateTimeFormat('es-MX', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(parsedDate);
}

export function formatTimeLabel(timeValue) {
  const normalizedTime = normalizeText(timeValue);

  if (!normalizedTime) {
    return EMPTY_VALUE;
  }

  return `${normalizedTime.slice(0, 5)} HORAS`;
}

export function buildVehicleCausalidadLabel(card) {
  const vehiculosCausalidad = (card.vehiculos ?? [])
    .map((vehiculo) => normalizeText(vehiculo.causalidad))
    .filter(Boolean)
    .join(' | ');

  return getDisplayValue(vehiculosCausalidad || card.causalidad);
}

export function inferMagnitud(card) {
  const resultsText = normalizeText(card.resultados).toLowerCase();

  if (!resultsText) {
    return 'PENDIENTE';
  }

  if (
    ['muerto', 'muertos', 'fallecido', 'fallecidos', 'deceso', 'fatal'].some(
      (term) => resultsText.includes(term),
    )
  ) {
    return 'FATAL';
  }

  if (
    ['herido', 'heridos', 'lesionado', 'lesionados'].some((term) =>
      resultsText.includes(term),
    )
  ) {
    return 'NO FATAL';
  }

  if (
    ['danos materiales', 'solo danos'].some((term) =>
      resultsText.includes(term),
    )
  ) {
    return 'SOLO DANOS MATERIALES';
  }

  return EMPTY_VALUE;
}

export function buildObservaciones(card, visibleVehicleCount = 3) {
  const baseText = normalizeText(card.resultados);
  const extraVehicleCount = Math.max(
    (card.vehiculos?.length ?? 0) - visibleVehicleCount,
    0,
  );
  const extraVehicleLabel =
    extraVehicleCount > 0
      ? `[+${extraVehicleCount} vehiculos adicionales]`
      : '';

  return getDisplayValue(
    [baseText, extraVehicleLabel].filter(Boolean).join(' '),
  );
}
