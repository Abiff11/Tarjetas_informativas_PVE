import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { resolveTarjetasReturnFallbackPath } from "../auth/auth.constants";
import { EventLocationPicker } from "../components/EventLocationPicker";
import { normalizeTarjeta } from "../tarjetas/tarjetas.formatters";
import {
  createTarjeta,
  fetchTarjetaById,
  reverseGeocodeTarjetaLocation,
  updateTarjeta,
} from "../tarjetas/tarjetas.api";



const PRIMER_RESPONDIENTE_MODE = Object.freeze({
  SELF: "yo",
  OTHER: "otro",
});

const REQUIRED_LABELS = {
  elaboraNombre: "Nombre de quien elabora",
  fecha: "Fecha",
  horaInicio: "Hora de inicio",
  lugar: "Lugar",
  primerRespondiente: "Primer respondiente",
  sector: "Sector",
};

const SECTOR_OPTIONS = [
  "Plaza",
  "Foraneos valle sur",
  "Foraneos valle norte",
  "Foraneos istmo norte",
  "Foraneos istmo sur",
  "Foraneos canada",
  "Foraneos cuenca",
  "Foraneos costa oriente",
  "Foraneos costa poniente",
  "Foraneos mixteca",
];

const TURNO_OPTIONS = ["Matutino", "Vespertino", "Nocturno"];

function buildAuthenticatedUserFullName(user) {
  const authenticatedUserFullName = [
    user?.nombre?.trim(),
    user?.apellidoPaterno?.trim(),
    user?.apellidoMaterno?.trim(),
  ]
    .filter(Boolean)
    .join(" ");

  return authenticatedUserFullName || user?.nombreCompleto || "";
}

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
  const authenticatedUserFullName = buildAuthenticatedUserFullName(user);

  return {
    sector: "",
    fecha: "",
    horaInicio: "",
    horaTermino: "",
    lugar: "",
    latitud: null,
    longitud: null,
    direccionCompleta: "",
    calle: "",
    numeroExterior: "",
    colonia: "",
    municipio: "",
    estado: "",
    codigoPostal: "",
    referencias: "",
    primerRespondienteMode: PRIMER_RESPONDIENTE_MODE.SELF,
    primerRespondienteGrado: user?.grado ?? "",
    primerRespondiente: authenticatedUserFullName,
    primerRespondienteAcompanantesCantidad: "",
    primerRespondienteUnidad: "",
    resultados: "",
    elaboraMode: PRIMER_RESPONDIENTE_MODE.SELF,
    elaboraGrado: user?.grado ?? "",
    elaboraNombre: authenticatedUserFullName,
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

function buildAutomaticIdentifierExample() {
  return `001/${new Date().getFullYear()}`;
}

function normalizeTextValue(value) {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim();
}

function isTarjetaPendingForCompletion(tarjeta) {
  const missingHoraTermino = !normalizeTextValue(tarjeta?.horaTermino);
  const missingResultados = !normalizeTextValue(tarjeta?.resultados);

  return missingHoraTermino || missingResultados;
}

function formatTimeForInput(value) {
  return normalizeTextValue(value).slice(0, 5);
}

function mapVehiculoToForm(vehiculo, fallbackNumeroVehiculo) {
  return {
    numeroVehiculo: vehiculo?.numeroVehiculo ?? fallbackNumeroVehiculo,
    claseVehiculo: vehiculo?.claseVehiculo ?? "",
    marca: vehiculo?.marca ?? "",
    tipo: vehiculo?.tipo ?? "",
    color: vehiculo?.color ?? "",
    placas: vehiculo?.placas ?? "",
    estadoPlacas: vehiculo?.estadoPlacas ?? "",
    modelo:
      vehiculo?.modelo === null || vehiculo?.modelo === undefined
        ? ""
        : String(vehiculo.modelo),
    numeroSerie: vehiculo?.numeroSerie ?? "",
    conductorNombre: vehiculo?.conductorNombre ?? "",
    conductorEdad:
      vehiculo?.conductorEdad === null || vehiculo?.conductorEdad === undefined
        ? ""
        : String(vehiculo.conductorEdad),
    estadoClinico: vehiculo?.estadoClinico ?? "",
    danos: vehiculo?.danos ?? "",
    estimadoDanos: vehiculo?.estimadoDanos ?? "",
    aseguradora: vehiculo?.aseguradora ?? "",
    domicilio: vehiculo?.domicilio ?? "",
    propietarioNombre: vehiculo?.propietarioNombre ?? "",
    propietarioEdad:
      vehiculo?.propietarioEdad === null || vehiculo?.propietarioEdad === undefined
        ? ""
        : String(vehiculo.propietarioEdad),
    causalidad: vehiculo?.causalidad ?? "",
    conductorSexo: vehiculo?.conductorSexo ?? "",
    servicio: vehiculo?.servicio ?? "",
    sitioRazonSocial: vehiculo?.sitioRazonSocial ?? "",
  };
}

function mapTarjetaToForm(tarjeta, user) {
  const normalizedTarjeta = normalizeTarjeta(tarjeta);
  const baseForm = createInitialForm(user);
  const vehiculos = normalizedTarjeta.vehiculos?.length
    ? normalizedTarjeta.vehiculos.map((vehiculo, index) =>
        mapVehiculoToForm(vehiculo, index + 1),
      )
    : [createEmptyVehiculo(1)];

  return {
    ...baseForm,
    sector: normalizedTarjeta.sector ?? "",
    fecha: normalizedTarjeta.fecha ?? "",
    horaInicio: formatTimeForInput(normalizedTarjeta.horaInicio),
    horaTermino: formatTimeForInput(normalizedTarjeta.horaTermino),
    lugar: normalizedTarjeta.lugar ?? "",
    latitud: normalizedTarjeta.latitud ?? null,
    longitud: normalizedTarjeta.longitud ?? null,
    direccionCompleta: normalizedTarjeta.direccionCompleta ?? "",
    calle: normalizedTarjeta.calle ?? "",
    numeroExterior: normalizedTarjeta.numeroExterior ?? "",
    colonia: normalizedTarjeta.colonia ?? "",
    municipio: normalizedTarjeta.municipio ?? "",
    estado: normalizedTarjeta.estado ?? "",
    codigoPostal: normalizedTarjeta.codigoPostal ?? "",
    referencias: normalizedTarjeta.referencias ?? "",
    primerRespondienteMode: PRIMER_RESPONDIENTE_MODE.OTHER,
    primerRespondienteGrado: normalizedTarjeta.primerRespondienteGrado ?? "",
    primerRespondiente: normalizedTarjeta.primerRespondiente ?? "",
    primerRespondienteAcompanantesCantidad:
      normalizedTarjeta.primerRespondienteAcompanantesCantidad === null ||
      normalizedTarjeta.primerRespondienteAcompanantesCantidad === undefined
        ? ""
        : String(normalizedTarjeta.primerRespondienteAcompanantesCantidad),
    primerRespondienteUnidad: normalizedTarjeta.primerRespondienteUnidad ?? "",
    resultados: normalizedTarjeta.resultados ?? "",
    elaboraMode: PRIMER_RESPONDIENTE_MODE.OTHER,
    elaboraGrado: normalizedTarjeta.elaboraGrado ?? "",
    elaboraNombre: normalizedTarjeta.elaboraNombre ?? "",
    elaboraAdscripcion: normalizedTarjeta.elaboraAdscripcion ?? "",
    tipoAccidente: normalizedTarjeta.tipoAccidente ?? "",
    magnitudAccidente: normalizedTarjeta.magnitudAccidente ?? "",
    personasInvolucradas:
      normalizedTarjeta.personasInvolucradas === null ||
      normalizedTarjeta.personasInvolucradas === undefined
        ? ""
        : String(normalizedTarjeta.personasInvolucradas),
    muertos:
      normalizedTarjeta.muertos === null || normalizedTarjeta.muertos === undefined
        ? ""
        : String(normalizedTarjeta.muertos),
    heridos:
      normalizedTarjeta.heridos === null || normalizedTarjeta.heridos === undefined
        ? ""
        : String(normalizedTarjeta.heridos),
    ilesos:
      normalizedTarjeta.ilesos === null || normalizedTarjeta.ilesos === undefined
        ? ""
        : String(normalizedTarjeta.ilesos),
    tipoAcuerdo: normalizedTarjeta.tipoAcuerdo ?? "",
    motivoPuestaMp: normalizedTarjeta.motivoPuestaMp ?? "",
    observaciones: normalizedTarjeta.observaciones ?? "",
    turno: normalizedTarjeta.turno ?? "",
    unidad: normalizedTarjeta.unidad ?? "",
    vehiculos,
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

function normalizeOptionalCoordinate(value) {
  if (value === "" || value === null || value === undefined) {
    return undefined;
  }

  const parsedValue = Number(value);

  return Number.isFinite(parsedValue)
    ? Number(parsedValue.toFixed(7))
    : undefined;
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
  const authenticatedUserFullName = buildAuthenticatedUserFullName(user);

  const payload = {
    sector: normalizeRequiredText(form.sector),
    fecha: form.fecha,
    horaInicio: normalizeTimeForApi(form.horaInicio),
    horaTermino: form.horaTermino
      ? normalizeTimeForApi(form.horaTermino)
      : undefined,
    lugar: normalizeRequiredText(form.lugar),
    latitud: normalizeOptionalCoordinate(form.latitud),
    longitud: normalizeOptionalCoordinate(form.longitud),
    direccionCompleta: normalizeOptionalText(form.direccionCompleta),
    calle: normalizeOptionalText(form.calle),
    numeroExterior: normalizeOptionalText(form.numeroExterior),
    colonia: normalizeOptionalText(form.colonia),
    municipio: normalizeOptionalText(form.municipio),
    estado: normalizeOptionalText(form.estado),
    codigoPostal: normalizeOptionalText(form.codigoPostal),
    referencias: normalizeOptionalText(form.referencias),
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
      primerRespondienteGrado: user?.grado?.trim() || undefined,
      primerRespondiente: authenticatedUserFullName,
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
  const { tarjetaId } = useParams();
  const isEditMode = Boolean(tarjetaId);
  const tarjetasFlowReturnPath = resolveTarjetasReturnFallbackPath(user?.rol);
  const [form, setForm] = useState(() => createInitialForm(user));
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResolvingLocation, setIsResolvingLocation] = useState(false);
  const [isLoadingTarjeta, setIsLoadingTarjeta] = useState(isEditMode);
  const [isCompletionBlocked, setIsCompletionBlocked] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");
  const geocodingRequestIdRef = useRef(0);


  useEffect(() => {
    if (isEditMode) {
      return;
    }

    const authenticatedUserFullName = buildAuthenticatedUserFullName(user);

    setForm((currentForm) => ({
      ...currentForm,
      primerRespondienteGrado:
        currentForm.primerRespondienteMode === PRIMER_RESPONDIENTE_MODE.SELF
          ? (user?.grado ?? "")
          : currentForm.primerRespondienteGrado,
      primerRespondiente:
        currentForm.primerRespondienteMode === PRIMER_RESPONDIENTE_MODE.SELF
          ? authenticatedUserFullName
          : currentForm.primerRespondiente,
      elaboraGrado:
        currentForm.elaboraMode === PRIMER_RESPONDIENTE_MODE.SELF
          ? (user?.grado ?? "")
          : currentForm.elaboraGrado,
      elaboraNombre:
        currentForm.elaboraMode === PRIMER_RESPONDIENTE_MODE.SELF
          ? authenticatedUserFullName
          : currentForm.elaboraNombre,
    }));
  }, [isEditMode, user]);

  useEffect(() => {
    let isMounted = true;

    if (!isEditMode || !tarjetaId) {
      setIsLoadingTarjeta(false);
      setIsCompletionBlocked(false);
      return () => {
        isMounted = false;
      };
    }

    async function loadTarjetaForEdit() {
      setIsLoadingTarjeta(true);
      setIsCompletionBlocked(false);
      setSubmitError("");
      setSubmitSuccess("");

      try {
        const tarjeta = await fetchTarjetaById(tarjetaId);

        if (!isMounted) {
          return;
        }

        if (!isTarjetaPendingForCompletion(tarjeta)) {
          setIsCompletionBlocked(true);
          setSubmitError(
            "La tarjeta ya no tiene campos pendientes por completar.",
          );
          return;
        }

        setForm(mapTarjetaToForm(tarjeta, user));
        setErrors({});
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setSubmitError(
          error instanceof Error
            ? error.message
            : "No se pudo cargar la tarjeta para completar.",
        );
      } finally {
        if (isMounted) {
          setIsLoadingTarjeta(false);
        }
      }
    }

    loadTarjetaForEdit();

    return () => {
      isMounted = false;
    };
  }, [isEditMode, tarjetaId, user]);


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

  async function handleLocationSelect({ latitud, longitud }) {
    const requestId = geocodingRequestIdRef.current + 1;
    geocodingRequestIdRef.current = requestId;

    setLocationError("");
    setIsResolvingLocation(true);
    setForm((currentForm) => ({
      ...currentForm,
      latitud,
      longitud,
    }));

    try {
      const resolvedLocation = await reverseGeocodeTarjetaLocation(
        latitud,
        longitud,
      );

      if (geocodingRequestIdRef.current !== requestId) {
        return;
      }

      setForm((currentForm) => {
        const currentLugar = normalizeOptionalText(currentForm.lugar);
        const currentResolvedAddress = normalizeOptionalText(
          currentForm.direccionCompleta,
        );
        const nextResolvedAddress =
          normalizeOptionalText(resolvedLocation.direccionCompleta) || "";
        const shouldReplaceLugar =
          !currentLugar || currentLugar === currentResolvedAddress;

        return {
          ...currentForm,
          latitud: resolvedLocation.latitud,
          longitud: resolvedLocation.longitud,
          direccionCompleta: resolvedLocation.direccionCompleta ?? "",
          calle: resolvedLocation.calle ?? "",
          numeroExterior: resolvedLocation.numeroExterior ?? "",
          colonia: resolvedLocation.colonia ?? "",
          municipio: resolvedLocation.municipio ?? "",
          estado: resolvedLocation.estado ?? "",
          codigoPostal: resolvedLocation.codigoPostal ?? "",
          lugar: shouldReplaceLugar ? nextResolvedAddress : currentForm.lugar,
        };
      });
      clearFieldError("lugar");
    } catch (error) {
      if (geocodingRequestIdRef.current !== requestId) {
        return;
      }

      setLocationError(
        error instanceof Error
          ? error.message
          : "No se pudo resolver la direccion de la ubicacion seleccionada.",
      );
    } finally {
      if (geocodingRequestIdRef.current === requestId) {
        setIsResolvingLocation(false);
      }
    }
  }

  function handleClearLocation() {
    geocodingRequestIdRef.current += 1;
    setIsResolvingLocation(false);
    setLocationError("");
    setForm((currentForm) => ({
      ...currentForm,
      latitud: null,
      longitud: null,
      direccionCompleta: "",
      calle: "",
      numeroExterior: "",
      colonia: "",
      municipio: "",
      estado: "",
      codigoPostal: "",
      referencias: currentForm.referencias,
    }));
  }

  function handlePrimerRespondienteModeChange(mode) {
    const authenticatedUserFullName = buildAuthenticatedUserFullName(user);

    setForm((currentForm) => ({
      ...currentForm,
      primerRespondienteMode: mode,
      primerRespondienteGrado:
        mode === PRIMER_RESPONDIENTE_MODE.SELF
          ? (user?.grado ?? "")
          : currentForm.primerRespondienteGrado,
      primerRespondiente:
        mode === PRIMER_RESPONDIENTE_MODE.SELF
          ? authenticatedUserFullName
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
    const authenticatedUserFullName = buildAuthenticatedUserFullName(user);

    setForm((currentForm) => ({
      ...currentForm,
      elaboraMode: mode,
      elaboraGrado:
        mode === PRIMER_RESPONDIENTE_MODE.SELF
          ? (user?.grado ?? "")
          : currentForm.elaboraGrado,
      elaboraNombre:
        mode === PRIMER_RESPONDIENTE_MODE.SELF
          ? authenticatedUserFullName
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
    geocodingRequestIdRef.current += 1;
    setForm(createInitialForm(user));
    setErrors({});
    setIsResolvingLocation(false);
    setLocationError("");
    setSubmitError("");
    setSubmitSuccess("");
  }

  function validateForm() {
    const nextErrors = {};

    [
      "sector",
      "fecha",
      "horaInicio",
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

    ["personasInvolucradas", "muertos", "heridos", "ilesos"].forEach(
      (field) => {
        if (
          form[field] !== "" &&
          normalizeOptionalInteger(form[field]) === undefined
        ) {
          nextErrors[field] = "Debe ser un entero valido.";
        }
      },
    );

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

    if (isEditMode && isCompletionBlocked) {
      return;
    }

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      if (isEditMode && tarjetaId) {
        const updatedTarjeta = await updateTarjeta(
          tarjetaId,
          buildPayload(form, user),
        );
        setSubmitSuccess(
          `Tarjeta ${updatedTarjeta.nomenclatura} actualizada correctamente.`,
        );
        navigate(tarjetasFlowReturnPath);
      } else {
        const createdTarjeta = await createTarjeta(buildPayload(form, user));
        setSubmitSuccess(
          `Tarjeta ${createdTarjeta.nomenclatura} guardada correctamente.`,
        );
        geocodingRequestIdRef.current += 1;
        setForm(createInitialForm(user));
        setErrors({});
        setIsResolvingLocation(false);
        setLocationError("");
      }
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : isEditMode
            ? "No se pudo actualizar la tarjeta informativa."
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
          <p className="hero-card__eyebrow">
            {isEditMode ? "Completar tarjeta" : "Captura operativa"}
          </p>
          <h2 className="hero-card__title">
            {isEditMode
              ? "Completar tarjeta informativa"
              : "Registro de tarjeta informativa"}
          </h2>
          <p className="hero-card__description">
            {isEditMode
              ? "Actualiza la tarjeta pendiente y guarda los datos faltantes en el flujo operativo real."
              : "Captura una tarjeta completa en una sola pagina y envia el payload exacto que espera el backend."}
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

      {isLoadingTarjeta ? (
        <p className="page-feedback loading">Cargando tarjeta para completar...</p>
      ) : null}

      {isEditMode && isCompletionBlocked ? (
        <section className="card form-card">
          <div className="section-header">
            <div>
              <h3>Completar no disponible</h3>
              <p>
                La tarjeta ya no tiene campos pendientes por completar.
              </p>
            </div>
          </div>

          <div className="form-actions">
            <button
              className="btn btn--secondary"
              onClick={() => navigate("/mis-tarjetas")}
              type="button"
            >
              Volver a mis tarjetas
            </button>
          </div>
        </section>
      ) : null}

      <form
        className="tarjeta-form"
        onSubmit={handleSubmit}
        style={isEditMode && isCompletionBlocked ? { display: "none" } : undefined}
      >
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
              <select
                className="form-input"
                name="sector"
                onChange={handleFieldChange}
                value={form.sector}
              >
                <option value="">Selecciona un sector</option>
                {SECTOR_OPTIONS.map((sector) => (
                  <option key={sector} value={sector}>
                    {sector}
                  </option>
                ))}
              </select>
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
                type="time"
                value={form.horaInicio}
                step="60"
              />
              <FieldError message={errors.horaInicio} />
            </label>

            <label className="form-group">
              <span className="form-label">Hora de término</span>
              <input
                className="form-input"
                name="horaTermino"
                onChange={handleFieldChange}
                type="time"
                value={form.horaTermino}
                step="60"
              />
              <FieldError message={errors.horaTermino} />
            </label>

            <label className="form-group">
              <span className="form-label">Tarjeta informativa</span>
              <input
                className="form-input"
                disabled
                readOnly
                value={buildAutomaticIdentifierExample()}
              />
              <span className="form-help">
                Se asigna automáticamente al guardar con formato consecutivo/año.
              </span>
            </label>

            <label className="form-group">
              <span className="form-label">Lugar *</span>
              <textarea
                className="form-input form-input--textarea"
                name="lugar"
                onChange={handleFieldChange}
                value={form.lugar}
              />
              <span className="form-help">
                Este campo sigue siendo editable aunque la direccion venga del
                mapa.
              </span>
              <FieldError message={errors.lugar} />
            </label>
          </div>
        </section>

        <section className="card form-card">
          <div className="section-header">
            <div>
              <h3>Ubicacion del evento</h3>
              <p>
                Selecciona el punto en el mapa para autocompletar la direccion
                y conservar coordenadas del evento.
              </p>
            </div>

            <button
              className="btn btn--secondary"
              onClick={handleClearLocation}
              type="button"
            >
              Limpiar ubicacion
            </button>
          </div>

          <div className="location-picker-card">
            <EventLocationPicker
              latitud={form.latitud}
              longitud={form.longitud}
              onSelectLocation={handleLocationSelect}
            />

            <p className="form-help location-picker__status" role="status">
              {isResolvingLocation
                ? "Resolviendo direccion seleccionada..."
                : "La seleccion del mapa es opcional, pero si existe se guarda junto con la tarjeta."}
            </p>
            {locationError ? (
              <p
                className="form-help location-picker__status location-picker__status--error"
                role="alert"
              >
                {locationError}
              </p>
            ) : null}

            <div className="location-picker__coordinates">
              <label className="form-group">
                <span className="form-label">Latitud</span>
                <input
                  className="form-input"
                  disabled
                  readOnly
                  value={form.latitud ?? ""}
                />
              </label>

              <label className="form-group">
                <span className="form-label">Longitud</span>
                <input
                  className="form-input"
                  disabled
                  readOnly
                  value={form.longitud ?? ""}
                />
              </label>
            </div>

            <div className="form-grid form-grid--two">
              <label className="form-group">
                <span className="form-label">Direccion completa</span>
                <textarea
                  className="form-input form-input--textarea"
                  name="direccionCompleta"
                  onChange={handleFieldChange}
                  value={form.direccionCompleta}
                />
              </label>

              <label className="form-group">
                <span className="form-label">Referencias</span>
                <textarea
                  className="form-input form-input--textarea"
                  name="referencias"
                  onChange={handleFieldChange}
                  value={form.referencias}
                />
              </label>
            </div>

            <div className="form-grid form-grid--three">
              <label className="form-group">
                <span className="form-label">Calle</span>
                <input
                  className="form-input"
                  name="calle"
                  onChange={handleFieldChange}
                  value={form.calle}
                />
              </label>

              <label className="form-group">
                <span className="form-label">Numero exterior</span>
                <input
                  className="form-input"
                  name="numeroExterior"
                  onChange={handleFieldChange}
                  value={form.numeroExterior}
                />
              </label>

              <label className="form-group">
                <span className="form-label">Colonia</span>
                <input
                  className="form-input"
                  name="colonia"
                  onChange={handleFieldChange}
                  value={form.colonia}
                />
              </label>

              <label className="form-group">
                <span className="form-label">Municipio</span>
                <input
                  className="form-input"
                  name="municipio"
                  onChange={handleFieldChange}
                  value={form.municipio}
                />
              </label>

              <label className="form-group">
                <span className="form-label">Estado</span>
                <input
                  className="form-input"
                  name="estado"
                  onChange={handleFieldChange}
                  value={form.estado}
                />
              </label>

              <label className="form-group">
                <span className="form-label">Codigo postal</span>
                <input
                  className="form-input"
                  name="codigoPostal"
                  onChange={handleFieldChange}
                  value={form.codigoPostal}
                />
              </label>
            </div>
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
              <div className="derived-user-summary">
                <p>
                  <span className="derived-user-summary__label">Grado:</span>{" "}
                  {user?.grado || "No definido"}
                </p>
                <strong>
                  {buildAuthenticatedUserFullName(user) ||
                    "Usuario autenticado sin nombre"}
                </strong>
              </div>
              <p>
                El nombre y el grado se toman del usuario autenticado; la
                adscripcion sigue capturandose aparte cuando corresponda.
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
            <label className="form-group">
              <span className="form-label">Tipo de Accidente</span>
              <input
                className="form-input"
                name="tipoAccidente"
                onChange={handleFieldChange}
                value={form.tipoAccidente}
              />
            </label>
            <label className="form-group">
              <span className="form-label">Magnitud del Accidente</span>
              <input
                className="form-input"
                name="magnitudAccidente"
                onChange={handleFieldChange}
                value={form.magnitudAccidente}
              />
            </label>
            <label className="form-group">
              <span className="form-label">Turno</span>
              <select
                className="form-input"
                name="turno"
                onChange={handleFieldChange}
                value={form.turno}
              >
                <option value="">Selecciona un turno</option>
                {TURNO_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-group">
              <span className="form-label">Unidad</span>
              <input
                className="form-input"
                name="unidad"
                onChange={handleFieldChange}
                value={form.unidad}
              />
            </label>
            <label className="form-group">
              <span className="form-label">Personas Involucradas</span>
              <input
                className="form-input"
                type="number"
                min="0"
                name="personasInvolucradas"
                onChange={handleFieldChange}
                value={form.personasInvolucradas}
              />
              <FieldError message={errors.personasInvolucradas} />
            </label>
            <label className="form-group">
              <span className="form-label">Muertos</span>
              <input
                className="form-input"
                type="number"
                min="0"
                name="muertos"
                onChange={handleFieldChange}
                value={form.muertos}
              />
              <FieldError message={errors.muertos} />
            </label>
            <label className="form-group">
              <span className="form-label">Heridos</span>
              <input
                className="form-input"
                type="number"
                min="0"
                name="heridos"
                onChange={handleFieldChange}
                value={form.heridos}
              />
              <FieldError message={errors.heridos} />
            </label>
            <label className="form-group">
              <span className="form-label">Ilesos</span>
              <input
                className="form-input"
                type="number"
                min="0"
                name="ilesos"
                onChange={handleFieldChange}
                value={form.ilesos}
              />
              <FieldError message={errors.ilesos} />
            </label>
            <label className="form-group">
              <span className="form-label">Tipo de Acuerdo</span>
              <input
                className="form-input"
                name="tipoAcuerdo"
                onChange={handleFieldChange}
                value={form.tipoAcuerdo}
              />
            </label>
            <label className="form-group">
              <span className="form-label">Motivo Puesta a disp. M.P.</span>
              <textarea
                className="form-input form-input--textarea"
                name="motivoPuestaMp"
                onChange={handleFieldChange}
                value={form.motivoPuestaMp}
              />
            </label>
            <label className="form-group">
              <span className="form-label">Observaciones</span>
              <textarea
                className="form-input form-input--textarea"
                name="observaciones"
                onChange={handleFieldChange}
                value={form.observaciones}
              />
            </label>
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
                    <input
                      className="form-input"
                      name="conductorSexo"
                      onChange={(e) => handleVehiculoChange(index, e)}
                      value={vehiculo.conductorSexo}
                    />
                  </label>
                  <label className="form-group">
                    <span className="form-label">Servicio</span>
                    <input
                      className="form-input"
                      name="servicio"
                      onChange={(e) => handleVehiculoChange(index, e)}
                      value={vehiculo.servicio}
                    />
                  </label>
                  <label className="form-group">
                    <span className="form-label">Sitio / Razon Social</span>
                    <input
                      className="form-input"
                      name="sitioRazonSocial"
                      onChange={(e) => handleVehiculoChange(index, e)}
                      value={vehiculo.sitioRazonSocial}
                    />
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
              <div className="derived-user-summary">
                <p>
                  <span className="derived-user-summary__label">Grado:</span>{" "}
                  {user?.grado || "No definido"}
                </p>
                <strong>
                  {buildAuthenticatedUserFullName(user) ||
                    "Usuario autenticado sin nombre"}
                </strong>
              </div>
              <p>
                Si el firmante es el oficial autenticado, el nombre y el grado
                se toman de la sesion activa.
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
              disabled={isSubmitting || isLoadingTarjeta}
              type="submit"
            >
              {isSubmitting
                ? isEditMode
                  ? "Actualizando..."
                  : "Guardando..."
                : isEditMode
                  ? "Guardar cambios"
                  : "Guardar tarjeta"}
            </button>
            <button
              className="btn btn--secondary"
              onClick={() => navigate(tarjetasFlowReturnPath)}
              type="button"
            >
              Volver a mis tarjetas
            </button>
          </div>
        </section>
      </form>
    </div>
  );
}

