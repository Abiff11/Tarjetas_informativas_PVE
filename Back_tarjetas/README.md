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

El seed actual maneja:

- `grado`
- `nombre`
- `apellidoPaterno`
- `apellidoMaterno`
- `username`
- `password`

Los grados por defecto siguen la jerarquia policial de Oaxaca usada por el seed:

- Escala basica: `Policia`, `Policia Tercero`, `Policia Segundo`, `Policia Primero`
- Oficiales: `Suboficial`, `Oficial`, `Subinspector`
- Inspectores: `Inspector`, `Inspector Jefe`, `Inspector General`
- Comisarios: `Comisario`, `Comisario Jefe`, `Comisario General`

Opcionalmente puedes sobreescribir grado, nombres separados, usernames y passwords por usuario:

```bash
SEED_OFICIAL_1_GRADO=Policia Primero
SEED_OFICIAL_1_NOMBRE=Ana Lucia
SEED_OFICIAL_1_APELLIDO_PATERNO=Salgado
SEED_OFICIAL_1_APELLIDO_MATERNO=Romero
SEED_OFICIAL_1_USERNAME=oficial.ana.salgado
SEED_OFICIAL_1_PASSWORD=tu_password_oficial_1

SEED_CONSULTA_1_GRADO=Policia
SEED_CONSULTA_1_NOMBRE=Mariana Fernanda
SEED_CONSULTA_1_APELLIDO_PATERNO=Ruiz
SEED_CONSULTA_1_APELLIDO_MATERNO=Lopez
SEED_CONSULTA_1_USERNAME=consulta.mariana.ruiz
SEED_CONSULTA_1_PASSWORD=tu_password_consulta_1
```

Revisa [Back_tarjetas/.env.example](/c:/Users/PVE-21/Desktop/Desarrollo/Tarjetas_informativas_PVE/Back_tarjetas/.env.example:1) para ver el contrato completo de variables soportadas por el seed.

## Seed de tarjetas

Para cargar tarjetas de ejemplo con nomenclatura consecutiva desde `001/<anio actual>`:

```bash
npm run seed:tarjetas
```

Este seed limpia `tarjetas_informativas` y `tarjeta_vehiculos` antes de insertar los fixtures, para garantizar que la secuencia sembrada siempre empiece en `001/<anio actual>`.

## Documentacion del Bloque 3

- Guia de pruebas manuales: `docs/bloque-3-pruebas-manuales.md`

## Notas

- El backend usa una sola migracion base y `migrationsRun: true` para reconstruir el esquema actual al iniciar.
- Si ya tenias una base previa con historial de migraciones viejo, elimina la base o limpia `typeorm_migrations` antes de arrancar de nuevo.
- Swagger esta disponible en `/api/docs`.
