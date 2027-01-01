# Núcleo · versión 2

App de entrenamiento para perder grasa abdominal y ganar o mantener músculo. Funciona en el móvil como app instalable (PWA) y sin conexión.

## Qué incluye

- **Generador de planes** según objetivo, experiencia, días por semana, duración, equipo, zonas de enfoque y molestias (rodilla, zona lumbar, hombro).
- **Planes predefinidos**: Reto 60 días (fases 1 y 2) y plan avanzado de 6 días.
- **Editor del plan**: series, repeticiones, peso y descanso por ejercicio; cambiar, añadir, quitar y reordenar.
- **Tipo de cada día y organizador de la semana**: convierte un día en brazos, pierna, empuje, espalda y bíceps, etc. (12 tipos), o reorganiza toda la semana con atajos como «Más tren superior». Los días cambiados se pueden restaurar.
- **Progresión semanal**: +2,5 % de carga por semana y semana 4 de descarga.
- **Método 3/7**: se activa en cualquier ejercicio de repeticiones, desde el plan o durante el entrenamiento. Son bloques de 3, 4, 5, 6 y 7 repeticiones con el mismo peso y 15 s de pausa, con 2:30 entre bloques; el descanso corto y el largo arrancan solos.
- **Cuándo subir de peso**: la app revisa tus últimas sesiones de cada ejercicio. Si completaste todas las series y repeticiones y te resultó fácil, o lo lograste dos sesiones seguidas, te avisa que subas (con el siguiente peso disponible según el equipo) y lo aplicas con un toque; si dos sesiones seguidas quedaste lejos de la meta, sugiere bajar. Al terminar cada ejercicio puedes marcar si fue fácil, justo o te costó, y el resumen final muestra en qué ejercicios subir la próxima vez.
- **Modo entrenamiento** con registro de series, última marca de cada ejercicio, 1RM estimado y calentamiento. Durante el entrenamiento se pueden cambiar, añadir, quitar y reordenar ejercicios, solo para ese día o también en el plan.
- **Descanso automático** al marcar cada serie, a pantalla completa (o compacto si se prefiere): cuenta con la hora real (no se atrasa con la pantalla bloqueada), avisa con sonido, vibración y un destello en pantalla, y mantiene la pantalla encendida. El aviso tiene volumen Normal, Alto o Máximo (más fuerte, con compresor, y repetido) y un tono «Alarma» pensado para oírse con música.
- **Temporizador HIIT** (intervalos, EMOM y cronómetro) con bloques sugeridos.
- **Biblioteca de 152 ejercicios**, incluida una zona de antebrazos, con técnica, respiración y error común, y fotos de posición inicial y final que se alternan para mostrar el movimiento.
- **Buscador al cambiar o añadir ejercicios**, por nombre, zona y equipo, con alternativas recomendadas.
- **Comida**: meta diaria de calorías y macros (Mifflin-St Jeor) para bajar grasa, mantener o ganar músculo; registro por desayuno, almuerzo, cena y snacks con una base de 154 alimentos y porciones caseras; alimentos propios, calorías rápidas, repetir lo del día anterior, agua, gráfica de los últimos 7 días y sugerencia de ajuste de la meta según cómo va el peso.
- **Cuerpo**: peso, cintura, pasos y relación cintura/altura.
- **Progreso**: índice de fuerza, semana actual y racha, volumen semanal, mejores marcas, series por grupo y reto de 60 días.
- **Tema claro, oscuro o del sistema**, **8 colores de acento** (lima, naranja, coral, rosa, violeta, azul, turquesa y amarillo) y copia de seguridad de tus datos en un archivo.

Los datos de la versión 1 (mediciones, historial, pesos ajustados y plan activo) se conservan al actualizar.

## Ejecutar en local

Requisitos: Node.js 20 o superior.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # genera dist/
```

## Publicación en Vercel

El proyecto está conectado a Vercel: cada cambio que se sube a `main` se publica solo. `vercel.json` indica cómo instalar y compilar. La app es estática y no necesita claves ni variables de entorno.

Si se publica en otra ruta (por ejemplo GitHub Pages en `/nucleo-app/`), compila con `VITE_BASE=/nucleo-app/ npx vite build`.

## App de Android

La carpeta `android/` es la app nativa (Capacitor 8). Carga la web publicada en Vercel (`capacitor.config.json` → `server.url`), así los cambios de la web llegan solos; solo los cambios nativos necesitan un APK nuevo. La pantalla `public/offline.html` aparece si la app se abre sin internet antes de la primera carga.

Compilar en local (requiere Java 21 y el SDK de Android):

```bash
npx vite build && npx cap sync android
cd android && ./gradlew assembleRelease   # app/build/outputs/apk/release/app-release.apk
```

Firma: la clave **no** está en el repositorio. En local se lee de `android/keystore.properties` (ignorado por git). En GitHub Actions (`.github/workflows/android.yml`) de los secretos `NUCLEO_KEYSTORE_BASE64` y `NUCLEO_KEYSTORE_PASSWORD`; con ellos, cada cambio en `android/` publica el APK en la release `android-latest`. Usa siempre la misma clave: si cambia, Android obliga a desinstalar la app (y se pierden sus datos locales).

Burbuja de música (`BubbleService`, `MediaWatcher`, `MediaListenerService`, `NucleoBubblePlugin` en `android/app/src/main/java/app/nucleo/entrenamiento/`): un círculo flotante encima de otras apps con los controles de la música que suena (Spotify, YouTube Music u otro reproductor). Necesita los permisos «Mostrar sobre otras apps» y «Acceso a notificaciones», que se activan desde Ajustes → Burbuja de música. La parte web está en `src/lib/bubble.ts` y `src/components/BubbleSettings.tsx`.

Los datos de la app de Android son independientes de los del navegador. Para pasarlos: en la web, Ajustes → Descargar copia; en la app, Ajustes → Restaurar copia.

## Estructura

```
src/state/store.tsx     Estado de la app y guardado en el dispositivo
src/lib/generator.ts    Generador de planes y alternativas
src/lib/progression.ts  Progresión semanal y redondeo de pesos
src/lib/reps.ts         Interpretación de repeticiones, tiempo y distancia
src/lib/migrate.ts      Migración de datos de la versión 1
src/data/               Ejercicios, planes, calentamientos y bloques HIIT
src/components/         Pantallas y componentes
```

## Créditos

Los valores de los alimentos (`src/data/foods.ts`) son aproximados por 100 g, basados en tablas de referencia (USDA FoodData Central).

Las fotos de los ejercicios vienen de [Free Exercise DB](https://github.com/yuhonas/free-exercise-db), de dominio público (Unlicense). Están en `public/exercises/` convertidas a WebP, y la correspondencia con cada ejercicio está en `src/data/photos.ts`. Halo con kettlebell, burpees, hollow hold y la prensa de piernas sentada no tienen foto en esa base y usan la silueta muscular. Los lotes `src/data/exercisesExtra2.ts` y `src/data/exercisesExtra3.ts` traen su propia correspondencia de fotos en el mismo archivo.
