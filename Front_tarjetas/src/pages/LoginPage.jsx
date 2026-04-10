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
      <section className="login">
        <div className="login__panel">
          <p className="login__eyebrow">Tarjetas Informativas - PVE</p>
          <h1 className="login__title">Acceso al panel operativo</h1>
          <p className="login__description">
            Inicia sesion con tu usuario institucional para consultar o capturar
            informacion segun tu rol.
          </p>

          <form className="login__form" onSubmit={handleSubmit}>
            <label className="login__field" htmlFor="username">
              <span className="login__label">Usuario</span>
              <input
                autoComplete="username"
                className="login__input"
                id="username"
                name="username"
                onChange={handleInputChange}
                placeholder="oficial.turno1"
                required
                type="text"
                value={credentials.username}
              />
            </label>

            <label className="login__field" htmlFor="password">
              <span className="login__label">Contrasena</span>
              <input
                autoComplete="current-password"
                className="login__input"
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
              <p className="login__error" role="alert">
                {errorMessage}
              </p>
            ) : null}

            <button
              className="btn btn--primary login__submit"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? 'Ingresando...' : 'Iniciar sesion'}
            </button>
          </form>

          <p className="login__hint">
            El frontend usa `POST /auth/login` y valida la sesion con `GET /auth/me`.
          </p>
        </div>
      </section>
    </div>
  );
}
