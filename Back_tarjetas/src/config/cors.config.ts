import { ConfigService } from '@nestjs/config';
import { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';

type CorsOriginOption = CorsOptions['origin'];

function getConfiguredOrigins(configService: ConfigService): string[] {
  const rawOrigins = configService.get<string>('CORS_ORIGINS') ?? '';

  return rawOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);
}

function resolveCorsOrigin(configService: ConfigService): CorsOriginOption {
  const origins = getConfiguredOrigins(configService);

  if (origins.length === 0) {
    return true;
  }

  return origins;
}

export function buildHttpCorsOptions(
  configService: ConfigService,
): CorsOptions {
  return {
    origin: resolveCorsOrigin(configService),
    credentials: true,
  };
}

export function buildSocketCorsOptions(configService: ConfigService) {
  return {
    origin: resolveCorsOrigin(configService),
    credentials: true,
  };
}
