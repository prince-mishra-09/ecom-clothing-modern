import { useEffect, useState } from 'react';

export type ModelStatus = 'checking' | 'available' | 'missing' | 'unsupported';

const availabilityCache = new Map<string, 'available' | 'missing'>();

/**
 * Checks whether the current browser can create a WebGL context cleanly.
 */
export function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

/**
 * Detects lower-powered/mobile devices so Three.js can tune DPR & shadow cost gracefully.
 */
export function detectLowPowerDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const isNarrow = window.innerWidth < 768;
  const lowCores = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;
  return isNarrow || lowCores;
}

/**
 * Quietly verifies a GLB/GLTF URL exists and isn't an SPA HTML fallback page
 * (Vite dev/preview returns index.html with 200 OK for missing static assets).
 * Zero console errors are logged when a model file hasn't been uploaded yet.
 */
export function useModelAvailability(modelUrl?: string): ModelStatus {
  const [status, setStatus] = useState<ModelStatus>(() => {
    if (!modelUrl) return 'missing';
    if (!detectWebGLSupport()) return 'unsupported';
    const cached = availabilityCache.get(modelUrl);
    return cached || 'checking';
  });

  useEffect(() => {
    if (!modelUrl) {
      setStatus('missing');
      return;
    }

    if (!detectWebGLSupport()) {
      setStatus('unsupported');
      return;
    }

    const cached = availabilityCache.get(modelUrl);
    if (cached) {
      setStatus(cached);
      return;
    }

    let cancelled = false;
    setStatus('checking');

    fetch(modelUrl, { method: 'HEAD', cache: 'no-store' })
      .then((res) => {
        if (cancelled) return;
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        // Reject SPA fallback HTML responses so Three.js GLTFLoader never throws a JSON/magic error
        const isBinaryOrGltf =
          res.ok &&
          !ct.includes('text/html') &&
          !ct.includes('application/xhtml');
        const next: 'available' | 'missing' = isBinaryOrGltf ? 'available' : 'missing';
        availabilityCache.set(modelUrl, next);
        setStatus(next);
      })
      .catch(() => {
        if (cancelled) return;
        availabilityCache.set(modelUrl, 'missing');
        setStatus('missing');
      });

    return () => {
      cancelled = true;
    };
  }, [modelUrl]);

  return status;
}

/**
 * Clears cached availability result for a URL (useful if an asset is added dynamically).
 */
export function clearModelAvailabilityCache(modelUrl?: string): void {
  if (modelUrl) {
    availabilityCache.delete(modelUrl);
  } else {
    availabilityCache.clear();
  }
}
