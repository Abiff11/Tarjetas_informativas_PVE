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
}

export class TarjetaRealtimePayloadDto {
  id: string;
  sector: string;
  fecha: string;
  horaInicio: string;
  horaTermino: string | null;
  nomenclatura: string;
  lugar: string;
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
    createdAt: tarjeta.createdAt,
    updatedAt: tarjeta.updatedAt,
    vehiculos: tarjeta.vehiculos.map((vehiculo) => ({
      numeroVehiculo: vehiculo.numeroVehiculo,
      claseVehiculo: vehiculo.claseVehiculo,
      marca: vehiculo.marca,
      tipo: vehiculo.tipo,
      color: vehiculo.color,
      placas: vehiculo.placas,
    })),
  };
}
