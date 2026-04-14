# Checklist de regresion funcional - Novedades

Objetivo: validar rapidamente que NovedadesPage mantiene comportamiento estable despues de cambios en frontend.

## 1) Carga inicial
- Accion: abrir `/novedades` con sesion valida y esperar que termine la carga.
- Resultado esperado: aparece la tabla, se muestra conteo de tarjetas visibles y desaparece "Cargando tarjetas desde el backend...".
- Sintoma de regresion: spinner infinito, error de carga sin causa de red, tabla vacia con backend respondiendo.

## 2) Render de columnas visibles
- Accion: inspeccionar encabezados de tabla al cargar.
- Resultado esperado: columnas exactas `ID`, `Tarjeta informativa`, `Fecha`, `Hora`, `Tipo`, `Lugar`, `Estado`, `Unidad`, `Observaciones`.
- Sintoma de regresion: aparece `Sector`, falta alguna columna, o cambia el orden de columnas.

## 3) Busqueda libre
- Accion: buscar un valor visible de `Tarjeta informativa`, luego de `Lugar`, luego de `Unidad`.
- Resultado esperado: filtra correctamente por coincidencia de texto y actualiza conteo visible.
- Sintoma de regresion: no filtra por campos visibles o filtra por campos legacy no visibles (ej. placas/conductor/sector).

## 4) Filtros de fecha
- Accion: aplicar `dateFrom` y `dateTo` con un rango conocido; luego limpiar filtros.
- Resultado esperado: quedan solo filas dentro del rango de `Fecha`; al limpiar, se restablece listado completo.
- Sintoma de regresion: incluye filas fuera de rango, excluye filas validas, o no restablece al limpiar.

## 5) Ordenamiento
- Accion: con filtros vacios, revisar primeras filas por `Fecha` y `Hora`.
- Resultado esperado: orden descendente consistente por fecha/hora; en empate, comportamiento estable por `cardId`.
- Sintoma de regresion: saltos de orden entre renders sin cambios de datos o mezcla asc/desc.

## 6) Estado derivado
- Accion: ubicar filas con combinaciones de `MUERTOS/HERIDOS` y revisar badge en columna `Estado`.
- Resultado esperado: `Critico` si MUERTOS > 0; `Lesionados` si MUERTOS = 0 y HERIDOS > 0; `Solo danos` en otro caso.
- Sintoma de regresion: etiqueta o color incorrecto para los valores de la fila.

## 7) Realtime websocket
- Accion: dejar `/novedades` abierta y crear/actualizar una tarjeta desde otro flujo/cliente.
- Resultado esperado: la fila se agrega o actualiza sin recargar y respeta filtros/orden actuales.
- Sintoma de regresion: no aparece cambio en vivo, aparece duplicada, o aparece pero fuera del criterio vigente.

## 8) Navegacion a detalle
- Accion: hacer click en una fila de la tabla.
- Resultado esperado: navega a `/tarjetas/{id}` correcto para esa fila.
- Sintoma de regresion: ruta incorrecta, sin navegacion, o detalle de otra tarjeta.

## 9) Warnings dev del pipeline
- Accion: en entorno dev, abrir consola mientras se usa `/novedades`.
- Resultado esperado: sin warnings en flujo normal; solo warnings `[NovedadesRow] ...` si llega dato inconsistente.
- Sintoma de regresion: warnings constantes con datos validos o ausencia total de warnings ante payload roto conocido.

## Cierre rapido de validacion
Se considera validacion aprobada cuando los 9 puntos pasan sin sintomas de regresion.
