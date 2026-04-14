import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsInt,
  IsLatitude,
  IsLongitude,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CreateVehiculoDto } from './create-vehiculo.dto';

export class CreateTarjetaDto {
  @ApiProperty({
    example: 'Zona Norte',
    description: 'Sector de la tarjeta informativa',
  })
  @IsString()
  @IsNotEmpty()
  sector: string;

  @ApiProperty({
    example: '2024-01-15',
    description: 'Fecha del incidente',
  })
  @IsDateString()
  fecha: string;

  @ApiProperty({
    example: '8:30 PM',
    description: 'Hora de inicio del incidente en formato 12h o 24h',
  })
  @IsString()
  @IsNotEmpty()
  horaInicio: string;

  @ApiPropertyOptional({ example: '10:45 AM' })
  @IsOptional()
  @IsString()
  horaTermino?: string;

  @ApiPropertyOptional({
    example: '001/2026',
    description:
      'Identificador oficial de la tarjeta. Si no se envia, el backend lo genera en formato consecutivo/anio.',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  nomenclatura?: string;

  @ApiProperty({
    example: 'Carretera Mexico-Toluca km 25',
    description: 'Lugar del incidente',
  })
  @IsString()
  @IsNotEmpty()
  lugar: string;

  @ApiPropertyOptional({
    example: 17.0731845,
    description: 'Latitud seleccionada en el mapa del evento',
  })
  @IsOptional()
  @Type(() => Number)
  @IsLatitude()
  latitud?: number;

  @ApiPropertyOptional({
    example: -96.7265889,
    description: 'Longitud seleccionada en el mapa del evento',
  })
  @IsOptional()
  @Type(() => Number)
  @IsLongitude()
  longitud?: number;

  @ApiPropertyOptional({
    example: 'Av. Universidad 120, Centro, Oaxaca de Juarez, Oaxaca, 68000',
    description: 'Direccion completa devuelta por el proveedor de geocodificacion',
  })
  @IsOptional()
  @IsString()
  direccionCompleta?: string;

  @ApiPropertyOptional({ example: 'Av. Universidad' })
  @IsOptional()
  @IsString()
  calle?: string;

  @ApiPropertyOptional({ example: '120' })
  @IsOptional()
  @IsString()
  numeroExterior?: string;

  @ApiPropertyOptional({ example: 'Centro' })
  @IsOptional()
  @IsString()
  colonia?: string;

  @ApiPropertyOptional({ example: 'Oaxaca de Juarez' })
  @IsOptional()
  @IsString()
  municipio?: string;

  @ApiPropertyOptional({ example: 'Oaxaca' })
  @IsOptional()
  @IsString()
  estado?: string;

  @ApiPropertyOptional({ example: '68000' })
  @IsOptional()
  @IsString()
  codigoPostal?: string;

  @ApiPropertyOptional({
    example: 'Frente al acceso principal del mercado',
    description: 'Referencia operativa adicional capturada manualmente',
  })
  @IsOptional()
  @IsString()
  referencias?: string;

  @ApiPropertyOptional({ example: 'Oficial' })
  @IsOptional()
  @IsString()
  primerRespondienteGrado?: string;

  @ApiProperty({
    example: 'Jose Garcia Martinez',
    description: 'Nombre completo del primer respondiente',
  })
  @IsString()
  @IsNotEmpty()
  primerRespondiente: string;

  @ApiPropertyOptional({ example: 2 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  primerRespondienteAcompanantesCantidad?: number;

  @ApiPropertyOptional({ example: 'Unidad de Transito' })
  @IsOptional()
  @IsString()
  primerRespondienteUnidad?: string;

  @ApiPropertyOptional({
    example: 'Sin lesionados, solo danos materiales',
  })
  @IsOptional()
  @IsString()
  resultados?: string;

  @ApiPropertyOptional({ example: 'Inspector' })
  @IsOptional()
  @IsString()
  elaboraGrado?: string;

  @ApiProperty({
    example: 'Carlos Rodriguez Lopez',
    description: 'Nombre de quien elabora o firma la tarjeta',
  })
  @IsString()
  @IsNotEmpty()
  elaboraNombre: string;

  @ApiPropertyOptional({ example: 'Direccion de Vialidad' })
  @IsOptional()
  @IsString()
  elaboraAdscripcion?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  tipoAccidente?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  magnitudAccidente?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  personasInvolucradas?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  muertos?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  heridos?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  ilesos?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  tipoAcuerdo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  motivoPuestaMp?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  observaciones?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  turno?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  unidad?: string;

  @ApiProperty({
    type: [CreateVehiculoDto],
    description: 'Lista de vehiculos involucrados',
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateVehiculoDto)
  vehiculos: CreateVehiculoDto[];
}
