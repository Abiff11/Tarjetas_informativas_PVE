import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { createTarjeta } from '../tarjetas/tarjetas.api';

const emptyVehiculo = () => ({
  numeroVehiculo: 1,
  claseVehiculo: '',
  marca: '',
  tipo: '',
  color: '',
  placas: '',
  estadoPlacas: '',
  modelo: '',
  numeroSerie: '',
  conductorNombre: '',
  conductorEdad: '',
  conductorEstadoClinico: '',
  danos: '',
  estimadoDanos: '',
  aseguradora: '',
  propietarioDomicilio: '',
  propietarioNombre: '',
  propietarioEdad: '',
});

const initialForm = {
  sector: '',
  fecha: '',
  horaInicio: '',
  horaTermino: '',
  nomenclatura: '',
  lugar: '',
  primerRespondienteMode: 'yo',
  primerRespondienteGrado: '',
  primerRespondienteNombre: '',
  primerRespondienteAcompanantesCantidad: '',
  primerRespondienteUnidad: '',
  causalidad: '',
  resultados: '',
  elaboraGrado: '',
  elaboraNombre: '',
  elaboraAdscripcion: '',
  vehiculos: [emptyVehiculo()],
};

export function NuevaTarjetaPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  const handleVehiculoChange = (index, field) => (e) => {
    const value = e.target.value;
    setForm((prev) => {
      const newVehiculos = [...prev.vehiculos];
      newVehiculos[index] = { ...newVehiculos[index], [field]: value };
      return { ...prev, vehiculos: newVehiculos };
    });
  };

  const handlePrimerRespondienteModeChange = (mode) => {
    setForm((prev) => ({
      ...prev,
      primerRespondienteMode: mode,
      primerRespondienteNombre: mode === 'yo' ? user?.nombreCompleto || '' : '',
      primerRespondienteGrado: mode === 'yo' ? '' : prev.primerRespondienteGrado,
    }));
  };

  const handleAddVehiculo = () => {
    const newNumero = form.vehiculos.length + 1;
    setForm((prev) => ({
      ...prev,
      vehiculos: [...prev.vehiculos, { ...emptyVehiculo(), numeroVehiculo: newNumero }],
    }));
  };

  const handleRemoveVehiculo = (index) => {
    if (form.vehiculos.length <= 1) {
      return;
    }
    setForm((prev) => ({
      ...prev,
      vehiculos: prev.vehiculos.filter((_, i) => i !== index),
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!form.sector.trim()) newErrors.sector = 'Sector es requerido';
    if (!form.fecha) newErrors.fecha = 'Fecha es requerida';
    if (!form.horaInicio) newErrors.horaInicio = 'Hora de inicio es requerida';
    if (!form.nomenclatura.trim()) newErrors.nomenclatura = 'Nomenclatura es requerida';
    if (!form.lugar.trim()) newErrors.lugar = 'Lugar es requerido';
    if (!form.causalidad.trim()) newErrors.causalidad = 'Causalidad es requerida';

    if (form.primerRespondienteMode === 'otro' && !form.primerRespondienteNombre.trim()) {
      newErrors.primerRespondienteNombre = 'Nombre del primer respondiente es requerido';
    }

    if (!form.elaboraNombre.trim()) {
      newErrors.elaboraNombre = 'Nombre de quien elabora es requerido';
    }

    form.vehiculos.forEach((v, i) => {
      if (!v.claseVehiculo.trim()) newErrors[`vehiculos.${i}.claseVehiculo`] = 'Clase es requerida';
      if (!v.marca.trim()) newErrors[`vehiculos.${i}.marca`] = 'Marca es requerida';
      if (!v.tipo.trim()) newErrors[`vehiculos.${i}.tipo`] = 'Tipo es requerido';
      if (!v.color.trim()) newErrors[`vehiculos.${i}.color`] = 'Color es requerido';
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const buildPayload = () => {
    const vehiculos = form.vehiculos.map((v) => ({
      numeroVehiculo: Number(v.numeroVehiculo) || 1,
      claseVehiculo: v.claseVehiculo,
      marca: v.marca,
      tipo: v.tipo,
      color: v.color,
      ...(v.placas && { placas: v.placas }),
      ...(v.estadoPlacas && { estadoPlacas: v.estadoPlacas }),
      ...(v.modelo && { modelo: Number(v.modelo) }),
      ...(v.numeroSerie && { numeroSerie: v.numeroSerie }),
      ...(v.conductorNombre && { conductorNombre: v.conductorNombre }),
      ...(v.conductorEdad && { conductorEdad: Number(v.conductorEdad) }),
      ...(v.conductorEstadoClinico && { conductorEstadoClinico: v.conductorEstadoClinico }),
      ...(v.danos && { danos: v.danos }),
      ...(v.estimadoDanos && { estimadoDanos: v.estimadoDanos }),
      ...(v.aseguradora && { aseguradora: v.aseguradora }),
      ...(v.propietarioDomicilio && { propietarioDomicilio: v.propietarioDomicilio }),
      ...(v.propietarioNombre && { propietarioNombre: v.propietarioNombre }),
      ...(v.propietarioEdad && { propietarioEdad: Number(v.propietarioEdad) }),
    }));

    const payload = {
      sector: form.sector,
      fecha: form.fecha,
      horaInicio: form.horaInicio,
      ...(form.horaTermino && { horaTermino: form.horaTermino }),
      nomenclatura: form.nomenclatura,
      lugar: form.lugar,
      ...(form.primerRespondienteMode === 'yo'
        ? { primerRespondienteNombre: user?.nombreCompleto || '' }
        : {
            primerRespondienteGrado: form.primerRespondienteGrado || undefined,
            primerRespondienteNombre: form.primerRespondienteNombre,
            ...(form.primerRespondienteAcompanantesCantidad && {
              primerRespondienteAcompanantesCantidad: Number(form.primerRespondienteAcompanantesCantidad),
            }),
            ...(form.primerRespondienteUnidad && {
              primerRespondienteUnidad: form.primerRespondienteUnidad,
            }),
          }),
      causalidad: form.causalidad,
      ...(form.resultados && { resultados: form.resultados }),
      ...(form.elaboraGrado && { elaboraGrado: form.elaboraGrado }),
      elaboraNombre: form.elaboraNombre,
      ...(form.elaboraAdscripcion && { elaboraAdscripcion: form.elaboraAdscripcion }),
      vehiculos,
    };

    return payload;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      await createTarjeta(buildPayload());
      setSubmitSuccess(true);
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (err) {
      setSubmitError(err.message || 'Error al guardar la tarjeta');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm(initialForm);
    setErrors({});
    setSubmitSuccess(false);
  };

  if (submitSuccess) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '48px' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>✓</div>
        <h2 style={{ margin: '0 0 12px' }}>Tarjeta guardada exitosamente</h2>
        <p style={{ color: 'rgba(18,18,18,0.7)', margin: '0 0 24px' }}>
          La tarjeta informativa ha sido registrada en el sistema.
        </p>
        <button className="btn btn--primary" onClick={() => navigate('/dashboard')}>
          Volver al dashboard
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      {submitError && (
        <div className="page-feedback page-feedback--error">{submitError}</div>
      )}

      <div className="card" style={{ marginBottom: '24px' }}>
        <h3 style={{ margin: '0 0 20px' }}>Datos generales</h3>
        <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label">Sector *</label>
            <input
              className="form-input"
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px' }}
              value={form.sector}
              onChange={handleChange('sector')}
            />
            {errors.sector && <span className="error-text">{errors.sector}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Fecha *</label>
            <input
              className="form-input"
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px' }}
              type="date"
              value={form.fecha}
              onChange={handleChange('fecha')}
            />
            {errors.fecha && <span className="error-text">{errors.fecha}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Hora de inicio *</label>
            <input
              className="form-input"
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px' }}
              type="time"
              value={form.horaInicio}
              onChange={handleChange('horaInicio')}
            />
            {errors.horaInicio && <span className="error-text">{errors.horaInicio}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Hora de término</label>
            <input
              className="form-input"
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px' }}
              type="time"
              value={form.horaTermino}
              onChange={handleChange('horaTermino')}
            />
            <span style={{ fontSize: '12px', color: 'rgba(18,18,18,0.5)', marginTop: '4px', display: 'block' }}>
              Dejar vacío si está pendiente
            </span>
          </div>
          <div className="form-group">
            <label className="form-label">Nomenclatura *</label>
            <input
              className="form-input"
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px' }}
              value={form.nomenclatura}
              onChange={handleChange('nomenclatura')}
            />
            {errors.nomenclatura && <span className="error-text">{errors.nomenclatura}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Lugar *</label>
            <input
              className="form-input"
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px' }}
              value={form.lugar}
              onChange={handleChange('lugar')}
            />
            {errors.lugar && <span className="error-text">{errors.lugar}</span>}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '24px' }}>
        <h3 style={{ margin: '0 0 20px' }}>Primer respondiente</h3>
        <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
            <input
              type="radio"
              name="primerRespondienteMode"
              checked={form.primerRespondienteMode === 'yo'}
              onChange={() => handlePrimerRespondienteModeChange('yo')}
            />
            <span>Mismo oficial autenticado</span>
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
            <input
              type="radio"
              name="primerRespondienteMode"
              checked={form.primerRespondienteMode === 'otro'}
              onChange={() => handlePrimerRespondienteModeChange('otro')}
            />
            <span>Otro oficial</span>
          </label>
        </div>
        {form.primerRespondienteMode === 'otro' && (
          <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Grado</label>
              <input
                className="form-input"
                style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px' }}
                value={form.primerRespondienteGrado}
                onChange={handleChange('primerRespondienteGrado')}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Nombre *</label>
              <input
                className="form-input"
                style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px' }}
                value={form.primerRespondienteNombre}
                onChange={handleChange('primerRespondienteNombre')}
              />
              {errors.primerRespondienteNombre && (
                <span className="error-text">{errors.primerRespondienteNombre}</span>
              )}
            </div>
            <div className="form-group">
              <label className="form-label">Cantidad de acompañantes</label>
              <input
                className="form-input"
                style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px' }}
                type="number"
                min="0"
                value={form.primerRespondienteAcompanantesCantidad}
                onChange={handleChange('primerRespondienteAcompanantesCantidad')}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Unidad</label>
              <input
                className="form-input"
                style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px' }}
                value={form.primerRespondienteUnidad}
                onChange={handleChange('primerRespondienteUnidad')}
              />
            </div>
          </div>
        )}
      </div>

      <div className="card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ margin: 0 }}>Vehículos involucrados</h3>
          <button type="button" className="btn btn--secondary" onClick={handleAddVehiculo}>
            + Agregar vehículo
          </button>
        </div>
        {form.vehiculos.map((vehiculo, index) => (
          <div
            key={index}
            style={{
              border: '1px solid #e5e7eb',
              borderRadius: '12px',
              padding: '16px',
              marginBottom: '16px',
              background: 'rgba(238, 242, 247, 0.4)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
              <strong>Vehículo {index + 1}</strong>
              {form.vehiculos.length > 1 && (
                <button
                  type="button"
                  className="btn btn--danger btn--sm"
                  onClick={() => handleRemoveVehiculo(index)}
                >
                  Eliminar
                </button>
              )}
            </div>
            <div
              className="form-grid"
              style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}
            >
              <div className="form-group">
                <label className="form-label">Clase *</label>
                <input
                  className="form-input"
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px' }}
                  placeholder="Automóvil, Motocicleta, Camión, etc."
                  value={vehiculo.claseVehiculo}
                  onChange={handleVehiculoChange(index, 'claseVehiculo')}
                />
                {errors[`vehiculos.${index}.claseVehiculo`] && (
                  <span className="error-text">{errors[`vehiculos.${index}.claseVehiculo`]}</span>
                )}
              </div>
              <div className="form-group">
                <label className="form-label">Marca *</label>
                <input
                  className="form-input"
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px' }}
                  placeholder="Toyota, Nissan, Ford, etc."
                  value={vehiculo.marca}
                  onChange={handleVehiculoChange(index, 'marca')}
                />
                {errors[`vehiculos.${index}.marca`] && (
                  <span className="error-text">{errors[`vehiculos.${index}.marca`]}</span>
                )}
              </div>
              <div className="form-group">
                <label className="form-label">Tipo *</label>
                <input
                  className="form-input"
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px' }}
                  placeholder="Sedan, SUV, Pickup, etc."
                  value={vehiculo.tipo}
                  onChange={handleVehiculoChange(index, 'tipo')}
                />
                {errors[`vehiculos.${index}.tipo`] && (
                  <span className="error-text">{errors[`vehiculos.${index}.tipo`]}</span>
                )}
              </div>
              <div className="form-group">
                <label className="form-label">Color *</label>
                <input
                  className="form-input"
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px' }}
                  value={vehiculo.color}
                  onChange={handleVehiculoChange(index, 'color')}
                />
                {errors[`vehiculos.${index}.color`] && (
                  <span className="error-text">{errors[`vehiculos.${index}.color`]}</span>
                )}
              </div>
              <div className="form-group">
                <label className="form-label">Placas</label>
                <input
                  className="form-input"
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px' }}
                  value={vehiculo.placas}
                  onChange={handleVehiculoChange(index, 'placas')}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Estado placas</label>
                <input
                  className="form-input"
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px' }}
                  placeholder="Ciudad de México, Estado de México, etc."
                  value={vehiculo.estadoPlacas}
                  onChange={handleVehiculoChange(index, 'estadoPlacas')}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Modelo</label>
                <input
                  className="form-input"
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px' }}
                  type="number"
                  min="1900"
                  max="2100"
                  value={vehiculo.modelo}
                  onChange={handleVehiculoChange(index, 'modelo')}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Número de serie</label>
                <input
                  className="form-input"
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px' }}
                  value={vehiculo.numeroSerie}
                  onChange={handleVehiculoChange(index, 'numeroSerie')}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Aseguradora</label>
                <input
                  className="form-input"
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px' }}
                  value={vehiculo.aseguradora}
                  onChange={handleVehiculoChange(index, 'aseguradora')}
                />
              </div>
            </div>

            <h4 style={{ margin: '16px 0 12px', fontSize: '14px' }}>Datos del conductor</h4>
            <div
              className="form-grid"
              style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}
            >
              <div className="form-group">
                <label className="form-label">Nombre del conductor</label>
                <input
                  className="form-input"
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px' }}
                  value={vehiculo.conductorNombre}
                  onChange={handleVehiculoChange(index, 'conductorNombre')}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Edad</label>
                <input
                  className="form-input"
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px' }}
                  type="number"
                  min="0"
                  max="120"
                  value={vehiculo.conductorEdad}
                  onChange={handleVehiculoChange(index, 'conductorEdad')}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Estado clínico</label>
                <input
                  className="form-input"
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px' }}
                  placeholder="Sin lesiones,.atendido, etc."
                  value={vehiculo.conductorEstadoClinico}
                  onChange={handleVehiculoChange(index, 'conductorEstadoClinico')}
                />
              </div>
            </div>

            <h4 style={{ margin: '16px 0 12px', fontSize: '14px' }}>Datos del propietario</h4>
            <div
              className="form-grid"
              style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}
            >
              <div className="form-group">
                <label className="form-label">Nombre del propietario</label>
                <input
                  className="form-input"
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px' }}
                  value={vehiculo.propietarioNombre}
                  onChange={handleVehiculoChange(index, 'propietarioNombre')}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Edad</label>
                <input
                  className="form-input"
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px' }}
                  type="number"
                  min="0"
                  max="120"
                  value={vehiculo.propietarioEdad}
                  onChange={handleVehiculoChange(index, 'propietarioEdad')}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Domicilio</label>
                <input
                  className="form-input"
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px' }}
                  value={vehiculo.propietarioDomicilio}
                  onChange={handleVehiculoChange(index, 'propietarioDomicilio')}
                />
              </div>
            </div>

            <h4 style={{ margin: '16px 0 12px', fontSize: '14px' }}>Daños</h4>
            <div
              className="form-grid"
              style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}
            >
              <div className="form-group">
                <label className="form-label">Descripción de daños</label>
                <textarea
                  className="form-input"
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px', minHeight: '80px' }}
                  value={vehiculo.danos}
                  onChange={handleVehiculoChange(index, 'danos')}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Estimado de daños</label>
                <input
                  className="form-input"
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px' }}
                  placeholder="Monto estimado en pesos"
                  value={vehiculo.estimadoDanos}
                  onChange={handleVehiculoChange(index, 'estimadoDanos')}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginBottom: '24px' }}>
        <h3 style={{ margin: '0 0 20px' }}>Resultados</h3>
        <div className="form-grid" style={{ display: 'grid', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label">Causalidad *</label>
            <textarea
              className="form-input"
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px', minHeight: '80px' }}
              value={form.causalidad}
              onChange={handleChange('causalidad')}
            />
            {errors.causalidad && <span className="error-text">{errors.causalidad}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Resultados</label>
            <textarea
              className="form-input"
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px', minHeight: '80px' }}
              value={form.resultados}
              onChange={handleChange('resultados')}
            />
            <span style={{ fontSize: '12px', color: 'rgba(18,18,18,0.5)', marginTop: '4px', display: 'block' }}>
              Dejar vacío si está pendiente
            </span>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '24px' }}>
        <h3 style={{ margin: '0 0 20px' }}>Elaboración de la tarjeta</h3>
        <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label">Grado</label>
            <input
              className="form-input"
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px' }}
              value={form.elaboraGrado}
              onChange={handleChange('elaboraGrado')}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Nombre de quien elabora *</label>
            <input
              className="form-input"
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px' }}
              value={form.elaboraNombre}
              onChange={handleChange('elaboraNombre')}
            />
            {errors.elaboraNombre && <span className="error-text">{errors.elaboraNombre}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Adscripción</label>
            <input
              className="form-input"
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '10px' }}
              value={form.elaboraAdscripcion}
              onChange={handleChange('elaboraAdscripcion')}
            />
          </div>
        </div>
      </div>

      <div className="form-actions" style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn--secondary" onClick={handleReset}>
          Limpiar formulario
        </button>
        <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
          {isSubmitting ? 'Guardando...' : 'Guardar tarjeta'}
        </button>
      </div>
    </form>
  );
}