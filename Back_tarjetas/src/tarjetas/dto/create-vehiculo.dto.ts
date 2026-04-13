import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsNumberString,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CreateVehiculoDto {
  @ApiProperty({
    example: 1,
    description: 'Numero secuencial del vehiculo en la tarjeta',
  })
  @Type(() => Number)
  @IsPositive()
  @IsInt()
  numeroVehiculo: number;

  @ApiProperty({
    example: 'Automovil',
    description: 'Clase del vehiculo',
  })
  @IsString()
  @IsNotEmpty()
  claseVehiculo: string;

  @ApiProperty({ example: 'Toyota', description: 'Marca del vehiculo' })
  @IsString()
  @IsNotEmpty()
  marca: string;

  @ApiProperty({ example: 'Sedan', description: 'Tipo de vehiculo' })
  @IsString()
  @IsNotEmpty()
  tipo: string;

  @ApiProperty({ example: 'Rojo', description: 'Color del vehiculo' })
  @IsString()
  @IsNotEmpty()
  color: string;

  @ApiPropertyOptional({ example: 'XYZ-1234' })
  @IsOptional()
  @IsString()
  placas?: string;

  @ApiPropertyOptional({ example: 'Ciudad de Mexico' })
  @IsOptional()
  @IsString()
  estadoPlacas?: string;

  @ApiPropertyOptional({ example: 2023 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  @Max(2100)
  modelo?: number;

  @ApiPropertyOptional({ example: '1HGBH41JXMN109186' })
  @IsOptional()
  @IsString()
  numeroSerie?: string;

  @ApiPropertyOptional({ example: 'Juan Perez' })
  @IsOptional()
  @IsString()
  conductorNombre?: string;

  @ApiPropertyOptional({ example: 35 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(120)
  conductorEdad?: number;

  @ApiPropertyOptional({ example: 'Sin lesiones' })
  @IsOptional()
  @IsString()
  estadoClinico?: string;

  @ApiPropertyOptional({ example: 'Dano en bumper frontal' })
  @IsOptional()
  @IsString()
  danos?: string;

  @ApiPropertyOptional({ example: '15000.00' })
  @IsOptional()
  @IsNumberString()
  estimadoDanos?: string;

  @ApiPropertyOptional({ example: 'Seguros ABC' })
  @IsOptional()
  @IsString()
  aseguradora?: string;

  @ApiPropertyOptional({ example: 'Av. Principal 123' })
  @IsOptional()
  @IsString()
  domicilio?: string;

  @ApiPropertyOptional({ example: 'Maria Lopez' })
  @IsOptional()
  @IsString()
  propietarioNombre?: string;

  @ApiPropertyOptional({ example: 40 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(120)
  propietarioEdad?: number;

  @ApiProperty({
    example: 'No guardar la distancia de seguridad',
    description: 'Causalidad atribuida al vehiculo dentro del formato',
  })
  @IsString()
  @IsNotEmpty()
  causalidad: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  conductorSexo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  servicio?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sitioRazonSocial?: string;
}
