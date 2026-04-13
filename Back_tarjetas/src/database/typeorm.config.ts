import { join } from 'node:path';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { DataSourceOptions } from 'typeorm';
import { TarjetaInformativa } from '../tarjetas/entities/tarjeta-informativa.entity';
import { TarjetaVehiculo } from '../tarjetas/entities/tarjeta-vehiculo.entity';
import { User } from '../users/entities/user.entity';

export const databaseEntities = [TarjetaInformativa, TarjetaVehiculo, User];

type EnvValue = string | number | boolean | undefined;
type EnvValueReader = (name: string) => EnvValue;

function normalizeEnvValue(value: EnvValue): string | null {
  if (value === undefined) {
    return null;
  }

  if (typeof value === 'string') {
    const trimmedValue = value.trim();

    return trimmedValue ? trimmedValue : null;
  }

  return String(value);
}

function getRequiredEnvVar(name: string, readEnvValue: EnvValueReader): string {
  const value = normalizeEnvValue(readEnvValue(name));

  if (!value) {
    throw new Error(
      `Missing required environment variable "${name}" for PostgreSQL configuration.`,
    );
  }

  return value;
}

function getOptionalEnvVar(name: string, readEnvValue: EnvValueReader): string | null {
  return normalizeEnvValue(readEnvValue(name));
}

function getNumericEnvVar(
  name: string,
  defaultValue: number,
  readEnvValue: EnvValueReader,
): number {
  const rawValue = normalizeEnvValue(readEnvValue(name));

  if (!rawValue) {
    return defaultValue;
  }

  const parsedValue = Number.parseInt(rawValue, 10);

  if (Number.isNaN(parsedValue)) {
    throw new Error(
      `Environment variable "${name}" must be a valid integer, received "${rawValue}".`,
    );
  }

  return parsedValue;
}

function getBooleanEnvVar(
  name: string,
  defaultValue: boolean,
  readEnvValue: EnvValueReader,
): boolean {
  const rawValue = normalizeEnvValue(readEnvValue(name));

  if (!rawValue) {
    return defaultValue;
  }

  return rawValue.toLowerCase() === 'true';
}

function buildDatabaseOptions(readEnvValue: EnvValueReader): DataSourceOptions {
  const sslEnabled = getBooleanEnvVar('DB_SSL', false, readEnvValue);
  const schema = getOptionalEnvVar('DB_SCHEMA', readEnvValue);

  return {
    type: 'postgres',
    host: getRequiredEnvVar('DB_HOST', readEnvValue),
    port: getNumericEnvVar('DB_PORT', 5432, readEnvValue),
    username: getRequiredEnvVar('DB_USERNAME', readEnvValue),
    password: getRequiredEnvVar('DB_PASSWORD', readEnvValue),
    database: getRequiredEnvVar('DB_NAME', readEnvValue),
    schema: schema ?? undefined,
    entities: databaseEntities,
    migrations: [join(__dirname, 'migrations', '*.{ts,js}')],
    migrationsTableName: 'typeorm_migrations',
    synchronize: true,
    ssl: sslEnabled ? { rejectUnauthorized: false } : false,
    dropSchema: false,
  };
}

export function createDatabaseOptions(): DataSourceOptions {
  return buildDatabaseOptions((name) => process.env[name]);
}

export function createTypeOrmModuleOptions(
  configService: ConfigService,
): TypeOrmModuleOptions {
  return buildDatabaseOptions((name) => configService.get<string>(name));
}
