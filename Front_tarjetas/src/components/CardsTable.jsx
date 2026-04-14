import { Link } from 'react-router-dom';

const closureClassNames = {
  abierta: 'badge badge--warning',
  'con cierre': 'badge badge--success',
};

function getClosureLabel(card) {
  return card.horaTermino ? 'con cierre' : 'abierta';
}

export function CardsTable({
  cards,
  fechaFilter,
  isOfficial,
  onDateFilterChange,
  onSearchChange,
  onSectorChange,
  onSelectCard,
  searchTerm,
  sectorFilter,
  sectorOptions,
  selectedCardId,
}) {
  return (
    <section className="card">
      <div className="section-header">
        <div>
          <h2>Tarjetas recientes</h2>
          <p>Consulta directa de los registros almacenados en la base de datos.</p>
        </div>

        {isOfficial ? (
          <Link className="btn btn--primary" to="/captura">
            Nueva tarjeta
          </Link>
        ) : null}
      </div>

      <div className="filters">
        <input
          className="search-input"
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Buscar por sector, nomenclatura o folio"
          type="search"
          value={searchTerm}
        />

        <select
          className="filter-select"
          onChange={(event) => onSectorChange(event.target.value)}
          value={sectorFilter}
        >
          <option value="all">Todos los sectores</option>
          {sectorOptions.map((sectorOption) => (
            <option key={sectorOption} value={sectorOption}>
              {sectorOption}
            </option>
          ))}
        </select>

        <input
          className="filter-date"
          onChange={(event) => onDateFilterChange(event.target.value)}
          type="date"
          value={fechaFilter}
        />
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Folio</th>
              <th>Sector</th>
              <th>Horario</th>
              <th>Nomenclatura</th>
              <th>Cierre</th>
              <th>Vehiculos</th>
            </tr>
          </thead>

          <tbody>
            {cards.length > 0 ? (
              cards.map((card) => {
                const closureLabel = getClosureLabel(card);

                return (
                  <tr
                    className={card.id === selectedCardId ? 'table-row--selected' : ''}
                    key={card.id}
                    onClick={() => onSelectCard(card.id)}
                  >
                    <td>{card.id}</td>
                    <td>{card.sector}</td>
                    <td>
                      {card.horaInicio} - {card.horaTermino ?? 'Abierta'}
                    </td>
                    <td>{card.nomenclatura}</td>
                    <td>
                      <span className={closureClassNames[closureLabel]}>{closureLabel}</span>
                    </td>
                    <td>{card.vehiculos.length}</td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td className="table-empty" colSpan="6">
                  No hay tarjetas que coincidan con los filtros actuales.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

