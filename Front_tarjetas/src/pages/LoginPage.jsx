import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { ApiError } from '../lib/apiClient';

function getReadableLoginError(error) {
  if (error instanceof ApiError && error.status === 401) {
    return 'Usuario o contrasena invalidos. Verifica tus datos e intenta de nuevo.';
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'No se pudo iniciar sesion. Intenta nuevamente.';
}

export function LoginPage() {
  const [credentials, setCredentials] = useState({
    password: '',
    username: '',
  });
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const redirectTo = location.state?.from?.pathname ?? '/dashboard';

  function handleInputChange(event) {
    const { name, value } = event.target;

    setCredentials((currentCredentials) => ({
      ...currentCredentials,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      await login(credentials);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setErrorMessage(getReadableLoginError(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="public-layout">
      <section className="login-shell" aria-labelledby="login-title">
        <aside className="login-shell__brand" aria-label="Contexto institucional">
          <div className="login-shell__brand-content">
            <img className="login-shell__logo" src="/logo_PVE.png" alt="Logo PVE" />
            <p className="login-shell__subtitle">Policia Vial Estatal</p>
            <h1 className="login-shell__title">
              Sistema Institucional de Tarjetas Informativas
            </h1>
            <p className="login-shell__context login-shell__context--body">
              Acceso para el registro, seguimiento y consulta de tarjetas informativas
              por personal autorizado.
            </p>
          </div>
        </aside>

        <div className="login-shell__card-wrap">
          <div className="login-card">
            <p className="login-card__eyebrow">Acceso seguro</p>
            <h1 className="login-card__title" id="login-title">
              Iniciar sesion
            </h1>
            <p className="login-card__subtitle">
              Ingresa tus credenciales institucionales para continuar.
            </p>

            <form className="login-card__form" onSubmit={handleSubmit}>
              <label className="login-card__field" htmlFor="username">
                <span className="login-card__label">Usuario</span>
                <input
                  autoComplete="username"
                  className="login-card__input"
                  id="username"
                  name="username"
                  onChange={handleInputChange}
                  placeholder="oficial.turno1"
                  required
                  type="text"
                  value={credentials.username}
                />
              </label>

              <label className="login-card__field" htmlFor="password">
                <span className="login-card__label">Contrasena</span>
                <input
                  autoComplete="current-password"
                  className="login-card__input"
                  id="password"
                  name="password"
                  onChange={handleInputChange}
                  placeholder="Tu contrasena"
                  required
                  type="password"
                  value={credentials.password}
                />
              </label>

              {errorMessage ? (
                <p className="login-card__error" role="alert">
                  {errorMessage}
                </p>
              ) : null}

              <button
                className="btn btn--primary login-card__submit"
                disabled={isSubmitting}
                type="submit"
              >
                {isSubmitting ? 'Ingresando...' : 'Iniciar sesion'}
              </button>
            </form>

            <p className="login-card__footer">Uso exclusivo de personal autorizado.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
