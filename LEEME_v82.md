# v82 · Sodio por calor, productos extra, pastillas de sales y copiar pauta

Solo cambia `aff-avit.js` (v81 → v82); `index.html` y `sw.js` suben el número de versión (`aff-v96`, `VA=?v=82`). `aff-core.js` no se modifica.

- **Sodio por calor (sin selector):** Fresco 400, Templado 550, Caluroso 800 mg Na/h (estimaciones, sin test de sudor). El deslizador de sodio se oculta; el valor se muestra junto a «Calor». En el modo automático es un texto fijo.
- **Alarma de sodio:** si los productos no llegan, avisa de los mg que faltan, desde qué minuto el déficit supera 150 mg y el déficit por hora. No se fuerza más Evolytes (máx. 0,6 g/100 ml con CH).
- **Productos extra** (panel desplegable, ambos modos): tipo (gel/masticable, sólido blando o pastilla de sales), g CH/unidad, unidades; ratio, sodio y fecha límite opcionales. Se usan cuando encajan igual o mejor que los habituales, en unidades completas. Se guardan en `S.extras` (clave `avit`, ya incluida en la copia de seguridad).
- **Pastillas de sales:** sin CH, sodio por unidad obligatorio, indivisibles. Se colocan en la cronología solo donde falta sodio (hasta las unidades disponibles). Aparecen en checklist y «Copiar pauta».
- **Copiar pauta:** botón bajo la cronología de cada modo.
- **Automático:** por defecto recarga de agua cada 60 min y sodio según calor; la comprobación de sodio es un aviso (⚠️), no invalida el plan.
- Corrige «porciónes» → «porciones» y compacta la cronología en móvil.

Comprobado en sandbox (144 combinaciones, CH/Na/líquido de la cronología = pauta). No probado aún en la app completa ni en móvil real.

## Archivos a subir a GitHub (mismos nombres)
`index.html`, `sw.js`, `aff-avit.js`
