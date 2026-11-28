import { useState } from 'react';
import { Download, Share } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { GhostButton, PrimaryButton, Sheet } from './ui';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <GhostButton className="w-full" onClick={install}>
        <Download className="w-4 h-4" /> Instalar la app en este dispositivo
      </GhostButton>
    );
  }

  if (!isIOS) return null;

  return (
    <>
      <GhostButton className="w-full" onClick={() => setShowIOSGuide(true)}>
        <Download className="w-4 h-4" /> Instalar en iPhone o iPad
      </GhostButton>
      <Sheet
        open={showIOSGuide}
        onClose={() => setShowIOSGuide(false)}
        title="Instalar en iPhone o iPad"
        footer={<PrimaryButton onClick={() => setShowIOSGuide(false)}>Entendido</PrimaryButton>}
      >
        <ol className="space-y-3 text-sm text-muted list-decimal pl-5">
          <li>
            Toca <b className="text-text inline-flex items-center gap-1">Compartir <Share className="w-3.5 h-3.5" /></b> en la barra de Safari.
          </li>
          <li>
            Elige <b className="text-text">Agregar a inicio</b>.
          </li>
          <li>
            Pulsa <b className="text-text">Agregar</b>. La app se abrirá a pantalla completa y funcionará sin conexión.
          </li>
        </ol>
      </Sheet>
    </>
  );
}
