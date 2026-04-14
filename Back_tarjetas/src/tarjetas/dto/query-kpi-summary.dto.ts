import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString } from 'class-validator';

export class QueryKpiSummaryDto {
  @ApiPropertyOptional({
    description: 'Fecha de inicio del rango para KPIs (YYYY-MM-DD)',
    example: '2026-01-01',
  })
  @IsOptional()
  @IsDateString()
  fechaDesde?: string;

  @ApiPropertyOptional({
    description: 'Fecha de fin del rango para KPIs (YYYY-MM-DD)',
    example: '2026-01-31',
  })
  @IsOptional()
  @IsDateString()
  fechaHasta?: string;

  @ApiPropertyOptional({
    description: 'Filtro exacto por sector',
    example: 'Sector Centro',
  })
  @IsOptional()
  @IsString()
  sector?: string;

  @ApiPropertyOptional({
    description: 'Filtro exacto por tipo de accidente',
    example: 'Choque por alcance',
  })
  @IsOptional()
  @IsString()
  tipoAccidente?: string;
}
