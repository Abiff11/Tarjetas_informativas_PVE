import { useAuth } from "../auth/AuthContext";

export function NoAccessPage() {
  const { user } = useAuth();

  return (
    <section className="card empty-state">
      <div className="section-header">
        <div>
          <p className="hero-card__eyebrow">Acceso restringido</p>
          <h2>Sin vista asignada para este rol</h2>
          <p>
            El usuario actual tiene el rol{" "}
            <strong>{user?.rol?.toUpperCase() ?? "SIN ROL"}</strong> y no cuenta
            con una pantalla habilitada en este flujo.
          </p>
        </div>
      </div>
    </section>
  );
}
