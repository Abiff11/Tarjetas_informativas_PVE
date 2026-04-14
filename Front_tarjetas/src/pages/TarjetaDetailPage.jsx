import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import {
  resolveTarjetasReturnFallbackPath,
  resolveTarjetasViewMetaByPathname,
} from '../auth/auth.constants';
import { fetchTarjetaById } from '../tarjetas/tarjetas.api';
import {
  buildVehicleCausalidadLabel,
  EMPTY_VALUE,
  formatDateLabel,
  formatTimeLabel,
  getDisplayValue,
  normalizeTarjeta,
} from '../tarjetas/tarjetas.formatters';

function DetailSection({ children, description, title }) {
  return (
    <section className="card tarjeta-detail-section">
      <div className="section-header">
        <div>
          <h3>{title}</h3>
          {description ? <p>{description}</p> : null}
        </div>
      </div>

      {children}
    </section>
  );
}

function DetailList({ items }) {
  return (
    <ul className="tarjeta-detail-list">
      {items.map((item) => (
        <li className="tarjeta-detail-list__item" key={item.label}>
          <span className="tarjeta-detail-list__label">{item.label}</span>
          <strong className="tarjeta-detail-list__value">{item.value}</strong>
        </li>
      ))}
    </ul>
  );
}

function buildGeneralItems(card) {
  const coordenadas =
    typeof card.latitud === 'number' && typeof card.longitud === 'number'
      ? `${card.latitud.toFixed(6)}, ${card.longitud.toFixed(6)}`
      : EMPTY_VALUE;

  return [
    { label: 'ID', value: getDisplayValue(card.id) },
    { label: 'Tarjeta informativa', value: getDisplayValue(card.nomenclatura) },
    { label: 'Fecha', value: formatDateLabel(card.fecha) },
    { label: 'Hora de inicio', value: formatTimeLabel(card.horaInicio) },
    {
      label: 'Hora de término',
      value: card.horaTermino ? formatTimeLabel(card.horaTermino) : EMPTY_VALUE,
    },
    { label: 'Sector', value: getDisplayValue(card.sector) },
    { label: 'Lugar', value: getDisplayValue(card.lugar) },
    {
      label: 'Dirección geocodificada',
      value: getDisplayValue(card.direccionCompleta),
    },
    { label: 'Coordenadas', value: coordenadas },
    { label: 'Calle', value: getDisplayValue(card.calle) },
    { label: 'Número exterior', value: getDisplayValue(card.numeroExterior) },
    { label: 'Colonia', value: getDisplayValue(card.colonia) },
    { label: 'Municipio', value: getDisplayValue(card.municipio) },
    { label: 'Estado', value: getDisplayValue(card.estado) },
    { label: 'Código postal', value: getDisplayValue(card.codigoPostal) },
    {
      label: 'Magnitud del accidente',
      value: getDisplayValue(card.magnitudAccidente),
    },
    { label: 'Tipo de accidente', value: getDisplayValue(card.tipoAccidente) },
    {
      label: 'Causa determinante',
      value: buildVehicleCausalidadLabel(card),
    },
    {
      label: 'Vehículos involucrados',
      value: String(card.vehiculos?.length ?? 0),
    },
    {
      label: 'Personas involucradas',
      value: getDisplayValue(card.personasInvolucradas),
    },
    { label: 'Muertos', value: getDisplayValue(card.muertos) },
    { label: 'Heridos', value: getDisplayValue(card.heridos) },
    { label: 'Ilesos', value: getDisplayValue(card.ilesos) },
    { label: 'Turno', value: getDisplayValue(card.turno) },
    { label: 'Unidad', value: getDisplayValue(card.unidad) },
  ];
}

function buildRespondienteItems(card) {
  return [
    {
      label: 'Primer respondiente',
      value: getDisplayValue(card.primerRespondiente),
    },
    {
      label: 'Grado del primer respondiente',
      value: getDisplayValue(card.primerRespondienteGrado),
    },
    {
      label: 'Acompañantes',
      value: getDisplayValue(card.primerRespondienteAcompanantesCantidad),
    },
    {
      label: 'Unidad del primer respondiente',
      value: getDisplayValue(card.primerRespondienteUnidad),
    },
    {
      label: 'Firmante / perito',
      value: getDisplayValue(card.elaboraNombre),
    },
    {
      label: 'Grado de quien elabora',
      value: getDisplayValue(card.elaboraGrado),
    },
    {
      label: 'Adscripción',
      value: getDisplayValue(card.elaboraAdscripcion),
    },
  ];
}

function buildSeguimientoItems(card) {
  return [
    { label: 'Tipo de acuerdo', value: getDisplayValue(card.tipoAcuerdo) },
    {
      label: 'Motivo puesta a disposición del M.P.',
      value: getDisplayValue(card.motivoPuestaMp),
    },
  ];
}

function buildVehicleItems(vehicle) {
  return [
    {
      label: 'Número de vehículo',
      value: getDisplayValue(vehicle.numeroVehiculo),
    },
    { label: 'Clase', value: getDisplayValue(vehicle.claseVehiculo) },
    { label: 'Marca', value: getDisplayValue(vehicle.marca) },
    { label: 'Submarca / tipo', value: getDisplayValue(vehicle.tipo) },
    { label: 'Color', value: getDisplayValue(vehicle.color) },
    { label: 'Placas', value: getDisplayValue(vehicle.placas) },
    {
      label: 'Entidad de placas',
      value: getDisplayValue(vehicle.estadoPlacas),
    },
    { label: 'Modelo', value: getDisplayValue(vehicle.modelo) },
    {       label: 'Número de serie', value: getDisplayValue(vehicle.numeroSerie) },
    {
      label: 'Nombre del conductor',
      value: getDisplayValue(vehicle.conductorNombre),
    },
    {
      label: 'Sexo del conductor',
      value: getDisplayValue(vehicle.conductorSexo),
    },
    {
      label: 'Edad del conductor',
      value: getDisplayValue(vehicle.conductorEdad),
    },
    {
      label: 'Estado clínico',
      value: getDisplayValue(vehicle.estadoClinico),
    },
    { label: 'Servicio', value: getDisplayValue(vehicle.servicio) },
    {
      label: 'Sitio / razón social',
      value: getDisplayValue(vehicle.sitioRazonSocial),
    },
    {
      label: 'Nombre del propietario',
      value: getDisplayValue(vehicle.propietarioNombre),
    },
    {
      label: 'Edad del propietario',
      value: getDisplayValue(vehicle.propietarioEdad),
    },
    { label: 'Domicilio', value: getDisplayValue(vehicle.domicilio) },
    { label: 'Causalidad', value: getDisplayValue(vehicle.causalidad) },
    { label: 'Aseguradora', value: getDisplayValue(vehicle.aseguradora) },
    { label: 'Daños', value: getDisplayValue(vehicle.danos) },
    {
      label: 'Estimado de daños',
      value: getDisplayValue(vehicle.estimadoDanos),
    },
  ];
}

export function TarjetaDetailPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { tarjetaId } = useParams();
  const listingFromState = location.state?.from;
  const isValidListingFromState =
    typeof listingFromState === 'string' &&
    Boolean(resolveTarjetasViewMetaByPathname(listingFromState));
  const returnPath = isValidListingFromState
    ? listingFromState
    : resolveTarjetasReturnFallbackPath(user?.rol);
  const returnButtonLabel = returnPath === '/mis-tarjetas'
    ? 'Volver a mis tarjetas'
    : returnPath === '/tarjetas-informativas'
      ? 'Volver a tarjetas informativas'
      : 'Volver';
  const [card, setCard] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadTarjetaDetail() {
      setIsLoading(true);
      setErrorMessage('');

      try {
        const tarjeta = await fetchTarjetaById(tarjetaId);

        if (!isMounted) {
          return;
        }

        setCard(normalizeTarjeta(tarjeta));
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'No se pudo cargar el detalle de la tarjeta.',
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    if (tarjetaId) {
      loadTarjetaDetail();
      return () => {
        isMounted = false;
      };
    }

    setErrorMessage('No se recibio un identificador de tarjeta valido.');
    setIsLoading(false);

    return () => {
      isMounted = false;
    };
  }, [tarjetaId]);

  const generalItems = useMemo(
    () => (card ? buildGeneralItems(card) : []),
    [card],
  );
  const respondienteItems = useMemo(
    () => (card ? buildRespondienteItems(card) : []),
    [card],
  );
  const seguimientoItems = useMemo(
    () => (card ? buildSeguimientoItems(card) : []),
    [card],
  );

  return (
    <div className="novedades-page tarjeta-detail-page">
      <section className="novedades-shell tarjeta-detail-shell">
        <div className="novedades-shell__top">
          <div className="novedades-intro">
            <p className="hero-card__eyebrow">Consulta operativa</p>
            <h2 className="novedades-page__title">
              {card ? getDisplayValue(card.nomenclatura) : 'Detalle de tarjeta'}
            </h2>
            <p className="novedades-page__subtitle">
              Vista completa de la tarjeta informativa dentro del flujo actual.
            </p>
          </div>

          <div className="novedades-shell__meta">
            <button
              className="btn btn--secondary"
              onClick={() => navigate(returnPath)}
              type="button"
            >
              {returnButtonLabel}
            </button>
          </div>
        </div>

        {card ? (
          <div className="novedades-report-bar">
            <strong>
              {formatDateLabel(card.fecha)} | {formatTimeLabel(card.horaInicio)}
            </strong>
            <span>{getDisplayValue(card.lugar)}</span>
          </div>
        ) : null}
      </section>

      {errorMessage ? (
        <p className="page-feedback page-feedback--error">{errorMessage}</p>
      ) : null}
      {isLoading ? (
        <p className="page-feedback loading">
          Cargando detalle de la tarjeta...
        </p>
      ) : null}

      {card && !isLoading ? (
        <div className="tarjeta-detail-grid">
          <DetailSection
            description="Datos generales y operativos de la tarjeta informativa."
            title="Resumen general"
          >
            <DetailList items={generalItems} />
          </DetailSection>

          <DetailSection
             description="Datos del primer respondiente y de quien elaboró la tarjeta."
            title="Personal responsable"
          >
            <DetailList items={respondienteItems} />
          </DetailSection>

          <DetailSection
            description="Narrativa general y datos complementarios del cierre."
            title="Narrativa y seguimiento"
          >
            <div className="tarjeta-detail-stack">
              <DetailList items={seguimientoItems} />

              <article className="surface-card tarjeta-detail-text-card">
                <h4>Resultados</h4>
                <p>{getDisplayValue(card.resultados)}</p>
              </article>

              <article className="surface-card tarjeta-detail-text-card">
                <h4>Observaciones</h4>
                <p>{getDisplayValue(card.observaciones)}</p>
              </article>

              <article className="surface-card tarjeta-detail-text-card">
                <h4>Referencias del lugar</h4>
                <p>{getDisplayValue(card.referencias)}</p>
              </article>

              <article className="surface-card tarjeta-detail-text-card">
                <h4>Causalidad consolidada</h4>
                <p>{buildVehicleCausalidadLabel(card)}</p>
              </article>
            </div>
          </DetailSection>

          <DetailSection
            description="Se listan todos los vehículos vinculados a la tarjeta."
            title="Vehiculos vinculados"
          >
            <div className="tarjeta-detail-vehicles">
              {card.vehiculos?.length ? (
                card.vehiculos.map((vehicle) => (
                  <article
                    className="surface-card tarjeta-detail-vehicle-card"
                    key={`${card.id}-${vehicle.numeroVehiculo}`}
                  >
                    <div className="vehicle-card__header tarjeta-detail-vehicle-card__header">
                      <strong>
                        Vehiculo {getDisplayValue(vehicle.numeroVehiculo)}
                      </strong>
                      <span>{getDisplayValue(vehicle.placas)}</span>
                    </div>

                    <DetailList items={buildVehicleItems(vehicle)} />
                  </article>
                ))
              ) : (
                    <p className="empty-state__copy">
                      La tarjeta no tiene vehículos vinculados.
                    </p>
              )}
            </div>
          </DetailSection>
        </div>
      ) : null}
    </div>
  );
}
