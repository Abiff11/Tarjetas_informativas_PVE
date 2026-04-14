# Checklist de regresión funcional final

Objetivo: validar manualmente el flujo completo por rol y detectar regresiones visibles/operativas antes de cierre.

## 1. Login por rol
- Acción: iniciar sesión con `oficial`, `sup_peritos`, `supervision` y `director_general`.
- Resultado esperado: acceso exitoso y redirección al home correspondiente por rol.
- Síntoma de regresión: redirección incorrecta, bloqueo sin motivo o acceso a vistas no permitidas.

## 2. Navegación y menú por rol
- Acción: revisar sidebar y rutas disponibles para cada rol.
- Resultado esperado: `oficial` ve flujo operativo; `sup_peritos/supervision` ven tarjetas informativas y reportes; `director_general` queda en KPIs sin flujo operativo de tarjetas.
- Síntoma de regresión: opciones de menú fuera de rol o rutas protegidas accesibles.

## 3. Captura de tarjeta (oficial)
- Acción: crear tarjeta con datos mínimos obligatorios y al menos un vehículo.
- Resultado esperado: guardado exitoso, nomenclatura asignada y retorno al flujo de tarjetas.
- Síntoma de regresión: validaciones no aplican, no guarda o nomenclatura vacía.

## 4. Completar tarjeta pendiente (oficial)
- Acción: abrir tarjeta pendiente y completar campos faltantes.
- Resultado esperado: permite completar solo cuando aplica y bloquea cuando ya no hay pendientes.
- Síntoma de regresión: permite completar tarjeta cerrada o bloquea tarjeta pendiente.

## 5. Detalle de tarjeta
- Acción: entrar al detalle desde listado y revisar secciones (resumen, personal, narrativa, vehículos).
- Resultado esperado: datos consistentes con tarjeta, botón de retorno correcto al origen.
- Síntoma de regresión: datos incompletos, retorno a ruta incorrecta o error en carga.

## 6. Reportes: filtros y tabla
- Acción: en `/reportes` aplicar `fecha desde/hasta`, `sector`, `tipo de accidente`; limpiar filtros.
- Resultado esperado: tabla y conteo responden al mismo filtro activo.
- Síntoma de regresión: resultados no cambian, conteo desalineado o filtros no limpian.

## 7. Reportes: visualización operativa
- Acción: verificar encabezado agrupado en dos filas con bloques de vehículos 1-3 y colores por bloque.
- Resultado esperado: generales + tres bloques de vehículo + cierre visibles sin encimado.
- Síntoma de regresión: columnas faltantes, grupos rotos o coloración incorrecta de encabezados.

## 8. Reportes: control de filas visibles
- Acción: cambiar selector `Mostrar filas` entre `10`, `50`, `100`.
- Resultado esperado: solo cambia la cantidad de filas renderizadas en pantalla.
- Síntoma de regresión: altera dataset filtrado, exportaciones o no respeta límite seleccionado.

## 9. Reportes: doble scroll horizontal
- Acción: desplazar horizontalmente con barra superior e inferior.
- Resultado esperado: ambas barras se mueven sincronizadas en paralelo.
- Síntoma de regresión: desfase entre barras, rebote o congelamiento de una de ellas.

## 10. Reportes: CSV
- Acción: descargar CSV con y sin filtros.
- Resultado esperado: archivo con dataset filtrado visible (mismo criterio de filtros).
- Síntoma de regresión: descarga vacía, columnas fuera de orden o datos no filtrados.

## 11. Reportes: XLSX
- Acción: descargar XLSX con y sin filtros.
- Resultado esperado: archivo `.xlsx` generado con estructura institucional implementada (encabezado agrupado y orden de columnas esperado).
- Síntoma de regresión: archivo corrupto, encabezados rotos o datos no filtrados.

## 12. KPIs: filtros y resumen
- Acción: en `/kpis` aplicar filtros y revisar métricas, mapa y paneles.
- Resultado esperado: todos los bloques ejecutivos responden al mismo filtro activo.
- Síntoma de regresión: métricas y mapa muestran contextos diferentes.

## 13. KPIs: mapa de calor
- Acción: validar hotspots, selección de incidente y leyenda.
- Resultado esperado: interacción estable, selección visible y sin errores de render.
- Síntoma de regresión: mapa vacío con datos disponibles, selección rota o leyenda inconsistente.

## 14. Estados vacíos y errores
- Acción: probar filtros que no devuelvan datos y simular error de carga.
- Resultado esperado: mensajes de vacío/error claros y consistentes.
- Síntoma de regresión: pantalla en blanco, mensajes técnicos o estado de carga infinito.
