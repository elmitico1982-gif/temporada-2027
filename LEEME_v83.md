# v83 · Calendario: las planificadas borradas en Intervals también se borran en la web

## Causa
`aff-core.js` fusiona el archivo de calendario por rango de fechas (`desde`–`hasta`; si faltan, de la primera a la última fecha del archivo) y conserva lo que queda fuera. Una sesión planificada borrada en Intervals ya no viene en el archivo, pero si su fecha caía después del rango la copia antigua seguía en la web. Las modificadas sí se actualizaban porque estaban dentro del rango.

## Cambio
Archivo nuevo `aff-calfix.js` (envuelve `loadFile` desde fuera; `aff-core.js` no se toca):
- Las **planificadas** se sustituyen desde la fecha inicial del archivo en adelante: lo posterior al final del rango que no venga en el archivo se elimina.
- Solo se aplica si el archivo trae la lista `planificadas` (aunque esté vacía). Sin esa clave, el plan no se toca.
- Si el archivo trae planificadas posteriores a `hasta`, el rango se amplía para no descartarlas.
- Las **actividades realizadas** siguen fusionándose por rango, sin cambios.
- Lo anterior a la fecha inicial se conserva (historial).
- Al eliminar, el mensaje de Settings añade «N planificadas antiguas posteriores eliminadas (ya no están en Intervals)».

Consecuencia: el archivo de calendario debe llevar **todo** el plan futuro vigente. Si se genera con una ventana corta, lo planificado más allá de esa ventana desaparece de la web hasta la siguiente carga.

## Archivos a subir a GitHub (mismos nombres)
- `aff-calfix.js` (**nuevo**, `?v=83`)
- `index.html` (añade `<script src="aff-calfix.js?v=83">` justo después de `aff-core.js`)
- `sw.js` (`aff-v97`, añade `aff-calfix.js` a la caché)

`aff-core.js`, `aff-avit.js` y `aff-planificador.js` no cambian.

## Pruebas
Réplica de la rama «calendario» de `aff-core.js` en Node: borradas posteriores, `hasta` anterior a las planificadas, lista vacía, archivo sin clave `planificadas`, historial anterior a `desde`. Todos correctos. No probado aún en la app real.
