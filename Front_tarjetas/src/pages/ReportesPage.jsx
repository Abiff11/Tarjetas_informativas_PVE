import { useEffect, useMemo, useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import { fetchTarjetas } from '../tarjetas/tarjetas.api';
import { normalizeTarjeta } from '../tarjetas/tarjetas.formatters';
import { mapTarjetaToNovedadesRow } from '../utils/mapperNovedades';

const PAGE_SIZE = 100;

const REPORT_COLUMNS = [
  'ID',
  'TARJETA INFORMATIVA',
  'FECHA',
  'HORA',
  'LUGAR',
  'MAGNITUD DEL ACCIDENTE',
  'TIPO DE ACCIDENTE',
  'CAUSA DETERMINANTE',
  'VEHICULOS INVOLUCRADOS',
  'NOMBRE 1',
  'SEXO 1',
  'EDAD 1',
  'ESTADO FISICO 1',
  'VEHICULO 1',
  'SERVICIO 1',
  'SITIO/RAZON 1',
  'MARCA 1',
  'SUBMARCA 1',
  'MODELO 1',
  'COLOR 1',
  'PLACAS 1',
  'ENTIDAD 1',
  'NOMBRE 2',
  'SEXO 2',
  'EDAD 2',
  'ESTADO FISICO 2',
  'VEHICULO 2',
  'SERVICIO 2',
  'SITIO/RAZON 2',
  'MARCA 2',
  'SUBMARCA 2',
  'MODELO 2',
  'COLOR 2',
  'PLACAS 2',
  'ENTIDAD 2',
  'NOMBRE 3',
  'SEXO 3',
  'EDAD 3',
  'ESTADO FISICO 3',
  'VEHICULO 3',
  'SERVICIO 3',
  'SITIO/RAZON 3',
  'MARCA 3',
  'SUBMARCA 3',
  'MODELO 3',
  'COLOR 3',
  'PLACAS 3',
  'ENTIDAD 3',
  'PERSONAS INVOLUCRADAS',
  'MUERTOS',
  'HERIDOS',
  'ILESOS',
  'VALOR DE DANOS MATERIALES',
  'TIPO DE ACUERDO',
  'MOTIVO POR LO QUE SE PONE A DISP. DEL M.P.',
  'OBSERVACIONES',
  'TURNO',
  'UNIDAD',
];

const GENERAL_COLUMNS = [
  'ID',
  'TARJETA INFORMATIVA',
  'FECHA',
  'HORA',
  'LUGAR',
  'MAGNITUD DEL ACCIDENTE',
  'TIPO DE ACCIDENTE',
  'CAUSA DETERMINANTE',
  'VEHICULOS INVOLUCRADOS',
];

const VEHICLE_BLOCKS = [
  {
    title: 'CONDUCTOR Y DATOS DEL VEHICULO 1',
    columns: [
      'NOMBRE 1',
      'SEXO 1',
      'EDAD 1',
      'ESTADO FISICO 1',
      'VEHICULO 1',
      'SERVICIO 1',
      'SITIO/RAZON 1',
      'MARCA 1',
      'SUBMARCA 1',
      'MODELO 1',
      'COLOR 1',
      'PLACAS 1',
      'ENTIDAD 1',
    ],
  },
  {
    title: 'CONDUCTOR Y DATOS DEL VEHICULO 2',
    columns: [
      'NOMBRE 2',
      'SEXO 2',
      'EDAD 2',
      'ESTADO FISICO 2',
      'VEHICULO 2',
      'SERVICIO 2',
      'SITIO/RAZON 2',
      'MARCA 2',
      'SUBMARCA 2',
      'MODELO 2',
      'COLOR 2',
      'PLACAS 2',
      'ENTIDAD 2',
    ],
  },
  {
    title: 'CONDUCTOR Y DATOS DEL VEHICULO 3',
    columns: [
      'NOMBRE 3',
      'SEXO 3',
      'EDAD 3',
      'ESTADO FISICO 3',
      'VEHICULO 3',
      'SERVICIO 3',
      'SITIO/RAZON 3',
      'MARCA 3',
      'SUBMARCA 3',
      'MODELO 3',
      'COLOR 3',
      'PLACAS 3',
      'ENTIDAD 3',
    ],
  },
];

const CLOSING_COLUMNS = [
  'PERSONAS INVOLUCRADAS',
  'MUERTOS',
  'HERIDOS',
  'ILESOS',
  'VALOR DE DANOS MATERIALES',
  'TIPO DE ACUERDO',
  'MOTIVO POR LO QUE SE PONE A DISP. DEL M.P.',
  'OBSERVACIONES',
  'TURNO',
  'UNIDAD',
];

const FIXED_GENERAL_VISIBLE_COLUMNS = [
  'TARJETA INFORMATIVA',
  'FECHA',
  'HORA',
  'LUGAR',
  'MAGNITUD DEL ACCIDENTE',
  'TIPO DE ACCIDENTE',
  'CAUSA DETERMINANTE',
  'VEHICULOS INVOLUCRADOS',
];

const RESULTS_LIMIT_OPTIONS = [10, 50, 100];

const VISIBLE_VEHICLE_BLOCKS = VEHICLE_BLOCKS;

const MIN_COLUMN_WIDTHS = {
  'TARJETA INFORMATIVA': 200,
  FECHA: 120,
  HORA: 110,
  LUGAR: 240,
  'MAGNITUD DEL ACCIDENTE': 180,
  'TIPO DE ACCIDENTE': 180,
  'CAUSA DETERMINANTE': 220,
  'VEHICULOS INVOLUCRADOS': 160,
};

function resolveColumnWidth(column) {
  return MIN_COLUMN_WIDTHS[column] ?? 140;
}

function resolveReportTableMinWidth(columns) {
  const totalWidth = columns.reduce(
    (accumulator, column) => accumulator + resolveColumnWidth(column),
    0,
  );

  return `${Math.max(totalWidth, 1320)}px`;
}

function buildVisibleHeaderStructure() {
  return {
    visibleGeneralColumns: FIXED_GENERAL_VISIBLE_COLUMNS,
    visibleVehicleBlocks: VISIBLE_VEHICLE_BLOCKS,
    visibleClosingColumns: CLOSING_COLUMNS,
  };
}

function buildVisibleColumns() {
  return [
    ...FIXED_GENERAL_VISIBLE_COLUMNS,
    ...VISIBLE_VEHICLE_BLOCKS.flatMap((block) => block.columns),
    ...CLOSING_COLUMNS,
  ];
}

function getVehicleHeaderToneClass(title) {
  if (title.includes('VEHICULO 1')) {
    return 'reportes-table__vehicle-header--v1';
  }

  if (title.includes('VEHICULO 2')) {
    return 'reportes-table__vehicle-header--v2';
  }

  return 'reportes-table__vehicle-header--v3';
}

function getVehicleColumnToneClass(column) {
  if (column.endsWith(' 1')) {
    return 'reportes-table__vehicle-col--v1';
  }

  if (column.endsWith(' 2')) {
    return 'reportes-table__vehicle-col--v2';
  }

  if (column.endsWith(' 3')) {
    return 'reportes-table__vehicle-col--v3';
  }

  return '';
}

function normalizeTextValue(value) {
  if (value === null || value === undefined) {
    return '';
  }

  return String(value).trim();
}

function normalizeCellValue(value) {
  const normalized = normalizeTextValue(value);
  return normalized || '—';
}

function toCsvCell(value) {
  const normalized = normalizeTextValue(value);
  return `"${normalized.replace(/"/g, '""')}"`;
}

function buildCsvContent(rows) {
  const headerRow = REPORT_COLUMNS.map((column) => toCsvCell(column)).join(',');
  const dataRows = rows.map((row) =>
    REPORT_COLUMNS.map((column) => toCsvCell(row[column])).join(','),
  );

  return [headerRow, ...dataRows].join('\n');
}

function triggerCsvDownload(rows) {
  const csvContent = buildCsvContent(rows);
  const blob = new Blob([csvContent], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const dateToken = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');

  link.href = url;
  link.setAttribute('download', `reporte-novedades-${dateToken}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function buildXlsxHeaderRows() {
  const topHeader = [
    ...GENERAL_COLUMNS,
    ...VEHICLE_BLOCKS.flatMap((block) => [block.title, ...Array(block.columns.length - 1).fill('')]),
    ...CLOSING_COLUMNS,
  ];

  const subHeader = [
    ...GENERAL_COLUMNS,
    ...VEHICLE_BLOCKS.flatMap((block) => block.columns),
    ...CLOSING_COLUMNS,
  ];

  return [topHeader, subHeader];
}

function buildXlsxDataRows(rows) {
  return rows.map((row) => REPORT_COLUMNS.map((column) => normalizeTextValue(row[column])));
}

function buildXlsxMergeRanges() {
  const merges = [];
  let cursor = GENERAL_COLUMNS.length;

  VEHICLE_BLOCKS.forEach((block) => {
    const startColumn = cursor;
    const endColumn = cursor + block.columns.length - 1;

    merges.push({
      s: { r: 0, c: startColumn },
      e: { r: 0, c: endColumn },
    });

    cursor = endColumn + 1;
  });

  return merges;
}

function triggerXlsxDownload(rows) {
  const [topHeader, subHeader] = buildXlsxHeaderRows();
  const dataRows = buildXlsxDataRows(rows);
  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.aoa_to_sheet([topHeader, subHeader, ...dataRows]);

  worksheet['!merges'] = buildXlsxMergeRanges();
  worksheet['!cols'] = REPORT_COLUMNS.map((column) => ({
    wch: Math.max(column.length, 14),
  }));

  XLSX.utils.book_append_sheet(workbook, worksheet, 'Novedades');

  const dateToken = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(workbook, `reporte-novedades-${dateToken}.xlsx`);
}

function mapTarjetasToReportRows(cards) {
  return cards.map((card) => {
    const mappedRow = mapTarjetaToNovedadesRow(card) ?? {};

    return REPORT_COLUMNS.reduce((reportRow, column) => {
      reportRow[column] = mappedRow[column] ?? '';
      return reportRow;
    }, {});
  });
}

function renderCell(row, column) {
  return normalizeCellValue(row[column]);
}

function normalizeFilterString(value) {
  if (typeof value !== 'string') {
    return '';
  }

  return value.trim().toLowerCase();
}

function applyReportFilters(cards, filters) {
  const normalizedSector = normalizeFilterString(filters.sector);
  const normalizedTipoAccidente = normalizeFilterString(filters.tipoAccidente);

  return cards.filter((card) => {
    const cardDate = normalizeTextValue(card.fecha);
    const cardSector = normalizeFilterString(card.sector);
    const cardTipoAccidente = normalizeFilterString(card.tipoAccidente);

    const matchesFechaDesde = !filters.fechaDesde || (cardDate && cardDate >= filters.fechaDesde);
    const matchesFechaHasta = !filters.fechaHasta || (cardDate && cardDate <= filters.fechaHasta);
    const matchesSector = !normalizedSector || cardSector === normalizedSector;
    const matchesTipoAccidente =
      !normalizedTipoAccidente || cardTipoAccidente === normalizedTipoAccidente;

    return (
      matchesFechaDesde &&
      matchesFechaHasta &&
      matchesSector &&
      matchesTipoAccidente
    );
  });
}

export function ReportesPage() {
  const [cards, setCards] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [filters, setFilters] = useState({
    fechaDesde: '',
    fechaHasta: '',
    sector: '',
    tipoAccidente: '',
  });
  const [visibleResultsLimit, setVisibleResultsLimit] = useState(10);
  const topScrollRef = useRef(null);
  const bottomScrollRef = useRef(null);
  const isSyncingScrollRef = useRef(false);

  useEffect(() => {
    let isMounted = true;

    async function loadAllTarjetas() {
      setIsLoading(true);
      setErrorMessage('');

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
            : 'No se pudieron cargar los datos del reporte.',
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

  const filteredCards = useMemo(
    () => applyReportFilters(cards, filters),
    [cards, filters],
  );
  const reportRows = useMemo(
    () => mapTarjetasToReportRows(filteredCards),
    [filteredCards],
  );
  const sectorOptions = useMemo(
    () =>
      [...new Set(cards.map((card) => normalizeTextValue(card.sector)).filter(Boolean))].sort(
        (leftValue, rightValue) => leftValue.localeCompare(rightValue),
      ),
    [cards],
  );
  const tipoAccidenteOptions = useMemo(
    () =>
      [
        ...new Set(
          cards
            .map((card) => normalizeTextValue(card.tipoAccidente))
            .filter(Boolean),
        ),
      ].sort((leftValue, rightValue) => leftValue.localeCompare(rightValue)),
    [cards],
  );
  const visibleHeaderStructure = useMemo(() => buildVisibleHeaderStructure(), []);
  const orderedVisibleColumns = useMemo(() => buildVisibleColumns(), []);
  const visibleReportRows = useMemo(
    () => reportRows.slice(0, visibleResultsLimit),
    [reportRows, visibleResultsLimit],
  );
  const reportTableMinWidth = useMemo(
    () => resolveReportTableMinWidth(orderedVisibleColumns),
    [orderedVisibleColumns],
  );

  function handleFilterChange(event) {
    const { name, value } = event.target;

    setFilters((previousFilters) => ({
      ...previousFilters,
      [name]: value,
    }));
  }

  function clearFilters() {
    setFilters({
      fechaDesde: '',
      fechaHasta: '',
      sector: '',
      tipoAccidente: '',
    });
  }

  function handleTopHorizontalScroll(event) {
    if (!bottomScrollRef.current) {
      return;
    }

    if (isSyncingScrollRef.current) {
      isSyncingScrollRef.current = false;
      return;
    }

    isSyncingScrollRef.current = true;
    bottomScrollRef.current.scrollLeft = event.currentTarget.scrollLeft;
  }

  function handleBottomHorizontalScroll(event) {
    if (!topScrollRef.current) {
      return;
    }

    if (isSyncingScrollRef.current) {
      isSyncingScrollRef.current = false;
      return;
    }

    isSyncingScrollRef.current = true;
    topScrollRef.current.scrollLeft = event.currentTarget.scrollLeft;
  }

  function handleVisibleResultsLimitChange(event) {
    const nextLimit = Number(event.target.value);

    if (RESULTS_LIMIT_OPTIONS.includes(nextLimit)) {
      setVisibleResultsLimit(nextLimit);
    }
  }

  return (
    <div className="novedades-page">
      <section className="novedades-shell">
        <div className="novedades-shell__top">
          <div className="novedades-intro">
            <p className="hero-card__eyebrow">Analítica operativa</p>
            <h2 className="novedades-page__title">Reportes de novedades</h2>
            <p className="novedades-page__subtitle">
              Vista y descarga del reporte alineado al formato de novedades del mes.
            </p>
          </div>

          <div className="novedades-shell__meta">
            <button
              className="btn btn--primary"
              onClick={() => triggerCsvDownload(reportRows)}
              type="button"
              disabled={isLoading || reportRows.length === 0}
            >
              Descargar reporte CSV
            </button>
            <button
              className="btn btn--secondary"
              onClick={() => triggerXlsxDownload(reportRows)}
              type="button"
              disabled={isLoading || reportRows.length === 0}
            >
              Descargar XLSX
            </button>
          </div>
        </div>

        <div className="novedades-report-bar">
          <strong>{reportRows.length} registros en reporte</strong>
          <span>
            Formato base: datos generales, bloques de vehículos 1-3 y cierre.
          </span>
        </div>

        <div className="card novedades-filters-shell">
          <div className="filters novedades-filters">
            <label className="filter-field" htmlFor="reportes-fecha-desde">
              <span>Fecha desde</span>
              <input
                className="filter-date"
                id="reportes-fecha-desde"
                name="fechaDesde"
                type="date"
                value={filters.fechaDesde}
                onChange={handleFilterChange}
                max={filters.fechaHasta || undefined}
              />
            </label>

            <label className="filter-field" htmlFor="reportes-fecha-hasta">
              <span>Fecha hasta</span>
              <input
                className="filter-date"
                id="reportes-fecha-hasta"
                name="fechaHasta"
                type="date"
                value={filters.fechaHasta}
                onChange={handleFilterChange}
                min={filters.fechaDesde || undefined}
              />
            </label>

            <label className="filter-field" htmlFor="reportes-sector">
              <span>Sector</span>
              <select
                className="filter-select"
                id="reportes-sector"
                name="sector"
                value={filters.sector}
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

            <label className="filter-field" htmlFor="reportes-tipo-accidente">
              <span>Tipo de accidente</span>
              <select
                className="filter-select"
                id="reportes-tipo-accidente"
                name="tipoAccidente"
                value={filters.tipoAccidente}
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
        </div>

        <div className="card report-controls-card">
          <label className="report-controls-card__group report-controls-card__group--limit" htmlFor="reportes-visible-limit">
            <span className="report-controls-card__label">Mostrar filas</span>
            <select
              className="filter-select report-controls-card__select"
              id="reportes-visible-limit"
              value={visibleResultsLimit}
              onChange={handleVisibleResultsLimitChange}
            >
              {RESULTS_LIMIT_OPTIONS.map((limitValue) => (
                <option key={limitValue} value={limitValue}>
                  {limitValue}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {errorMessage ? (
        <p className="page-feedback page-feedback--error">{errorMessage}</p>
      ) : null}
      {isLoading ? (
        <p className="page-feedback loading">Cargando reporte...</p>
      ) : null}

      <section className="card novedades-board">
        <div
          className="reportes-top-scroll"
          ref={topScrollRef}
          onScroll={handleTopHorizontalScroll}
          aria-hidden="true"
        >
          <div style={{ width: reportTableMinWidth, height: '1px' }} />
        </div>

        <div
          className="table-wrapper reportes-table-wrapper"
          ref={bottomScrollRef}
          onScroll={handleBottomHorizontalScroll}
        >
          <table
            className="data-table reportes-table"
            style={{ minWidth: reportTableMinWidth }}
          >
            <thead>
              <tr>
                {visibleHeaderStructure.visibleGeneralColumns.map((column) => (
                  <th key={column} rowSpan={2}>
                    {column}
                  </th>
                ))}
                {visibleHeaderStructure.visibleVehicleBlocks.map((block) => (
                  <th
                    key={block.title}
                    colSpan={block.columns.length}
                    className={getVehicleHeaderToneClass(block.title)}
                  >
                    {block.title}
                  </th>
                ))}
                {visibleHeaderStructure.visibleClosingColumns.map((column) => (
                  <th key={column} rowSpan={2}>
                    {column}
                  </th>
                ))}
              </tr>
              <tr>
                {visibleHeaderStructure.visibleVehicleBlocks.flatMap((block) =>
                  block.columns.map((column) => (
                    <th
                      key={`${block.title}-${column}`}
                      className={getVehicleColumnToneClass(column)}
                    >
                      {column}
                    </th>
                  )),
                )}
              </tr>
            </thead>
            <tbody>
              {visibleReportRows.length > 0 ? (
                visibleReportRows.map((row, index) => (
                  <tr key={`${row.ID}-${row['TARJETA INFORMATIVA']}-${index}`}>
                    {orderedVisibleColumns.map((column) => (
                      <td key={`${row.ID}-${column}-${index}`}>
                        {renderCell(row, column)}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="table-empty empty-state" colSpan={orderedVisibleColumns.length || 1}>
                    No hay tarjetas para construir el reporte actual.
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
