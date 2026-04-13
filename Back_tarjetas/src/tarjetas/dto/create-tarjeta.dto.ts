import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsInt,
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

  @ApiProperty({
    example: 'TI-2024-001',
    description: 'Nomenclatura oficial de la tarjeta',
  })
  @IsString()
  @IsNotEmpty()
  nomenclatura: string;

  @ApiProperty({
    example: 'Carretera Mexico-Toluca km 25',
    description: 'Lugar del incidente',
  })
  @IsString()
  @IsNotEmpty()
  lugar: string;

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
