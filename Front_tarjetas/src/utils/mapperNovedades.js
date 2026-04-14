/**
  * Configuracion descriptiva de mapeo (Origen en Tarjeta -> Destino en Tabla)
 */
export const MAPEO_NOVEDADES_CONFIG = {
  ID: { source: "id", type: "directo" },
  TARJETA_INFORMATIVA: { source: "nomenclatura", type: "directo" },
  FECHA: { source: "fecha", type: "directo" },
  HORA: { source: "horaInicio", type: "directo" },
  LUGAR: { source: "lugar", type: "directo" },
  MAGNITUD_DEL_ACCIDENTE: { source: "magnitudAccidente", type: "directo" },
  TIPO_DE_ACCIDENTE: { source: "tipoAccidente", type: "directo" },
  CAUSA_DETERMINANTE: { source: "causalidad", type: "directo" },
  VEHICULOS_INVOLUCRADOS: { source: "vehiculos", type: "consolidado" },
  PERSONAS_INVOLUCRADAS: { source: "personasInvolucradas", type: "directo" },
  MUERTOS: { source: "muertos", type: "directo" },
  HERIDOS: { source: "heridos", type: "directo" },
  ILESOS: { source: "ilesos", type: "directo" },
  VALOR_DANOS_MATERIALES: { source: "vehiculos", type: "consolidado" },
  TIPO_ACUERDO: { source: "tipoAcuerdo", type: "directo" },
  MOTIVO_PUESTA_MP: { source: "motivoPuestaMp", type: "directo" },
  OBSERVACIONES: { source: "observaciones", type: "directo" },
  TURNO: { source: "turno", type: "directo" },
  UNIDAD: { source: "unidad", type: "directo" },
};

/**
 * Transforma un objeto de tarjeta recuperado en la fila exacta que espera Novedades
 */
export function mapTarjetaToNovedadesRow(tarjeta) {
  if (!tarjeta) return null;

  const vehiculos = (tarjeta.vehiculos || []).slice(0, 3);
  const sumaDanos = vehiculos.reduce((total, v) => {
    if (v.estimadoDanos !== null && v.estimadoDanos !== undefined && v.estimadoDanos !== "") {
      const parsed = Number(v.estimadoDanos);
      if (!Number.isNaN(parsed)) return total + parsed;
    }
    return total;
  }, 0);
  const valorDanosValido = sumaDanos > 0 || vehiculos.some((v) => v.estimadoDanos != null && v.estimadoDanos !== "") ? sumaDanos : null;

  const getVehData = (index, field) => (vehiculos[index] ? vehiculos[index][field] ?? "" : "");

  return {
    "ID": tarjeta.id ?? "",
    "TARJETA INFORMATIVA": tarjeta.nomenclatura ?? "",
    "FECHA": tarjeta.fecha ?? "",
    "HORA": tarjeta.horaInicio ?? "",
    "LUGAR": tarjeta.lugar ?? "",
    "MAGNITUD DEL ACCIDENTE": tarjeta.magnitudAccidente ?? "",
    "TIPO DE ACCIDENTE": tarjeta.tipoAccidente ?? "",
    "CAUSA DETERMINANTE": tarjeta.causalidad ?? "",
    "VEHICULOS INVOLUCRADOS": vehiculos.length,

    // Vehiculo 1
    "NOMBRE 1": getVehData(0, "conductorNombre"),
    "SEXO 1": getVehData(0, "conductorSexo"),
    "EDAD 1": getVehData(0, "conductorEdad"),
    "ESTADO FISICO 1": getVehData(0, "estadoClinico"),
    "VEHICULO 1": getVehData(0, "claseVehiculo"),
    "SERVICIO 1": getVehData(0, "servicio"),
    "SITIO/RAZON 1": getVehData(0, "sitioRazonSocial"),
    "MARCA 1": getVehData(0, "marca"),
    "SUBMARCA 1": getVehData(0, "tipo"),
    "MODELO 1": getVehData(0, "modelo"),
    "COLOR 1": getVehData(0, "color"),
    "PLACAS 1": getVehData(0, "placas"),
    "ENTIDAD 1": getVehData(0, "estadoPlacas"),

    // Vehiculo 2
    "NOMBRE 2": getVehData(1, "conductorNombre"),
    "SEXO 2": getVehData(1, "conductorSexo"),
    "EDAD 2": getVehData(1, "conductorEdad"),
    "ESTADO FISICO 2": getVehData(1, "estadoClinico"),
    "VEHICULO 2": getVehData(1, "claseVehiculo"),
    "SERVICIO 2": getVehData(1, "servicio"),
    "SITIO/RAZON 2": getVehData(1, "sitioRazonSocial"),
    "MARCA 2": getVehData(1, "marca"),
    "SUBMARCA 2": getVehData(1, "tipo"),
    "MODELO 2": getVehData(1, "modelo"),
    "COLOR 2": getVehData(1, "color"),
    "PLACAS 2": getVehData(1, "placas"),
    "ENTIDAD 2": getVehData(1, "estadoPlacas"),

    // Vehiculo 3
    "NOMBRE 3": getVehData(2, "conductorNombre"),
    "SEXO 3": getVehData(2, "conductorSexo"),
    "EDAD 3": getVehData(2, "conductorEdad"),
    "ESTADO FISICO 3": getVehData(2, "estadoClinico"),
    "VEHICULO 3": getVehData(2, "claseVehiculo"),
    "SERVICIO 3": getVehData(2, "servicio"),
    "SITIO/RAZON 3": getVehData(2, "sitioRazonSocial"),
    "MARCA 3": getVehData(2, "marca"),
    "SUBMARCA 3": getVehData(2, "tipo"),
    "MODELO 3": getVehData(2, "modelo"),
    "COLOR 3": getVehData(2, "color"),
    "PLACAS 3": getVehData(2, "placas"),
    "ENTIDAD 3": getVehData(2, "estadoPlacas"),

    "PERSONAS INVOLUCRADAS": tarjeta.personasInvolucradas ?? "",
    "MUERTOS": tarjeta.muertos ?? "",
    "HERIDOS": tarjeta.heridos ?? "",
    "ILESOS": tarjeta.ilesos ?? "",
    "VALOR DE DANOS MATERIALES": valorDanosValido,
    "TIPO DE ACUERDO": tarjeta.tipoAcuerdo ?? "",
    "MOTIVO POR LO QUE SE PONE A DISP. DEL M.P.": tarjeta.motivoPuestaMp ?? "",
    "OBSERVACIONES": tarjeta.observaciones ?? "",
    "TURNO": tarjeta.turno ?? "",
    "UNIDAD": tarjeta.unidad ?? "",
  };
}
