# Bloque 3 - Pruebas manuales

## Objetivo

Validar el CRUD REST del modulo `tarjetas`, la autorizacion por rol y el borrado logico.

## Prerrequisitos

- Backend levantado con `npm run start:dev`
- Base de datos PostgreSQL disponible
- Variables de entorno configuradas
- Ejecutar `npm run seed:users`
- Tener disponible el valor configurado en `SEED_DEFAULT_PASSWORD` o en las passwords por rol del seed

## Usuarios del seed para pruebas

Si no configuraste usernames personalizados en el seed, estos son los usuarios que quedan disponibles:

- Usuario `OFICIAL`: `oficial.ana.salgado`
- Usuario `CONSULTA`: `consulta.mariana.ruiz`

Si definiste `SEED_OFICIAL_1_USERNAME` o `SEED_CONSULTA_1_USERNAME`, usa esos valores en lugar de los defaults.

## Archivos modificados en Bloque 3

- `src/tarjetas/dto/create-tarjeta.dto.ts`
- `src/tarjetas/dto/create-vehiculo.dto.ts`
- `src/tarjetas/dto/update-tarjeta.dto.ts`
- `src/tarjetas/dto/query-tarjetas.dto.ts`
- `src/tarjetas/tarjetas.service.ts`
- `src/tarjetas/tarjetas.controller.ts`

## Endpoints a probar

- `POST /auth/login`
- `GET /auth/me`
- `POST /tarjetas`
- `GET /tarjetas`
- `GET /tarjetas/:id`
- `PATCH /tarjetas/:id`
- `DELETE /tarjetas/:id`

## Flujo recomendado

1. Ejecutar `npm run seed:users`
2. Iniciar sesion como `oficial.ana.salgado` y guardar el `accessToken`
3. Iniciar sesion como `consulta.mariana.ruiz` y guardar el `accessToken`
4. Crear una tarjeta con `oficial`
5. Listar tarjetas con `oficial`
6. Consultar detalle con `oficial`
7. Actualizar la tarjeta con `oficial`
8. Validar lectura con `consulta`
9. Probar restricciones de rol con `consulta`
10. Eliminar logicamente con `oficial`
11. Verificar que `GET /tarjetas` y `GET /tarjetas/:id` ya no devuelven la tarjeta eliminada

## Login de referencia

### POST /auth/login como OFICIAL

```json
{
  "username": "oficial.ana.salgado",
  "password": "<valor configurado en SEED_DEFAULT_PASSWORD o SEED_OFICIAL_PASSWORD>"
}
```

### POST /auth/login como CONSULTA

```json
{
  "username": "consulta.mariana.ruiz",
  "password": "<valor configurado en SEED_DEFAULT_PASSWORD o SEED_CONSULTA_PASSWORD>"
}
```

Respuesta esperada en ambos casos:

- `200 OK`
- body con `accessToken`
- body con `user.rol`

## Verificacion inicial del seed

Antes del CRUD, conviene validar:

- `POST /auth/login` con `oficial.ana.salgado` responde `200 OK`
- `POST /auth/login` con `consulta.mariana.ruiz` responde `200 OK`
- `GET /auth/me` con token de `oficial.ana.salgado` devuelve `rol: "oficial"`
- `GET /auth/me` con token de `consulta.mariana.ruiz` devuelve `rol: "consulta"`

## Payload minimo valido para crear tarjeta

### POST /tarjetas

```json
{
  "sector": "Zona Norte",
  "fecha": "2026-04-10",
  "horaInicio": "08:30:00",
  "horaTermino": "09:15:00",
  "nomenclatura": "TI-2026-0001",
  "lugar": "Carretera Mexico-Toluca km 25",
  "primerRespondienteNombre": "Jose Garcia Martinez",
  "causalidad": "Colision entre dos vehiculos",
  "elaboraNombre": "Carlos Rodriguez Lopez",
  "vehiculos": [
    {
      "numeroVehiculo": 1,
      "claseVehiculo": "Automovil",
      "marca": "Toyota",
      "tipo": "Sedan",
      "color": "Rojo"
    }
  ]
}
```

Headers:

- `Authorization: Bearer <token-oficial>`

Respuesta esperada:

- `201 Created`
- body con `id`
- body con `vehiculos`

## Casos de lectura

### GET /tarjetas?page=1&limit=10

Headers:

- `Authorization: Bearer <token-oficial>`

Respuesta esperada:

- `200 OK`
- body con `data`
- body con `meta.total`
- body con `meta.page`
- body con `meta.limit`

### GET /tarjetas/:id

Headers:

- `Authorization: Bearer <token-oficial>`

Respuesta esperada:

- `200 OK`
- body con `id` correcto
- body con `vehiculos` ordenados por `numeroVehiculo`

## Caso de actualizacion

### PATCH /tarjetas/:id

```json
{
  "horaTermino": "10:00:00",
  "resultados": "Sin lesionados, solo danos materiales",
  "vehiculos": [
    {
      "numeroVehiculo": 1,
      "claseVehiculo": "Automovil",
      "marca": "Toyota",
      "tipo": "Sedan",
      "color": "Rojo",
      "placas": "XYZ-1234",
      "conductorNombre": "Juan Perez"
    },
    {
      "numeroVehiculo": 2,
      "claseVehiculo": "Motocicleta",
      "marca": "Honda",
      "tipo": "Scooter",
      "color": "Negro"
    }
  ]
}
```

Headers:

- `Authorization: Bearer <token-oficial>`

Respuesta esperada:

- `200 OK`
- body con `resultados`
- body con `vehiculos.length = 2`

## Casos de autorizacion por rol

### CONSULTA puede leer

- `GET /tarjetas` con `token-consulta` debe responder `200 OK`
- `GET /tarjetas/:id` con `token-consulta` debe responder `200 OK`

### CONSULTA no puede escribir

- `POST /tarjetas` con `token-consulta` debe responder `403 Forbidden`
- `PATCH /tarjetas/:id` con `token-consulta` debe responder `403 Forbidden`
- `DELETE /tarjetas/:id` con `token-consulta` debe responder `403 Forbidden`

## Casos de error esperados

### 400 por payload invalido

Probar cualquiera de estos casos:

- `horaInicio: "8:30"` en lugar de `08:30:00`
- `vehiculos: []`
- `primerRespondienteAcompanantesCantidad: -1`
- dos vehiculos con el mismo `numeroVehiculo`
- dos vehiculos con el mismo `numeroSerie`

Respuesta esperada:

- `400 Bad Request`

### 404 por recurso inexistente

Probar:

- `GET /tarjetas/00000000-0000-0000-0000-000000000000`
- `PATCH /tarjetas/00000000-0000-0000-0000-000000000000`
- `DELETE /tarjetas/00000000-0000-0000-0000-000000000000`

Respuesta esperada:

- `404 Not Found`

### 401 por falta de token

Probar:

- cualquier endpoint de `tarjetas` sin `Authorization`

Respuesta esperada:

- `401 Unauthorized`

### 401 por credenciales invalidas

Probar:

- `POST /auth/login` con `oficial.seed` y una password incorrecta

Respuesta esperada:

- `401 Unauthorized`

## Prueba de borrado logico

### DELETE /tarjetas/:id

Headers:

- `Authorization: Bearer <token-oficial>`

Respuesta esperada:

- `200 OK`
- body con mensaje de eliminacion logica

## Validaciones posteriores al borrado logico

Despues del `DELETE`, probar lo siguiente con el mismo `id`:

- `GET /tarjetas/:id` debe responder `404 Not Found`
- `PATCH /tarjetas/:id` debe responder `404 Not Found`
- `DELETE /tarjetas/:id` debe responder `404 Not Found`
- `GET /tarjetas?page=1&limit=10` no debe incluir el `id` eliminado

## Verificacion en Swagger

- Abrir `/api/docs`
- Ejecutar `POST /auth/login` con `oficial.seed`
- Copiar `accessToken`
- Autorizar con el esquema bearer `jwt-auth`
- Ejecutar los endpoints de `tarjetas`

## Notas

- El CRUD de `tarjetas` trabaja con borrado logico en tarjeta e hijos `vehiculos`.
- `GET /tarjetas` y `GET /tarjetas/:id` excluyen registros con `deleted_at`.
- Si se reutiliza una base creada solo con migracion antigua y sin `synchronize`, revisar la existencia de la columna `deleted_at`.
