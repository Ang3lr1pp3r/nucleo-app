import { registerPlugin } from '@capacitor/core';
import { isNativeApp } from './native';

/** Estado de la burbuja flotante de la app de Android. */
export interface BubbleStatus {
  /** La app nativa incluye la burbuja (APK v2 o posterior). */
  available: boolean;
  /** Es la app de Android pero un APK anterior a la burbuja. */
  needsUpdate: boolean;
  overlay: boolean;
  mediaAccess: boolean;
  /** La app incluye el acceso a notificaciones (título y portada). */
  mediaAccessSupported?: boolean;
  notifications: boolean;
  running: boolean;
  manufacturer?: string;
}

interface NucleoBubblePlugin {
  getStatus(): Promise<Omit<BubbleStatus, 'needsUpdate'>>;
  openOverlaySettings(): Promise<void>;
  openNotificationAccessSettings(): Promise<void>;
  openAppSettings(): Promise<void>;
  requestNotifications(): Promise<{ granted: boolean }>;
  start(options: { accent: string; ink: string }): Promise<void>;
  stop(): Promise<void>;
}

const NucleoBubble = registerPlugin<NucleoBubblePlugin>('NucleoBubble');

const OFF: BubbleStatus = { available: false, needsUpdate: false, overlay: false, mediaAccess: false, notifications: false, running: false };

export async function bubbleStatus(): Promise<BubbleStatus> {
  if (!isNativeApp()) return OFF;
  try {
    const s = await NucleoBubble.getStatus();
    return { ...s, available: true, needsUpdate: false };
  } catch {
    // El APK instalado todavía no trae el plugin.
    return { ...OFF, needsUpdate: true };
  }
}

export async function startBubble(accent: string, ink: string): Promise<boolean> {
  if (!isNativeApp()) return false;
  try {
    await NucleoBubble.start({ accent, ink });
    return true;
  } catch {
    return false;
  }
}

export async function stopBubble(): Promise<void> {
  if (!isNativeApp()) return;
  try {
    await NucleoBubble.stop();
  } catch {
    /* APK sin burbuja */
  }
}

export const openOverlaySettings = () => NucleoBubble.openOverlaySettings().catch(() => {});
export const openNotificationAccessSettings = () => NucleoBubble.openNotificationAccessSettings().catch(() => {});
export const openAppSettings = () => NucleoBubble.openAppSettings().catch(() => {});
export const requestNotifications = () => NucleoBubble.requestNotifications().catch(() => ({ granted: false }));
