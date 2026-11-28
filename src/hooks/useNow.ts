import { useEffect, useState } from 'react';

/**
 * Devuelve Date.now() actualizado cada `intervalMs` mientras `active` sea true.
 * Los temporizadores calculan el tiempo restante a partir de la hora real,
 * así no se atrasan aunque el navegador frene los intervalos en segundo plano.
 */
export function useNow(active: boolean, intervalMs = 250): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    const onVisible = () => setNow(Date.now());
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [active, intervalMs]);
  return now;
}
