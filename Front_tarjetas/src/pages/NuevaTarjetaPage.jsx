import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { createTarjeta } from "../tarjetas/tarjetas.api";

const PRIMER_RESPONDIENTE_MODE = Object.freeze({
  SELF: "yo",
  OTHER: "otro",
});

const REQUIRED_LABELS = {
  elaboraNombre: "Nombre de quien elabora",
  fecha: "Fecha",
  horaInicio: "Hora de inicio",
  lugar: "Lugar",
  nomenclatura: "Nomenclatura",
  primerRespondiente: "Primer respondiente",
  sector: "Sector",
};

function createEmptyVehiculo(numeroVehiculo) {
  return {
    numeroVehiculo,
    claseVehiculo: "",
    marca: "",
    tipo: "",
    color: "",
    placas: "",
    estadoPlacas: "",
    modelo: "",
    numeroSerie: "",
    conductorNombre: "",
    conductorEdad: "",
    estadoClinico: "",
    danos: "",
    estimadoDanos: "",
    aseguradora: "",
    domicilio: "",
    propietarioNombre: "",
    propietarioEdad: "",
    causalidad: "",
    conductorSexo: "",
    servicio: "",
    sitioRazonSocial: "",
  };
}

function createInitialForm(user) {
  return {
    sector: "",
    fecha: "",
    horaInicio: "",
    horaTermino: "",
    nomenclatura: "",
    lugar: "",
    primerRespondienteMode: PRIMER_RESPONDIENTE_MODE.SELF,
    primerRespondienteGrado: "",
    primerRespondiente: user?.nombreCompleto ?? "",
    primerRespondienteAcompanantesCantidad: "",
    primerRespondienteUnidad: "",
    resultados: "",
    elaboraMode: PRIMER_RESPONDIENTE_MODE.SELF,
    elaboraGrado: "",
    elaboraNombre: user?.nombreCompleto ?? "",
    elaboraAdscripcion: "",
    tipoAccidente: "",
    magnitudAccidente: "",
    personasInvolucradas: "",
    muertos: "",
    heridos: "",
    ilesos: "",
    tipoAcuerdo: "",
    motivoPuestaMp: "",
    observaciones: "",
    turno: "",
    unidad: "",
    vehiculos: [createEmptyVehiculo(1)],
  };
}

function normalizeRequiredText(value) {
  return value.trim();
}

function normalizeOptionalText(value) {
  const normalizedValue = value.trim();
  return normalizedValue ? normalizedValue : undefined;
}

function normalizeOptionalInteger(value) {
  if (value === "") {
    return undefined;
  }

  const parsedValue = Number(value);
  return Number.isInteger(parsedValue) ? parsedValue : undefined;
}

function normalizeTimeForApi(value) {
  if (!value) {
    return value;
  }

  const normalizedValue = value.trim().replace(/\s+/g, " ");
  const match = normalizedValue.match(
    /^(\d{1,2})(?::(\d{2}))?(?::(\d{2}))?\s*([AaPp][Mm])?$/,
  );

  if (!match) {
    return normalizedValue;
  }

  const [, rawHours, rawMinutes = "00", rawSeconds = "00", period] = match;
  const hours = Number(rawHours);
  const minutes = Number(rawMinutes);
  const seconds = Number(rawSeconds);

  if (
    Number.isNaN(hours) ||
    Number.isNaN(minutes) ||
    Number.isNaN(seconds) ||
    minutes > 59 ||
    seconds > 59
  ) {
    return normalizedValue;
  }

  if (period) {
    if (hours < 1 || hours > 12) {
      return normalizedValue;
    }

    const normalizedHours =
      period.toUpperCase() === "PM"
        ? hours === 12
          ? 12
          : hours + 12
        : hours === 12
          ? 0
          : hours;

    return [normalizedHours, minutes, seconds]
      .map((timeUnit) => String(timeUnit).padStart(2, "0"))
      .join(":");
  }

  if (hours > 23) {
    return normalizedValue;
  }

  return [hours, minutes, seconds]
    .map((timeUnit) => String(timeUnit).padStart(2, "0"))
    .join(":");
}

function isValidFlexibleTime(value) {
  return Boolean(normalizeTimeForApi(value).match(/^\d{2}:\d{2}:\d{2}$/));
}

function omitUndefinedValues(value) {
  return Object.fromEntries(
    Object.entries(value).filter(([, entryValue]) => entryValue !== undefined),
  );
}

function getVehiculoErrorKey(index, field) {
  return `vehiculos.${index}.${field}`;
}

function buildRequiredMessage(field) {
  return `${REQUIRED_LABELS[field]} es obligatorio.`;
}

function validateVehiculo(vehiculo, index, nextErrors) {
  ["claseVehiculo", "marca", "tipo", "color", "causalidad"].forEach((field) => {
    if (!normalizeRequiredText(vehiculo[field])) {
      nextErrors[getVehiculoErrorKey(index, field)] =
        "Este campo es obligatorio.";
    }
  });

  if (vehiculo.modelo !== "") {
    const parsedModel = Number(vehiculo.modelo);

    if (
      !Number.isInteger(parsedModel) ||
      parsedModel < 1900 ||
      parsedModel > 2100
    ) {
      nextErrors[getVehiculoErrorKey(index, "modelo")] =
        "El modelo debe estar entre 1900 y 2100.";
    }
  }

  if (vehiculo.conductorEdad !== "") {
    const parsedDriverAge = Number(vehiculo.conductorEdad);

    if (
      !Number.isInteger(parsedDriverAge) ||
      parsedDriverAge < 0 ||
      parsedDriverAge > 120
    ) {
      nextErrors[getVehiculoErrorKey(index, "conductorEdad")] =
        "La edad del conductor debe estar entre 0 y 120.";
    }
  }

  if (vehiculo.propietarioEdad !== "") {
    const parsedOwnerAge = Number(vehiculo.propietarioEdad);

    if (
      !Number.isInteger(parsedOwnerAge) ||
      parsedOwnerAge < 0 ||
      parsedOwnerAge > 120
    ) {
      nextErrors[getVehiculoErrorKey(index, "propietarioEdad")] =
        "La edad del propietario debe estar entre 0 y 120.";
    }
  }

  if (vehiculo.estimadoDanos !== "") {
    const parsedDamageAmount = Number(vehiculo.estimadoDanos);

    if (Number.isNaN(parsedDamageAmount) || parsedDamageAmount < 0) {
      nextErrors[getVehiculoErrorKey(index, "estimadoDanos")] =
        "El estimado de danos debe ser numerico y no negativo.";
    }
  }
}

function buildVehiculoPayload(vehiculo, index) {
  return omitUndefinedValues({
    numeroVehiculo: index + 1,
    claseVehiculo: normalizeRequiredText(vehiculo.claseVehiculo),
    marca: normalizeRequiredText(vehiculo.marca),
    tipo: normalizeRequiredText(vehiculo.tipo),
    color: normalizeRequiredText(vehiculo.color),
    placas: normalizeOptionalText(vehiculo.placas),
    estadoPlacas: normalizeOptionalText(vehiculo.estadoPlacas),
    modelo: normalizeOptionalInteger(vehiculo.modelo),
    numeroSerie: normalizeOptionalText(vehiculo.numeroSerie),
    conductorNombre: normalizeOptionalText(vehiculo.conductorNombre),
    conductorEdad: normalizeOptionalInteger(vehiculo.conductorEdad),
    estadoClinico: normalizeOptionalText(vehiculo.estadoClinico),
    danos: normalizeOptionalText(vehiculo.danos),
    estimadoDanos: normalizeOptionalText(vehiculo.estimadoDanos),
    aseguradora: normalizeOptionalText(vehiculo.aseguradora),
    domicilio: normalizeOptionalText(vehiculo.domicilio),
    propietarioNombre: normalizeOptionalText(vehiculo.propietarioNombre),
    propietarioEdad: normalizeOptionalInteger(vehiculo.propietarioEdad),
    causalidad: normalizeRequiredText(vehiculo.causalidad),
    conductorSexo: normalizeOptionalText(vehiculo.conductorSexo),
    servicio: normalizeOptionalText(vehiculo.servicio),
    sitioRazonSocial: normalizeOptionalText(vehiculo.sitioRazonSocial),
  });
}

function buildPayload(form, user) {
  const payload = {
    sector: normalizeRequiredText(form.sector),
    fecha: form.fecha,
    horaInicio: normalizeTimeForApi(form.horaInicio),
    horaTermino: form.horaTermino
      ? normalizeTimeForApi(form.horaTermino)
      : undefined,
    nomenclatura: normalizeRequiredText(form.nomenclatura),
    lugar: normalizeRequiredText(form.lugar),
    resultados: normalizeOptionalText(form.resultados),
    elaboraGrado: normalizeOptionalText(form.elaboraGrado),
    elaboraNombre: normalizeRequiredText(form.elaboraNombre),
    elaboraAdscripcion: normalizeOptionalText(form.elaboraAdscripcion),
    tipoAccidente: normalizeOptionalText(form.tipoAccidente),
    magnitudAccidente: normalizeOptionalText(form.magnitudAccidente),
    personasInvolucradas: normalizeOptionalInteger(form.personasInvolucradas),
    muertos: normalizeOptionalInteger(form.muertos),
    heridos: normalizeOptionalInteger(form.heridos),
    ilesos: normalizeOptionalInteger(form.ilesos),
    tipoAcuerdo: normalizeOptionalText(form.tipoAcuerdo),
    motivoPuestaMp: normalizeOptionalText(form.motivoPuestaMp),
    observaciones: normalizeOptionalText(form.observaciones),
    turno: normalizeOptionalText(form.turno),
    unidad: normalizeOptionalText(form.unidad),
    vehiculos: form.vehiculos.map((vehiculo, index) =>
      buildVehiculoPayload(vehiculo, index),
    ),
  };

  if (form.primerRespondienteMode === PRIMER_RESPONDIENTE_MODE.SELF) {
    return omitUndefinedValues({
      ...payload,
      primerRespondiente: user?.nombreCompleto ?? "",
    });
  }

  return omitUndefinedValues({
    ...payload,
    primerRespondienteGrado: normalizeOptionalText(
      form.primerRespondienteGrado,
    ),
    primerRespondiente: normalizeRequiredText(form.primerRespondiente),
    primerRespondienteAcompanantesCantidad: normalizeOptionalInteger(
      form.primerRespondienteAcompanantesCantidad,
    ),
    primerRespondienteUnidad: normalizeOptionalText(
      form.primerRespondienteUnidad,
    ),
  });
}

function FieldError({ message }) {
  return message ? <span className="error-text">{message}</span> : null;
}

export function NuevaTarjetaPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(() => createInitialForm(user));
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");

  useEffect(() => {
    setForm((currentForm) => ({
      ...currentForm,
      primerRespondiente:
        currentForm.primerRespondienteMode === PRIMER_RESPONDIENTE_MODE.SELF
          ? (user?.nombreCompleto ?? "")
          : currentForm.primerRespondiente,
      elaboraNombre:
        currentForm.elaboraMode === PRIMER_RESPONDIENTE_MODE.SELF
          ? (user?.nombreCompleto ?? "")
          : currentForm.elaboraNombre,
    }));
  }, [user]);

  function clearFieldError(field) {
    setErrors((currentErrors) => {
      if (!currentErrors[field]) {
        return currentErrors;
      }

      const nextErrors = { ...currentErrors };
      delete nextErrors[field];
      return nextErrors;
    });
  }

  function handleFieldChange(event) {
    const { name, value } = event.target;

    setForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));
    clearFieldError(name);
  }

  function handlePrimerRespondienteModeChange(mode) {
    setForm((currentForm) => ({
      ...currentForm,
      primerRespondienteMode: mode,
      primerRespondienteGrado:
        mode === PRIMER_RESPONDIENTE_MODE.SELF
          ? ""
          : currentForm.primerRespondienteGrado,
      primerRespondiente:
        mode === PRIMER_RESPONDIENTE_MODE.SELF
          ? (user?.nombreCompleto ?? "")
          : "",
      primerRespondienteAcompanantesCantidad:
        mode === PRIMER_RESPONDIENTE_MODE.SELF
          ? ""
          : currentForm.primerRespondienteAcompanantesCantidad,
      primerRespondienteUnidad:
        mode === PRIMER_RESPONDIENTE_MODE.SELF
          ? ""
          : currentForm.primerRespondienteUnidad,
    }));
    clearFieldError("primerRespondiente");
  }

  function handleElaboraModeChange(mode) {
    setForm((currentForm) => ({
      ...currentForm,
      elaboraMode: mode,
      elaboraGrado:
        mode === PRIMER_RESPONDIENTE_MODE.SELF ? "" : currentForm.elaboraGrado,
      elaboraNombre:
        mode === PRIMER_RESPONDIENTE_MODE.SELF
          ? (user?.nombreCompleto ?? "")
          : "",
      elaboraAdscripcion:
        mode === PRIMER_RESPONDIENTE_MODE.SELF
          ? ""
          : currentForm.elaboraAdscripcion,
    }));
    clearFieldError("elaboraNombre");
  }

  function handleVehiculoChange(index, event) {
    const { name, value } = event.target;

    setForm((currentForm) => ({
      ...currentForm,
      vehiculos: currentForm.vehiculos.map((vehiculo, vehiculoIndex) =>
        vehiculoIndex === index ? { ...vehiculo, [name]: value } : vehiculo,
      ),
    }));
    clearFieldError(getVehiculoErrorKey(index, name));
  }

  function handleAddVehiculo() {
    setForm((currentForm) => ({
      ...currentForm,
      vehiculos: [
        ...currentForm.vehiculos,
        createEmptyVehiculo(currentForm.vehiculos.length + 1),
      ],
    }));
  }

  function handleRemoveVehiculo(indexToRemove) {
    setForm((currentForm) => ({
      ...currentForm,
      vehiculos: currentForm.vehiculos
        .filter((_, index) => index !== indexToRemove)
        .map((vehiculo, index) => ({
          ...vehiculo,
          numeroVehiculo: index + 1,
        })),
    }));

    setErrors((currentErrors) => {
      const filteredEntries = Object.entries(currentErrors).filter(
        ([key]) => !key.startsWith(`vehiculos.${indexToRemove}.`),
      );

      return Object.fromEntries(filteredEntries);
    });
  }

  function handleReset() {
    setForm(createInitialForm(user));
    setErrors({});
    setSubmitError("");
    setSubmitSuccess("");
  }

  function validateForm() {
    const nextErrors = {};

    [
      "sector",
      "fecha",
      "horaInicio",
      "nomenclatura",
      "lugar",
      "elaboraNombre",
      "primerRespondiente",
    ].forEach((field) => {
      const value = form[field];

      if (typeof value === "string" ? !normalizeRequiredText(value) : !value) {
        nextErrors[field] = buildRequiredMessage(field);
      }
    });

    if (form.horaInicio && !isValidFlexibleTime(form.horaInicio)) {
      nextErrors.horaInicio =
        "La hora de inicio debe tener formato valido, por ejemplo 8:30 AM o 20:30.";
    }

    if (form.horaTermino && !isValidFlexibleTime(form.horaTermino)) {
      nextErrors.horaTermino =
        "La hora de termino debe tener formato valido, por ejemplo 10:45 AM o 22:45.";
    }

    if (
      form.primerRespondienteAcompanantesCantidad !== "" &&
      normalizeOptionalInteger(form.primerRespondienteAcompanantesCantidad) ===
        undefined
    ) {
      nextErrors.primerRespondienteAcompanantesCantidad =
        "La cantidad de acompanantes debe ser un entero.";
    }

    ["personasInvolucradas", "muertos", "heridos", "ilesos"].forEach((field) => {
      if (form[field] !== "" && normalizeOptionalInteger(form[field]) === undefined) {
        nextErrors[field] = "Debe ser un entero válido.";
      }
    });

    if (form.vehiculos.length === 0) {
      nextErrors.vehiculos = "Debe existir al menos un vehiculo.";
    }

    const serieValues = new Set();

    form.vehiculos.forEach((vehiculo, index) => {
      validateVehiculo(vehiculo, index, nextErrors);

      const normalizedSerie = normalizeOptionalText(
        vehiculo.numeroSerie,
      )?.toLowerCase();

      if (!normalizedSerie) {
        return;
      }

      if (serieValues.has(normalizedSerie)) {
        nextErrors[getVehiculoErrorKey(index, "numeroSerie")] =
          "El numero de serie no puede repetirse.";
      }

      serieValues.add(normalizedSerie);
    });

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError("");
    setSubmitSuccess("");

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      await createTarjeta(buildPayload(form, user));
      setSubmitSuccess("Tarjeta guardada correctamente.");
      setForm(createInitialForm(user));
      setErrors({});
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "No se pudo guardar la tarjeta informativa.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="tarjeta-form-page">
      <section className="hero-card">
        <div>
          <p className="hero-card__eyebrow">Captura operativa</p>
          <h2 className="hero-card__title">Registro de tarjeta informativa</h2>
          <p className="hero-card__description">
            Captura una tarjeta completa en una sola pagina y envia el payload
            exacto que espera el backend.
          </p>
        </div>

        <div className="hero-card__actions">
          <span className="role-badge">
            {user?.rol?.toUpperCase() ?? "SIN ROL"}
          </span>
          <span className="role-badge">
            {form.vehiculos.length} vehiculo(s)
          </span>
        </div>
      </section>

      {submitError ? (
        <p className="page-feedback page-feedback--error" role="alert">
          {submitError}
        </p>
      ) : null}
      {submitSuccess ? (
        <p className="page-feedback" role="status">
          {submitSuccess}
        </p>
      ) : null}

      <form className="tarjeta-form" onSubmit={handleSubmit}>
        <section className="card form-card">
          <div className="section-header">
            <div>
              <h3>Datos generales</h3>
              <p>
                Campos obligatorios y opcionales definidos por la tarjeta
                principal.
              </p>
            </div>
          </div>

          <div className="form-grid form-grid--two">
            <label className="form-group">
              <span className="form-label">Sector *</span>
              <input
                className="form-input"
                name="sector"
                onChange={handleFieldChange}
                value={form.sector}
              />
              <FieldError message={errors.sector} />
            </label>

            <label className="form-group">
              <span className="form-label">Fecha *</span>
              <input
                className="form-input"
                name="fecha"
                onChange={handleFieldChange}
                type="date"
                value={form.fecha}
              />
              <FieldError message={errors.fecha} />
            </label>

            <label className="form-group">
              <span className="form-label">Hora de inicio *</span>
              <input
                className="form-input"
                name="horaInicio"
                onChange={handleFieldChange}
                placeholder="Ej. 8:30 AM o 20:30"
                value={form.horaInicio}
              />
              <span className="form-help">
                Acepta formato de 12 o 24 horas.
              </span>
              <FieldError message={errors.horaInicio} />
            </label>

            <label className="form-group">
              <span className="form-label">Hora de termino</span>
              <input
                className="form-input"
                name="horaTermino"
                onChange={handleFieldChange}
                placeholder="Ej. 10:45 AM o 22:45"
                value={form.horaTermino}
              />
              <span className="form-help">
                Dejalo vacio si sigue pendiente.
              </span>
              <FieldError message={errors.horaTermino} />
            </label>

            <label className="form-group">
              <span className="form-label">Nomenclatura *</span>
              <input
                className="form-input"
                name="nomenclatura"
                onChange={handleFieldChange}
                value={form.nomenclatura}
              />
              <FieldError message={errors.nomenclatura} />
            </label>

            <label className="form-group">
              <span className="form-label">Lugar *</span>
              <textarea
                className="form-input form-input--textarea"
                name="lugar"
                onChange={handleFieldChange}
                value={form.lugar}
              />
              <FieldError message={errors.lugar} />
            </label>
          </div>
        </section>

        <section className="card form-card">
          <div className="section-header">
            <div>
              <h3>Primer respondiente</h3>
              <p>
                Se captura desde sesion o como texto libre segun el modo
                elegido.
              </p>
            </div>
          </div>

          <div className="form-toggle-group">
            <label className="form-toggle">
              <input
                checked={
                  form.primerRespondienteMode === PRIMER_RESPONDIENTE_MODE.SELF
                }
                name="primerRespondienteMode"
                onChange={() =>
                  handlePrimerRespondienteModeChange(
                    PRIMER_RESPONDIENTE_MODE.SELF,
                  )
                }
                type="radio"
              />
              <span>Soy yo</span>
            </label>

            <label className="form-toggle">
              <input
                checked={
                  form.primerRespondienteMode === PRIMER_RESPONDIENTE_MODE.OTHER
                }
                name="primerRespondienteMode"
                onChange={() =>
                  handlePrimerRespondienteModeChange(
                    PRIMER_RESPONDIENTE_MODE.OTHER,
                  )
                }
                type="radio"
              />
              <span>Otro oficial</span>
            </label>
          </div>

          {form.primerRespondienteMode === PRIMER_RESPONDIENTE_MODE.SELF ? (
            <div className="surface-card">
              <p className="form-derived-label">Derivado de la sesion</p>
              <strong>
                {user?.nombreCompleto ?? "Usuario autenticado sin nombre"}
              </strong>
              <p>
                Solo se usa el nombre porque el backend de autenticacion no
                expone grado ni adscripcion.
              </p>
            </div>
          ) : (
            <div className="form-grid form-grid--two">
              <label className="form-group">
                <span className="form-label">Grado</span>
                <input
                  className="form-input"
                  name="primerRespondienteGrado"
                  onChange={handleFieldChange}
                  value={form.primerRespondienteGrado}
                />
              </label>

              <label className="form-group">
                <span className="form-label">Primer respondiente *</span>
                <input
                  className="form-input"
                  name="primerRespondiente"
                  onChange={handleFieldChange}
                  value={form.primerRespondiente}
                />
                <FieldError message={errors.primerRespondiente} />
              </label>

              <label className="form-group">
                <span className="form-label">Cantidad de acompanantes</span>
                <input
                  className="form-input"
                  min="0"
                  name="primerRespondienteAcompanantesCantidad"
                  onChange={handleFieldChange}
                  type="number"
                  value={form.primerRespondienteAcompanantesCantidad}
                />
                <FieldError
                  message={errors.primerRespondienteAcompanantesCantidad}
                />
              </label>

              <label className="form-group">
                <span className="form-label">Unidad</span>
                <input
                  className="form-input"
                  name="primerRespondienteUnidad"
                  onChange={handleFieldChange}
                  value={form.primerRespondienteUnidad}
                />
              </label>
            </div>
          )}
        </section>

        <section className="card form-card">
          <div className="section-header">
            <div>
              <h3>Datos del accidente</h3>
              <p>Campos estructurados operativos.</p>
            </div>
          </div>
          <div className="form-grid form-grid--two">
            <label className="form-group"><span className="form-label">Tipo de Accidente</span><input className="form-input" name="tipoAccidente" onChange={handleFieldChange} value={form.tipoAccidente} /></label>
            <label className="form-group"><span className="form-label">Magnitud del Accidente</span><input className="form-input" name="magnitudAccidente" onChange={handleFieldChange} value={form.magnitudAccidente} /></label>
            <label className="form-group"><span className="form-label">Turno</span><input className="form-input" name="turno" onChange={handleFieldChange} value={form.turno} /></label>
            <label className="form-group"><span className="form-label">Unidad</span><input className="form-input" name="unidad" onChange={handleFieldChange} value={form.unidad} /></label>
            <label className="form-group">
              <span className="form-label">Personas Involucradas</span>
              <input className="form-input" type="number" min="0" name="personasInvolucradas" onChange={handleFieldChange} value={form.personasInvolucradas} />
              <FieldError message={errors.personasInvolucradas} />
            </label>
            <label className="form-group">
              <span className="form-label">Muertos</span>
              <input className="form-input" type="number" min="0" name="muertos" onChange={handleFieldChange} value={form.muertos} />
              <FieldError message={errors.muertos} />
            </label>
            <label className="form-group">
              <span className="form-label">Heridos</span>
              <input className="form-input" type="number" min="0" name="heridos" onChange={handleFieldChange} value={form.heridos} />
              <FieldError message={errors.heridos} />
            </label>
            <label className="form-group">
              <span className="form-label">Ilesos</span>
              <input className="form-input" type="number" min="0" name="ilesos" onChange={handleFieldChange} value={form.ilesos} />
              <FieldError message={errors.ilesos} />
            </label>
            <label className="form-group"><span className="form-label">Tipo de Acuerdo</span><input className="form-input" name="tipoAcuerdo" onChange={handleFieldChange} value={form.tipoAcuerdo} /></label>
            <label className="form-group"><span className="form-label">Motivo Puesta a disp. M.P.</span><textarea className="form-input form-input--textarea" name="motivoPuestaMp" onChange={handleFieldChange} value={form.motivoPuestaMp} /></label>
            <label className="form-group"><span className="form-label">Observaciones</span><textarea className="form-input form-input--textarea" name="observaciones" onChange={handleFieldChange} value={form.observaciones} /></label>
          </div>
        </section>

        <section className="card form-card">
          <div className="section-header">
            <div>
              <h3>Vehiculos involucrados</h3>
              <p>
                Incluye multiples vehiculos y separa conductor y propietario.
              </p>
            </div>

            <button
              className="btn btn--secondary"
              onClick={handleAddVehiculo}
              type="button"
            >
              Agregar vehiculo
            </button>
          </div>

          {errors.vehiculos ? (
            <p className="error-text">{errors.vehiculos}</p>
          ) : null}

          <div className="stack-grid">
            {form.vehiculos.map((vehiculo, index) => (
              <article
                className="vehicle-form-card"
                key={vehiculo.numeroVehiculo}
              >
                <div className="vehicle-form-card__header">
                  <div>
                    <h4>Vehiculo {index + 1}</h4>
                    <p>Registro anidado alineado con `CreateVehiculoDto`.</p>
                  </div>

                  {form.vehiculos.length > 1 ? (
                    <button
                      className="btn btn--danger btn--sm"
                      onClick={() => handleRemoveVehiculo(index)}
                      type="button"
                    >
                      Quitar
                    </button>
                  ) : null}
                </div>

                <div className="form-grid form-grid--three">
                  <label className="form-group">
                    <span className="form-label">Clase *</span>
                    <input
                      className="form-input"
                      name="claseVehiculo"
                      onChange={(event) => handleVehiculoChange(index, event)}
                      value={vehiculo.claseVehiculo}
                    />
                    <FieldError
                      message={
                        errors[getVehiculoErrorKey(index, "claseVehiculo")]
                      }
                    />
                  </label>

                  <label className="form-group">
                    <span className="form-label">Marca *</span>
                    <input
                      className="form-input"
                      name="marca"
                      onChange={(event) => handleVehiculoChange(index, event)}
                      value={vehiculo.marca}
                    />
                    <FieldError
                      message={errors[getVehiculoErrorKey(index, "marca")]}
                    />
                  </label>

                  <label className="form-group">
                    <span className="form-label">Submarca / tipo *</span>
                    <input
                      className="form-input"
                      name="tipo"
                      onChange={(event) => handleVehiculoChange(index, event)}
                      value={vehiculo.tipo}
                    />
                    <FieldError
                      message={errors[getVehiculoErrorKey(index, "tipo")]}
                    />
                  </label>

                  <label className="form-group">
                    <span className="form-label">Color *</span>
                    <input
                      className="form-input"
                      name="color"
                      onChange={(event) => handleVehiculoChange(index, event)}
                      value={vehiculo.color}
                    />
                    <FieldError
                      message={errors[getVehiculoErrorKey(index, "color")]}
                    />
                  </label>

                  <label className="form-group">
                    <span className="form-label">Placas</span>
                    <input
                      className="form-input"
                      name="placas"
                      onChange={(event) => handleVehiculoChange(index, event)}
                      value={vehiculo.placas}
                    />
                  </label>

                  <label className="form-group">
                    <span className="form-label">Estado de placas</span>
                    <input
                      className="form-input"
                      name="estadoPlacas"
                      onChange={(event) => handleVehiculoChange(index, event)}
                      value={vehiculo.estadoPlacas}
                    />
                  </label>

                  <label className="form-group">
                    <span className="form-label">Sexo del conductor</span>
                    <input className="form-input" name="conductorSexo" onChange={(e) => handleVehiculoChange(index, e)} value={vehiculo.conductorSexo} />
                  </label>
                  <label className="form-group">
                    <span className="form-label">Servicio</span>
                    <input className="form-input" name="servicio" onChange={(e) => handleVehiculoChange(index, e)} value={vehiculo.servicio} />
                  </label>
                  <label className="form-group">
                    <span className="form-label">Sitio / Razón Social</span>
                    <input className="form-input" name="sitioRazonSocial" onChange={(e) => handleVehiculoChange(index, e)} value={vehiculo.sitioRazonSocial} />
                  </label>

                  <label className="form-group">
                    <span className="form-label">Modelo</span>
                    <input
                      className="form-input"
                      max="2100"
                      min="1900"
                      name="modelo"
                      onChange={(event) => handleVehiculoChange(index, event)}
                      type="number"
                      value={vehiculo.modelo}
                    />
                    <FieldError
                      message={errors[getVehiculoErrorKey(index, "modelo")]}
                    />
                  </label>

                  <label className="form-group">
                    <span className="form-label">Numero de serie</span>
                    <input
                      className="form-input"
                      name="numeroSerie"
                      onChange={(event) => handleVehiculoChange(index, event)}
                      value={vehiculo.numeroSerie}
                    />
                    <FieldError
                      message={
                        errors[getVehiculoErrorKey(index, "numeroSerie")]
                      }
                    />
                  </label>

                  <label className="form-group">
                    <span className="form-label">Aseguradora</span>
                    <input
                      className="form-input"
                      name="aseguradora"
                      onChange={(event) => handleVehiculoChange(index, event)}
                      value={vehiculo.aseguradora}
                    />
                  </label>
                </div>

                <div className="form-subsection">
                  <div className="form-subsection__header">
                    <h5>Conductor</h5>
                  </div>

                  <div className="form-grid form-grid--three">
                    <label className="form-group">
                      <span className="form-label">Nombre</span>
                      <input
                        className="form-input"
                        name="conductorNombre"
                        onChange={(event) => handleVehiculoChange(index, event)}
                        value={vehiculo.conductorNombre}
                      />
                    </label>

                    <label className="form-group">
                      <span className="form-label">Edad</span>
                      <input
                        className="form-input"
                        max="120"
                        min="0"
                        name="conductorEdad"
                        onChange={(event) => handleVehiculoChange(index, event)}
                        type="number"
                        value={vehiculo.conductorEdad}
                      />
                      <FieldError
                        message={
                          errors[getVehiculoErrorKey(index, "conductorEdad")]
                        }
                      />
                    </label>

                    <label className="form-group">
                      <span className="form-label">Estado clinico</span>
                      <input
                        className="form-input"
                        name="estadoClinico"
                        onChange={(event) => handleVehiculoChange(index, event)}
                        value={vehiculo.estadoClinico}
                      />
                    </label>
                  </div>
                </div>

                <div className="form-subsection">
                  <div className="form-subsection__header">
                    <h5>Propietario</h5>
                  </div>

                  <div className="form-grid form-grid--three">
                    <label className="form-group">
                      <span className="form-label">Nombre</span>
                      <input
                        className="form-input"
                        name="propietarioNombre"
                        onChange={(event) => handleVehiculoChange(index, event)}
                        value={vehiculo.propietarioNombre}
                      />
                    </label>

                    <label className="form-group">
                      <span className="form-label">Edad</span>
                      <input
                        className="form-input"
                        max="120"
                        min="0"
                        name="propietarioEdad"
                        onChange={(event) => handleVehiculoChange(index, event)}
                        type="number"
                        value={vehiculo.propietarioEdad}
                      />
                      <FieldError
                        message={
                          errors[getVehiculoErrorKey(index, "propietarioEdad")]
                        }
                      />
                    </label>

                    <label className="form-group">
                      <span className="form-label">Domicilio</span>
                      <textarea
                        className="form-input form-input--textarea"
                        name="domicilio"
                        onChange={(event) => handleVehiculoChange(index, event)}
                        value={vehiculo.domicilio}
                      />
                    </label>
                  </div>
                </div>

                <div className="form-subsection">
                  <div className="form-subsection__header">
                    <h5>Causalidad</h5>
                  </div>

                  <div className="form-grid">
                    <label className="form-group">
                      <span className="form-label">Causalidad *</span>
                      <textarea
                        className="form-input form-input--textarea"
                        name="causalidad"
                        onChange={(event) => handleVehiculoChange(index, event)}
                        value={vehiculo.causalidad}
                      />
                      <FieldError
                        message={
                          errors[getVehiculoErrorKey(index, "causalidad")]
                        }
                      />
                    </label>
                  </div>
                </div>

                <div className="form-subsection">
                  <div className="form-subsection__header">
                    <h5>Danos</h5>
                  </div>

                  <div className="form-grid form-grid--two">
                    <label className="form-group">
                      <span className="form-label">Descripcion</span>
                      <textarea
                        className="form-input form-input--textarea"
                        name="danos"
                        onChange={(event) => handleVehiculoChange(index, event)}
                        value={vehiculo.danos}
                      />
                    </label>

                    <label className="form-group">
                      <span className="form-label">Estimado de danos</span>
                      <input
                        className="form-input"
                        inputMode="decimal"
                        min="0"
                        name="estimadoDanos"
                        onChange={(event) => handleVehiculoChange(index, event)}
                        value={vehiculo.estimadoDanos}
                      />
                      <FieldError
                        message={
                          errors[getVehiculoErrorKey(index, "estimadoDanos")]
                        }
                      />
                    </label>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="card form-card">
          <div className="section-header">
            <div>
              <h3>Resultados</h3>
              <p>Se conserva el campo de cierre general de la tarjeta.</p>
            </div>
          </div>

          <div className="form-grid">
            <label className="form-group">
              <span className="form-label">Resultados</span>
              <textarea
                className="form-input form-input--textarea"
                name="resultados"
                onChange={handleFieldChange}
                value={form.resultados}
              />
              <span className="form-help">
                Puede quedar vacio y enviarse como pendiente.
              </span>
            </label>
          </div>
        </section>

        <section className="card form-card">
          <div className="section-header">
            <div>
              <h3>Elaboracion / firma</h3>
              <p>
                El esquema actual expone `elaboraGrado`, `elaboraNombre` y
                `elaboraAdscripcion`.
              </p>
            </div>
          </div>

          <div className="form-toggle-group">
            <label className="form-toggle">
              <input
                checked={form.elaboraMode === PRIMER_RESPONDIENTE_MODE.SELF}
                name="elaboraMode"
                onChange={() =>
                  handleElaboraModeChange(PRIMER_RESPONDIENTE_MODE.SELF)
                }
                type="radio"
              />
              <span>Soy yo</span>
            </label>

            <label className="form-toggle">
              <input
                checked={form.elaboraMode === PRIMER_RESPONDIENTE_MODE.OTHER}
                name="elaboraMode"
                onChange={() =>
                  handleElaboraModeChange(PRIMER_RESPONDIENTE_MODE.OTHER)
                }
                type="radio"
              />
              <span>Otro oficial</span>
            </label>
          </div>

          {form.elaboraMode === PRIMER_RESPONDIENTE_MODE.SELF ? (
            <div className="surface-card">
              <p className="form-derived-label">Derivado de la sesion</p>
              <strong>
                {user?.nombreCompleto ?? "Usuario autenticado sin nombre"}
              </strong>
              <p>
                Si el firmante es el oficial autenticado, el nombre se toma de
                la sesion activa.
              </p>
            </div>
          ) : (
            <div className="form-grid form-grid--three">
              <label className="form-group">
                <span className="form-label">Grado</span>
                <input
                  className="form-input"
                  name="elaboraGrado"
                  onChange={handleFieldChange}
                  value={form.elaboraGrado}
                />
              </label>

              <label className="form-group">
                <span className="form-label">Nombre de quien elabora *</span>
                <input
                  className="form-input"
                  name="elaboraNombre"
                  onChange={handleFieldChange}
                  value={form.elaboraNombre}
                />
                <FieldError message={errors.elaboraNombre} />
              </label>

              <label className="form-group">
                <span className="form-label">Adscripcion</span>
                <input
                  className="form-input"
                  name="elaboraAdscripcion"
                  onChange={handleFieldChange}
                  value={form.elaboraAdscripcion}
                />
              </label>
            </div>
          )}
        </section>

        <section className="card form-card">
          <div className="section-header">
            <div>
              <h3>Acciones finales</h3>
              <p>
                Guardar, limpiar o volver sin salir del flujo privado actual.
              </p>
            </div>
          </div>

          <div className="form-actions">
            <button
              className="btn btn--secondary"
              onClick={handleReset}
              type="button"
            >
              Limpiar formulario
            </button>
            <button
              className="btn btn--primary"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? "Guardando..." : "Guardar tarjeta"}
            </button>
            <button
              className="btn btn--secondary"
              onClick={() => navigate("/dashboard")}
              type="button"
            >
              Volver al dashboard
            </button>
          </div>
        </section>
      </form>
    </div>
  );
}
