import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { IsLatitude, IsLongitude } from 'class-validator';

export class ReverseGeocodeQueryDto {
  @ApiProperty({
    example: 17.0731845,
    description: 'Latitud del punto seleccionado en el mapa',
  })
  @Type(() => Number)
  @IsLatitude()
  lat: number;

  @ApiProperty({
    example: -96.7265889,
    description: 'Longitud del punto seleccionado en el mapa',
  })
  @Type(() => Number)
  @IsLongitude()
  lng: number;
}
