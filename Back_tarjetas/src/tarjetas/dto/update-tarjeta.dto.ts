import { Type } from 'class-transformer';
import { PartialType } from '@nestjs/mapped-types';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { ArrayMinSize, IsArray, IsOptional, ValidateNested } from 'class-validator';
import { CreateTarjetaDto } from './create-tarjeta.dto';
import { CreateVehiculoDto } from './create-vehiculo.dto';

export class UpdateTarjetaDto extends PartialType(CreateTarjetaDto) {
  @ApiPropertyOptional({
    type: [CreateVehiculoDto],
    description: 'Lista de vehiculos involucrados',
  })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateVehiculoDto)
  vehiculos?: CreateVehiculoDto[];
}
