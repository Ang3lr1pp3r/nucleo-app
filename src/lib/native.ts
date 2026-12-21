import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core';

/**
 * Integración con la app de Android (Capacitor). En el navegador todas estas
 * funciones no hacen nada, así la web sigue funcionando igual.
 */

export const isNativeApp = (): boolean => Capacitor.isNativePlatform();

/* ------------------------- Hojas abiertas y botón atrás ------------------------- */

let openSheets = 0;
export function sheetOpened() {
  openSheets += 1;
}
export function sheetClosed() {
  openSheets = Math.max(0, openSheets - 1);
}

/**
 * Botón "atrás" de Android: cierra la hoja abierta (como la tecla Escape) y,
 * si no hay ninguna, deja la app en segundo plano en vez de cerrarla, para no
 * perder el entrenamiento en curso.
 */
export async function setupBackButton(onBackWithoutSheets?: () => boolean) {
  if (!isNativeApp()) return;
  const { App } = await import('@capacitor/app');
  await App.addListener('backButton', () => {
    if (openSheets > 0) {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      return;
    }
    if (onBackWithoutSheets?.()) return;
    App.minimizeApp();
  });
}

/* ------------------------------ Barras del sistema ------------------------------ */

/** Iconos claros en tema oscuro y oscuros en tema claro. */
export function setSystemBarsForTheme(dark: boolean) {
  if (!isNativeApp()) return;
  SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => {});
}

/* -------------------------------- Copia de seguridad -------------------------------- */

/**
 * En la app nativa las descargas del navegador no funcionan: se escribe el
 * archivo y se abre el menú de compartir del teléfono (Drive, Archivos,
 * WhatsApp, correo…). Devuelve false si no es la app nativa.
 */
export async function shareBackupFile(fileName: string, json: string): Promise<boolean> {
  if (!isNativeApp()) return false;
  const [{ Filesystem, Directory, Encoding }, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')]);
  const written = await Filesystem.writeFile({ path: fileName, data: json, directory: Directory.Cache, encoding: Encoding.UTF8 });
  await Share.share({
    title: 'Copia de seguridad de Núcleo',
    text: 'Guarda este archivo para restaurar tus datos de Núcleo.',
    files: [written.uri],
    dialogTitle: 'Guardar la copia de Núcleo'
  });
  return true;
}
