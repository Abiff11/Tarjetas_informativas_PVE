# Bloque 4 - Pruebas manuales WebSocket

## Objetivo

Validar la conexion autenticada al namespace `/tarjetas` y la emision de `tarjeta.created` y `tarjeta.updated` despues de operaciones REST exitosas.

## Prerrequisitos

- Backend levantado con `npm run start:dev`
- Base de datos PostgreSQL disponible
- Variables de entorno configuradas
- Ejecutar `npm run seed:users`
- Tener disponible el valor configurado en `SEED_DEFAULT_PASSWORD` o en las passwords por rol del seed
- Tener Postman con soporte para Socket.IO

## Usuarios del seed

Si no configuraste usernames personalizados en el seed:

- `OFICIAL`: `oficial.ana.salgado`
- `CONSULTA`: `consulta.mariana.ruiz`

## Paso 1. Obtener tokens JWT

### Token OFICIAL

`POST /auth/login`

```json
{
  "username": "oficial.ana.salgado",
  "password": "<valor configurado en SEED_DEFAULT_PASSWORD o SEED_OFICIAL_PASSWORD>"
}
```

### Token CONSULTA

`POST /auth/login`

```json
{
  "username": "consulta.mariana.ruiz",
  "password": "<valor configurado en SEED_DEFAULT_PASSWORD o SEED_CONSULTA_PASSWORD>"
}
```

Guardar ambos `accessToken`.

## Paso 2. Probar conexion sin token

1. Abrir una request Socket.IO en Postman
2. URL: `http://localhost:3000/tarjetas`
3. No enviar `auth.token`
4. Intentar conectar

Resultado esperado:

- La conexion debe fallar
- El cliente debe recibir un error de autenticacion

## Paso 3. Probar conexion con token invalido

1. Abrir otra request Socket.IO
2. URL: `http://localhost:3000/tarjetas`
3. En el handshake enviar:

```json
{
  "token": "Bearer token-invalido"
}
```

Resultado esperado:

- La conexion debe fallar
- El cliente debe recibir un error indicando token invalido o expirado

## Paso 4. Probar conexion con token OFICIAL valido

1. Abrir una request Socket.IO
2. URL: `http://localhost:3000/tarjetas`
3. En el handshake enviar:

```json
{
  "token": "Bearer <token-oficial>"
}
```

Resultado esperado:

- La conexion debe establecerse
- El backend debe registrar un log de conexion con `socketId`, `userId` y `rol`

## Paso 5. Probar conexion con token CONSULTA valido

Repetir el paso anterior con:

```json
{
  "token": "Bearer <token-consulta>"
}
```

Resultado esperado:

- La conexion debe establecerse
- El backend debe registrar un log de conexion con `rol=consulta`

## Paso 6. Escuchar eventos

Con la conexion Socket.IO ya abierta, suscribirse a estos eventos:

- `tarjeta.created`
- `tarjeta.updated`

## Paso 7. Crear tarjeta via REST y validar `tarjeta.created`

Ejecutar:

`POST /tarjetas`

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
      "color": "Rojo",
      "placas": "XYZ-1234"
    }
  ]
}
```

Headers:

- `Authorization: Bearer <token-oficial>`

Resultado esperado:

- `201 Created`
- El cliente Socket.IO recibe `tarjeta.created`
- El payload incluye solo `id`, `sector`, `fecha`, `horaInicio`, `horaTermino`, `nomenclatura`, `lugar`, `createdAt`, `updatedAt`, `vehiculos`
- Cada vehiculo incluye solo `numeroVehiculo`, `claseVehiculo`, `marca`, `tipo`, `color`, `placas`

Guardar el `id` de la tarjeta creada.

## Paso 8. Actualizar tarjeta via REST y validar `tarjeta.updated`

Ejecutar:

`PATCH /tarjetas/:id`

```json
{
  "horaTermino": "10:00:00",
  "vehiculos": [
    {
      "numeroVehiculo": 1,
      "claseVehiculo": "Automovil",
      "marca": "Toyota",
      "tipo": "Sedan",
      "color": "Rojo",
      "placas": "XYZ-1234"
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

Resultado esperado:

- `200 OK`
- El cliente Socket.IO recibe `tarjeta.updated`
- El payload mantiene exactamente el contrato del DTO realtime

## Paso 9. Validar que el flujo REST no se rompe sin clientes

1. Cerrar todas las conexiones Socket.IO
2. Ejecutar otro `POST /tarjetas` o `PATCH /tarjetas/:id`

Resultado esperado:

- La respuesta REST sigue siendo exitosa
- No debe haber errores por ausencia de clientes conectados

## Notas

- El namespace es exactamente `/tarjetas`
- El token en el handshake acepta `Bearer <jwt>` o `<jwt>`
- Solo usuarios con rol `oficial` o `consulta` pueden conectarse
- La emision ocurre despues de que la operacion se persiste correctamente
