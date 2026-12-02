# Núcleo · versión 2

App de entrenamiento para perder grasa abdominal y ganar o mantener músculo. Funciona en el móvil como app instalable (PWA) y sin conexión.

## Qué incluye

- **Generador de planes** según objetivo, experiencia, días por semana, duración, equipo, zonas de enfoque y molestias (rodilla, zona lumbar, hombro).
- **Planes predefinidos**: Reto 60 días (fases 1 y 2) y plan avanzado de 6 días.
- **Editor del plan**: series, repeticiones, peso y descanso por ejercicio; cambiar, añadir, quitar y reordenar.
- **Progresión semanal**: +2,5 % de carga por semana y semana 4 de descarga.
- **Modo entrenamiento** con registro de series, última marca de cada ejercicio, 1RM estimado y calentamiento.
- **Descanso automático** al marcar cada serie: cuenta con la hora real (no se atrasa con la pantalla bloqueada), avisa con sonido y vibración y mantiene la pantalla encendida.
- **Temporizador HIIT** (intervalos, EMOM y cronómetro) con bloques sugeridos.
- **Biblioteca de 96 ejercicios** con técnica, respiración y error común.
- **Cuerpo**: peso, cintura, pasos, relación cintura/altura y calculadora de calorías y proteína.
- **Progreso**: índice de fuerza, semana actual y racha, volumen semanal, mejores marcas, series por grupo y reto de 60 días.
- **Entrenador IA con Gemini** que conoce tu plan, tus sesiones y tus medidas, y propone cambios que tú decides aplicar.
- **Tema claro, oscuro o del sistema** y copia de seguridad de tus datos en un archivo.

Los datos de la versión 1 (mediciones, historial, pesos ajustados y plan activo) se conservan al actualizar.

## Ejecutar en local

Requisitos: Node.js 20 o superior.

```bash
npm install
cp .env.example .env.local   # y pon tu GEMINI_API_KEY
npm run dev                  # http://localhost:3000
```

`npm run dev` arranca `server.ts`: sirve la app con Vite y expone `/api/coach`, que llama a Gemini con la clave del servidor. La clave nunca se envía al navegador.

Si solo quieres la interfaz sin el entrenador IA: `npm run dev:web`.

## Producción

```bash
npm run build   # genera dist/ (app) y dist-server/server.js (servidor)
npm start       # sirve dist/ y la API en el puerto PORT (3000 por defecto)
```

Si publicas solo la carpeta `dist/` en un hosting estático (por ejemplo GitHub Pages, con `VITE_BASE=/nucleo-app/ npx vite build`), la app funciona entera salvo el entrenador IA, que muestra ajustes rápidos sin IA.

## Publicar en Vercel (repositorio privado, con entrenador IA)

1. Entra en https://vercel.com con tu cuenta de GitHub y pulsa **Add New → Project**.
2. Importa `nucleo-app`. Si no aparece, en **Adjust GitHub App Permissions** dale acceso al repositorio.
3. Antes de pulsar **Deploy**, abre **Environment Variables** y añade `GEMINI_API_KEY` con tu clave.
4. Pulsa **Deploy**. Cada cambio que se suba a `main` se publica solo.

`vercel.json` ya indica cómo compilar. Las funciones de `api/coach/` hacen de servidor del entrenador y usan la misma lógica que `server.ts` (`server/handlers.ts`).

Si cambias la clave en Vercel, vuelve a publicar (**Deployments → ⋯ → Redeploy**) para que se aplique.

## AI Studio

1. Sube el proyecto.
2. En **Secrets**, añade `GEMINI_API_KEY` con tu clave.
3. La app arranca con `npm run dev`, que ya incluye el servidor del entrenador.

## Estructura

```
server.ts               Servidor Express (API del entrenador + Vite/estáticos)
api/coach/              Funciones de Vercel (misma API que server.ts)
server/handlers.ts      Lógica compartida de la API: validación y límite de uso
server/coach.ts         Prompt, esquema de respuesta y validación de Gemini
src/state/store.tsx     Estado de la app y guardado en el dispositivo
src/lib/generator.ts    Generador de planes y alternativas
src/lib/progression.ts  Progresión semanal y redondeo de pesos
src/lib/reps.ts         Interpretación de repeticiones, tiempo y distancia
src/lib/migrate.ts      Migración de datos de la versión 1
src/data/               Ejercicios, planes, calentamientos y bloques HIIT
src/components/         Pantallas y componentes
```
