export function OfficialPlaceholderPage() {
  return (
    <section className="card empty-state">
      <div className="section-header">
        <div>
          <h2>Modulo en preparacion</h2>
          <p>
            Esta ruta existe para validar navegacion y acceso por rol en el
            Bloque D.
          </p>
        </div>

        <span className="role-badge">Sup_Peritos / Supervision</span>
      </div>

      <p className="empty-state__copy">
        La logica funcional interna del modulo se implementara en bloques
        posteriores.
      </p>
    </section>
  );
}
