# Puesta en marcha (unos 30-40 minutos, una sola vez)

Qué hace esto: cada hora, GitHub descarga tus datos de Intervals.icu, genera los
4 archivos que ya usa tu web (temporada, bienestar, rendimiento, calendario) y la
web los carga sola al abrirse. No hay que subir nada a mano.

## 1. Cuenta y repositorio
1. Crea una cuenta gratuita en github.com.
2. Arriba a la derecha: "+" > "New repository".
3. Nombre: `temporada-2027`. Marca "Public". Pulsa "Create repository".

## 2. Subir los archivos
1. En el repositorio nuevo: "uploading an existing file".
2. Arrastra las carpetas `docs` y `scripts` y el archivo `LEEME.md`. Pulsa "Commit changes".
3. La carpeta oculta `.github` a veces no se arrastra bien. Para evitarlo:
   "Add file" > "Create new file", y en el nombre escribe exactamente
   `.github/workflows/actualizar.yml` (al escribir las barras se crean las carpetas).
   Pega dentro el contenido del archivo `actualizar.yml` de este paquete y pulsa "Commit changes".

## 3. Guardar tu clave (secretos)
Settings > Secrets and variables > Actions > "New repository secret". Crea dos:
- Nombre `INTERVALS_API_KEY` : tu API key (Intervals.icu > Ajustes > Developer Settings).
- Nombre `INTERVALS_ATHLETE_ID` : tu id de atleta, por ejemplo `i424785`.
La clave no es visible para nadie que visite la web.

## 4. Activar la web
Settings > Pages > "Build and deployment": Source = "Deploy from a branch",
Branch = `main`, carpeta = `/docs`. Guardar.

## 5. Primera ejecución
1. Pestaña "Actions" > "Actualizar datos de Intervals" > "Run workflow".
2. Espera 1-2 minutos. Debe salir en verde.
3. Mira `docs/datos/estado.json`: el campo `avisos` debe estar vacío `[]`.
   Si trae avisos, copiamelos y lo corrijo.
4. Compara `docs/datos/rendimiento.json` con tu archivo de rendimiento actual
   (sobre todo `temporada27` e `historico`).

## 6. Abrir la web
`https://TU_USUARIO.github.io/temporada-2027/` (en 'Settings > Pages' aparece la dirección exacta).

## 7. Traer tus datos guardados (alimentos, FTP, ajustes)
Los datos que guarda la web en el navegador no pasan a la dirección nueva solos.
Antes de cambiar: en tu web actual, "Exportar e importar (.md)" > exporta.
En la web nueva: importa ese archivo.

## Notas
- Los datos quedan en un sitio público (sin GPS ni notas, solo cifras de entrenamiento).
- Se actualiza cada hora. Para forzarlo: Actions > Run workflow.
- Si regeneras tu API key en Intervals, actualiza el secreto `INTERVALS_API_KEY`.
- GitHub puede pausar tareas programadas si el repositorio pasa 60 días sin actividad;
  se reactivan desde la pestaña Actions.
