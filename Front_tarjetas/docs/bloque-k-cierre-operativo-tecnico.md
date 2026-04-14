# Cierre operativo y técnico — Bloque K

## 1) Módulos principales del sistema
- **Autenticación y sesión**: login, persistencia de sesión y control de rutas protegidas por rol.
- **Flujo operativo de tarjetas**: captura (`/nueva-tarjeta`), seguimiento (`/mis-tarjetas`), consulta global (`/tarjetas-informativas`) y detalle (`/tarjetas/:id`).
- **Reportes**: `/reportes` con filtros, tabla operativa, descarga CSV y exportación XLSX.
- **KPIs ejecutivos**: `/kpis` desacoplado del flujo operativo, con métricas, comparativas y mapa de calor.

## 2) Roles y accesos finales (frontend)
- `oficial`: acceso a nueva tarjeta, mis tarjetas y detalle; sin acceso a reportes ni KPIs.
- `sup_peritos`: acceso a tarjetas informativas, reportes y detalle.
- `supervision`: acceso a tarjetas informativas, reportes, KPIs y detalle.
- `director_general`: acceso a KPIs; sin flujo operativo normal de tarjetas.

Base: `Front_tarjetas/src/auth/auth.constants.js`.

## 3) Flujo de alto nivel y endpoints consumidos
- Tarjetas paginadas: `GET /tarjetas?limit=&page=`.
- Detalle de tarjeta: `GET /tarjetas/:id`.
- Crear tarjeta: `POST /tarjetas`.
- Actualizar tarjeta: `PATCH /tarjetas/:id`.
- Geocodificación inversa: `GET /tarjetas/geocoding/reverse?lat=&lng=`.
- Resumen KPI: `GET /tarjetas/kpis/summary` (con filtros opcionales).

Base: `Front_tarjetas/src/tarjetas/tarjetas.api.js`.

## 4) Dependencias clave actuales
- `react`, `react-dom`, `react-router-dom`.
- `socket.io-client` para actualización en tiempo real de tarjetas.
- `leaflet` y `react-leaflet` para componente de mapa.
- `xlsx` para exportación formal XLSX en reportes.

Base: `Front_tarjetas/package.json`.

## 5) Notas de mantenimiento conocidas
- En reportes, CSV y XLSX deben seguir usando el mismo dataset filtrado visible (`reportRows`).
- La tabla de reportes usa doble scroll horizontal sincronizado (superior e inferior); cambios futuros en contenedores deben validar sincronización.
- Los labels institucionales se normalizaron en UI; mantener consistencia en nuevos textos (acentuación y terminología operativa).
- El mapper de novedades no se modificó funcionalmente en Bloque K.

## 6) Pendientes fuera de scope
- Optimización de tamaño de bundle frontend (advertencia de chunk grande en build).
- Estilizado institucional avanzado del XLSX (branding visual completo), más allá de estructura operativa.
- Documentación de backend más profunda (contratos DTO detallados): no está documentado aquí porque no fue necesario para el cierre de frontend.

## 7) Estado de cierre
- Bloque K enfocado en estabilización: consistencia de labels visibles, checklist de regresión reutilizable y documentación mínima operativa/técnica.
- No se agregaron funcionalidades nuevas ni cambios de permisos/lógica de negocio.
