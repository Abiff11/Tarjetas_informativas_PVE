import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsInt,
  IsMilitaryTime,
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
    example: '08:30:00',
    description: 'Hora de inicio del incidente',
  })
  @IsMilitaryTime()
  horaInicio: string;

  @ApiPropertyOptional({ example: '10:45:00' })
  @IsOptional()
  @IsMilitaryTime()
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
    description: 'Nombre del primer respondiente',
  })
  @IsString()
  @IsNotEmpty()
  primerRespondienteNombre: string;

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

  @ApiProperty({
    example: 'Colision entre dos vehiculos',
    description: 'Causalidad del incidente',
  })
  @IsString()
  @IsNotEmpty()
  causalidad: string;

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
    description: 'Nombre de quien elabora la tarjeta',
  })
  @IsString()
  @IsNotEmpty()
  elaboraNombre: string;

  @ApiPropertyOptional({ example: 'Direccion de Vialidad' })
  @IsOptional()
  @IsString()
  elaboraAdscripcion?: string;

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
