import { normalizeText } from "../tarjetas/tarjetas.formatters";
import { mapTarjetaToNovedadesRow } from "../utils/mapperNovedades";

export const NOVEDADES_ROW_FIELDS = {
  PRESENTATION_ID: "ID",
  CARD: "TARJETA INFORMATIVA",
  DATE: "FECHA",
  TIME: "HORA",
  ACCIDENT_TYPE: "TIPO DE ACCIDENTE",
  ACCIDENT_MAGNITUDE: "MAGNITUD DEL ACCIDENTE",
  LOCATION: "LUGAR",
  DETERMINING_CAUSE: "CAUSA DETERMINANTE",
  UNIT: "UNIDAD",
  OBSERVATIONS: "OBSERVACIONES",
  DEATHS: "MUERTOS",
  INJURED: "HERIDOS",
};

const NOVEDADES_CONSUMED_FIELDS = [
  NOVEDADES_ROW_FIELDS.CARD,
  NOVEDADES_ROW_FIELDS.DATE,
  NOVEDADES_ROW_FIELDS.TIME,
  NOVEDADES_ROW_FIELDS.ACCIDENT_TYPE,
  NOVEDADES_ROW_FIELDS.ACCIDENT_MAGNITUDE,
  NOVEDADES_ROW_FIELDS.LOCATION,
  NOVEDADES_ROW_FIELDS.DETERMINING_CAUSE,
  NOVEDADES_ROW_FIELDS.UNIT,
  NOVEDADES_ROW_FIELDS.OBSERVATIONS,
  NOVEDADES_ROW_FIELDS.DEATHS,
  NOVEDADES_ROW_FIELDS.INJURED,
];

const IS_DEV = import.meta.env.DEV;

function normalizeIdentifierToken(value) {
  return normalizeText(value).toLowerCase().replace(/[^0-9a-z]/g, "");
}

function normalizePresentationRow(row) {
  const normalizedRow = row ?? {};

  return {
    [NOVEDADES_ROW_FIELDS.CARD]: normalizedRow[NOVEDADES_ROW_FIELDS.CARD] ?? "",
    [NOVEDADES_ROW_FIELDS.DATE]: normalizedRow[NOVEDADES_ROW_FIELDS.DATE] ?? "",
    [NOVEDADES_ROW_FIELDS.TIME]: normalizedRow[NOVEDADES_ROW_FIELDS.TIME] ?? "",
    [NOVEDADES_ROW_FIELDS.ACCIDENT_TYPE]:
      normalizedRow[NOVEDADES_ROW_FIELDS.ACCIDENT_TYPE] ?? "",
    [NOVEDADES_ROW_FIELDS.ACCIDENT_MAGNITUDE]:
      normalizedRow[NOVEDADES_ROW_FIELDS.ACCIDENT_MAGNITUDE] ?? "",
    [NOVEDADES_ROW_FIELDS.LOCATION]: normalizedRow[NOVEDADES_ROW_FIELDS.LOCATION] ?? "",
    [NOVEDADES_ROW_FIELDS.DETERMINING_CAUSE]:
      normalizedRow[NOVEDADES_ROW_FIELDS.DETERMINING_CAUSE] ?? "",
    [NOVEDADES_ROW_FIELDS.UNIT]: normalizedRow[NOVEDADES_ROW_FIELDS.UNIT] ?? "",
    [NOVEDADES_ROW_FIELDS.OBSERVATIONS]:
      normalizedRow[NOVEDADES_ROW_FIELDS.OBSERVATIONS] ?? "",
    [NOVEDADES_ROW_FIELDS.DEATHS]: normalizedRow[NOVEDADES_ROW_FIELDS.DEATHS] ?? "",
    [NOVEDADES_ROW_FIELDS.INJURED]: normalizedRow[NOVEDADES_ROW_FIELDS.INJURED] ?? "",
  };
}

function buildSearchValueFromRow(row) {
  return [
    row[NOVEDADES_ROW_FIELDS.CARD],
    row[NOVEDADES_ROW_FIELDS.DATE],
    row[NOVEDADES_ROW_FIELDS.TIME],
    row[NOVEDADES_ROW_FIELDS.ACCIDENT_TYPE],
    row[NOVEDADES_ROW_FIELDS.ACCIDENT_MAGNITUDE],
    row[NOVEDADES_ROW_FIELDS.LOCATION],
    row[NOVEDADES_ROW_FIELDS.UNIT],
    row[NOVEDADES_ROW_FIELDS.OBSERVATIONS],
    row[NOVEDADES_ROW_FIELDS.DETERMINING_CAUSE],
    row[NOVEDADES_ROW_FIELDS.DEATHS],
    row[NOVEDADES_ROW_FIELDS.INJURED],
  ]
    .map((value) => normalizeText(value).toLowerCase())
    .filter(Boolean)
    .join(" ");
}

function buildIdentifierSearchValueFromRow(row) {
  return normalizeIdentifierToken(row[NOVEDADES_ROW_FIELDS.CARD]);
}

function buildRowTimestamp(row) {
  const dateToken = normalizeText(row[NOVEDADES_ROW_FIELDS.DATE]);
  const timeToken = normalizeText(row[NOVEDADES_ROW_FIELDS.TIME]);
  const timestamp = Date.parse(`${dateToken}T${timeToken}`);

  if (!Number.isNaN(timestamp)) {
    return timestamp;
  }

  const fallback = Date.parse(`${dateToken}T00:00:00`);
  return Number.isNaN(fallback) ? 0 : fallback;
}

function sortPresentationRows(rows) {
  return [...rows].sort((left, right) => {
    const timestampDifference =
      buildRowTimestamp(right.row) - buildRowTimestamp(left.row);

    if (timestampDifference !== 0) {
      return timestampDifference;
    }

    return String(right.cardId).localeCompare(String(left.cardId));
  });
}

function warnPresentationRowConsistency(message, details) {
  if (!IS_DEV) {
    return;
  }

  console.warn(`[NovedadesRow] ${message}`, details);
}

function validatePresentationItem(item, stage) {
  if (!IS_DEV) {
    return;
  }

  if (!item || typeof item !== "object") {
    warnPresentationRowConsistency(`${stage}: item invalido`, { item });
    return;
  }

  if (!item.cardId) {
    warnPresentationRowConsistency(`${stage}: cardId ausente`, { item });
  }

  if (!item.row || typeof item.row !== "object") {
    warnPresentationRowConsistency(`${stage}: row ausente o invalido`, {
      cardId: item.cardId,
      row: item.row,
    });
    return;
  }

  NOVEDADES_CONSUMED_FIELDS.forEach((field) => {
    if (item.row[field] === null || item.row[field] === undefined) {
      warnPresentationRowConsistency(`${stage}: campo no normalizado`, {
        cardId: item.cardId,
        field,
        value: item.row[field],
      });
    }
  });

  const timestamp = buildRowTimestamp(item.row);
  if (!Number.isFinite(timestamp) || timestamp < 0) {
    warnPresentationRowConsistency(`${stage}: FECHA/HORA no utilizable`, {
      cardId: item.cardId,
      date: item.row[NOVEDADES_ROW_FIELDS.DATE],
      time: item.row[NOVEDADES_ROW_FIELDS.TIME],
      timestamp,
    });
  }
}

function validatePresentationRows(rows, stage) {
  if (!IS_DEV) {
    return;
  }

  rows.forEach((item) => validatePresentationItem(item, stage));
}

function validatePresentationId(rows) {
  if (!IS_DEV) {
    return;
  }

  rows.forEach((item) => {
    const presentationId = item?.row?.[NOVEDADES_ROW_FIELDS.PRESENTATION_ID];

    if (!presentationId) {
      warnPresentationRowConsistency("post-id: PRESENTATION_ID ausente", {
        cardId: item?.cardId,
        row: item?.row,
      });
    }
  });
}

export function buildPresentationRows(cards, filters) {
  const normalizedSearch = normalizeText(filters.search).toLowerCase();
  const normalizedIdentifierSearch = normalizeIdentifierToken(filters.search);

  const rows = cards.map((card) => {
    const mappedRow = mapTarjetaToNovedadesRow(card);

    return {
      cardId: card.id,
      row: normalizePresentationRow(mappedRow),
    };
  });

  validatePresentationRows(rows, "pre-filter");

  const filteredRows = rows.filter(({ row }) => {
    const rowDate = normalizeText(row[NOVEDADES_ROW_FIELDS.DATE]);
    const matchesSearch =
      !normalizedSearch ||
      buildSearchValueFromRow(row).includes(normalizedSearch) ||
      (normalizedIdentifierSearch &&
        buildIdentifierSearchValueFromRow(row).includes(normalizedIdentifierSearch));
    const matchesFrom = !filters.dateFrom || rowDate >= filters.dateFrom;
    const matchesTo = !filters.dateTo || rowDate <= filters.dateTo;

    return matchesSearch && matchesFrom && matchesTo;
  });

  const sortedRows = sortPresentationRows(filteredRows);
  validatePresentationRows(sortedRows, "post-sort");

  const rowsWithPresentationId = sortedRows.map((item, index) => ({
    ...item,
    row: {
      ...item.row,
      [NOVEDADES_ROW_FIELDS.PRESENTATION_ID]: String(index + 1),
    },
  }));

  validatePresentationId(rowsWithPresentationId);

  return rowsWithPresentationId;
}
