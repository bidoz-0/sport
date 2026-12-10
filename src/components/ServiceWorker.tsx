'use client';
import { useEffect } from 'react';

/** Enregistre le service worker : l'appli s'ouvre aussi sans réseau. */
export function ServiceWorker() {
  useEffect(() => {
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      void navigator.serviceWorker.register(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/sw.js`, { scope: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/` });
    }
  }, []);
  return null;
}
