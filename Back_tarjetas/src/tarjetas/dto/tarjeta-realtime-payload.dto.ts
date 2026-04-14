// This DTO keeps the websocket contract small and explicit so list or board
// consumers receive only the stable card header fields they actually need.
import { TarjetaInformativa } from '../entities/tarjeta-informativa.entity';

export class TarjetaRealtimeVehiculoPayloadDto {
  numeroVehiculo: number;
  claseVehiculo: string;
  marca: string;
  tipo: string;
  color: string;
  placas: string | null;
  estadoPlacas: string | null;
  modelo: number | null;
  numeroSerie: string | null;
  conductorNombre: string | null;
  conductorEdad: number | null;
  estadoClinico: string | null;
  danos: string | null;
  estimadoDanos: string | null;
  aseguradora: string | null;
  domicilio: string | null;
  propietarioNombre: string | null;
  propietarioEdad: number | null;
  causalidad: string | null;
  conductorSexo: string | null;
  servicio: string | null;
  sitioRazonSocial: string | null;
}

export class TarjetaRealtimePayloadDto {
  id: string;
  sector: string;
  fecha: string;
  horaInicio: string;
  horaTermino: string | null;
  nomenclatura: string;
  lugar: string;
  primerRespondiente: string;
  primerRespondienteGrado: string | null;
  primerRespondienteAcompanantesCantidad: number | null;
  primerRespondienteUnidad: string | null;
  causalidad: string;
  resultados: string | null;
  elaboraGrado: string | null;
  elaboraNombre: string;
  elaboraAdscripcion: string | null;
  tipoAccidente: string | null;
  magnitudAccidente: string | null;
  personasInvolucradas: number | null;
  muertos: number | null;
  heridos: number | null;
  ilesos: number | null;
  tipoAcuerdo: string | null;
  motivoPuestaMp: string | null;
  observaciones: string | null;
  turno: string | null;
  unidad: string | null;
  ownerUserId: string;
  createdAt: Date;
  updatedAt: Date;
  vehiculos: TarjetaRealtimeVehiculoPayloadDto[];
}

export function mapTarjetaToRealtimePayload(
  tarjeta: TarjetaInformativa,
): TarjetaRealtimePayloadDto {
  return {
    id: tarjeta.id,
    sector: tarjeta.sector,
    fecha: tarjeta.fecha,
    horaInicio: tarjeta.horaInicio,
    horaTermino: tarjeta.horaTermino,
    nomenclatura: tarjeta.nomenclatura,
    lugar: tarjeta.lugar,
    primerRespondiente: tarjeta.primerRespondiente,
    primerRespondienteGrado: tarjeta.primerRespondienteGrado,
    primerRespondienteAcompanantesCantidad:
      tarjeta.primerRespondienteAcompanantesCantidad,
    primerRespondienteUnidad: tarjeta.primerRespondienteUnidad,
    causalidad: tarjeta.causalidad,
    resultados: tarjeta.resultados,
    elaboraGrado: tarjeta.elaboraGrado,
    elaboraNombre: tarjeta.elaboraNombre,
    elaboraAdscripcion: tarjeta.elaboraAdscripcion,
    ownerUserId: tarjeta.ownerUserId,
    createdAt: tarjeta.createdAt,
    updatedAt: tarjeta.updatedAt,
    vehiculos: tarjeta.vehiculos.map((vehiculo) => ({
      numeroVehiculo: vehiculo.numeroVehiculo,
      claseVehiculo: vehiculo.claseVehiculo,
      marca: vehiculo.marca,
      tipo: vehiculo.tipo,
      color: vehiculo.color,
      placas: vehiculo.placas,
      estadoPlacas: vehiculo.estadoPlacas,
      modelo: vehiculo.modelo,
      numeroSerie: vehiculo.numeroSerie,
      conductorNombre: vehiculo.conductorNombre,
      conductorEdad: vehiculo.conductorEdad,
      estadoClinico: vehiculo.estadoClinico,
      danos: vehiculo.danos,
      estimadoDanos: vehiculo.estimadoDanos,
      aseguradora: vehiculo.aseguradora,
      domicilio: vehiculo.domicilio,
      propietarioNombre: vehiculo.propietarioNombre,
      propietarioEdad: vehiculo.propietarioEdad,
      causalidad: vehiculo.causalidad ?? null,
      conductorSexo: vehiculo.conductorSexo ?? null,
      servicio: vehiculo.servicio ?? null,
      sitioRazonSocial: vehiculo.sitioRazonSocial ?? null,
    })),
    tipoAccidente: tarjeta.tipoAccidente ?? null,
    magnitudAccidente: tarjeta.magnitudAccidente ?? null,
    personasInvolucradas: tarjeta.personasInvolucradas ?? null,
    muertos: tarjeta.muertos ?? null,
    heridos: tarjeta.heridos ?? null,
    ilesos: tarjeta.ilesos ?? null,
    tipoAcuerdo: tarjeta.tipoAcuerdo ?? null,
    motivoPuestaMp: tarjeta.motivoPuestaMp ?? null,
    observaciones: tarjeta.observaciones ?? null,
    turno: tarjeta.turno ?? null,
    unidad: tarjeta.unidad ?? null,
  };
}
