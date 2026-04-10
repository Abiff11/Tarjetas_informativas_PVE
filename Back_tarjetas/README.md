# Back Tarjetas

Backend NestJS para autenticacion JWT y CRUD REST de tarjetas informativas.

## Estado actual

- Bloque 1: entidades y esquema base de tarjetas informativas
- Bloque 2: autenticacion JWT, guards y roles `OFICIAL` y `CONSULTA`
- Bloque 3: CRUD REST de tarjetas con borrado logico y validacion

## Comandos

```bash
npm install
npm run start:dev
npm run build
```

## Seed de usuarios

Configura al menos una password de seed y luego ejecuta el script:

```bash
SEED_DEFAULT_PASSWORD=tu_password_seed
npm run seed:users
```

Opcionalmente puedes sobreescribir usernames, nombres completos y passwords por rol:

```bash
SEED_OFICIAL_USERNAME=oficial.turno1
SEED_OFICIAL_NOMBRE_COMPLETO=Oficial Turno 1
SEED_OFICIAL_PASSWORD=tu_password_oficial
SEED_CONSULTA_USERNAME=consulta.turno1
SEED_CONSULTA_NOMBRE_COMPLETO=Consulta Turno 1
SEED_CONSULTA_PASSWORD=tu_password_consulta
```

## Documentacion del Bloque 3

- Guia de pruebas manuales: `docs/bloque-3-pruebas-manuales.md`

## Notas

- El backend usa TypeORM con `synchronize: true` mientras el modelo sigue ajustandose.
- Swagger esta disponible en `/api/docs`.
