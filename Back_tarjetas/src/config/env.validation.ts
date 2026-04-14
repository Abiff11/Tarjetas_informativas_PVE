// This schema validates database and JWT settings early so the server fails fast
// before any module starts with incomplete infrastructure or authentication config.
import * as Joi from 'joi';

export const envValidationSchema = Joi.object({
  HOST: Joi.string().trim().default('localhost'),
  PORT: Joi.number().port().default(3000),
  DB_HOST: Joi.string().hostname().required(),
  DB_PORT: Joi.number().port().default(5432),
  DB_USERNAME: Joi.string().required(),
  DB_PASSWORD: Joi.string().allow('').required(),
  DB_NAME: Joi.string().required(),
  DB_SCHEMA: Joi.string().default('public'),
  DB_SSL: Joi.boolean().truthy('true').falsy('false').default(false),
  CORS_ORIGINS: Joi.string().allow('').default(''),
  JWT_SECRET: Joi.string().min(16).required(),
  JWT_EXPIRES_IN: Joi.alternatives()
    .try(Joi.number().integer().positive(), Joi.string().trim().min(1))
    .required(),
  GEOCODING_PROVIDER: Joi.string()
    .trim()
    .valid('nominatim')
    .default('nominatim'),
  GEOCODING_TIMEOUT_MS: Joi.number().integer().min(1000).default(5000),
  GEOCODING_NOMINATIM_BASE_URL: Joi.string()
    .trim()
    .uri({ scheme: ['http', 'https'] })
    .default('https://nominatim.openstreetmap.org'),
  GEOCODING_USER_AGENT: Joi.string()
    .trim()
    .default('back-tarjetas/1.0'),
  GEOCODING_CONTACT_EMAIL: Joi.string().trim().email().allow('').default(''),
}).unknown(true);
