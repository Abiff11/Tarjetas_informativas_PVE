export function OfficialPlaceholderPage() {
  return (
    <section className="card empty-state">
      <div className="section-header">
        <div>
          <h2>Espacio reservado para operacion</h2>
          <p>
            Esta ruta existe solo para validar navegacion y acceso por rol en el
            Bloque 5.
          </p>
        </div>

        <span className="role-badge">Solo OFICIAL</span>
      </div>

      <p className="empty-state__copy">
        La captura de tarjetas y formularios queda fuera de este bloque y se
        implementara despues.
      </p>
    </section>
  );
}
