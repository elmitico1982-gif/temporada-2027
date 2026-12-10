# AFF · Temporada 2027 — estado v79 (punto de partida para Nutrición)

Versión actual de la app: **v79** = planificador v78 + core v79. Resto de módulos sin cambios desde v69.

## Archivos que se suben a GitHub (nombres tal cual, sin editar)
1. `index.html` (ya apunta a `aff-core.js?v=79` y `aff-planificador.js?v=78`)
2. `sw.js` (VERSION `aff-v79`)
3. `aff-core.js`
4. `aff-planificador.js`

No cambian y ya están en GitHub: `aff.css`, `aff-base.js`, `aff-nutricion.js`, `aff-alimentos.js`, `aff-extras.js`, `manifest.webmanifest`, iconos.

## Reglas de entrega
- Cada cambio: HTML de archivo único + el/los `.js` modificados + `sw.js` actualizado.
- Si se cambia un módulo, subir su `?v=` en `index.html` y en `sw.js` (`V` compartido, `VC` core, `VP` planificador).
- Planificador: ENGINE=53. No cambiarlo en cambios solo de interfaz (archivaría los ciclos guardados).
- No actualizar `03_Historial_entrenamiento.md` hasta cerrar un ciclo.
- Entorno sin red: no se pueden instalar paquetes.

## Cambios de v76–v79
- v76: panel único «Acciones del ciclo», PDF del ciclo, tiles tipo CTL/ATL/TSB.
- v77: «Ver detalles» en Lectura de carga, Controles adaptativos y Auditoría; texto Workout Builder de Intervals por sesión con botón Copiar; eliminada «Periodización de temporada».
- v78: tiles de Auditoría y Transición, una semana por vista con flechas, tiles de temporada renombrados.
- v79: las alertas de la campana llevan al lugar donde se resuelven (Settings).
