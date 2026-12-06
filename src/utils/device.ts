import { useEffect, useState } from 'react';

export function detectIsMobileDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const narrowViewport = window.innerWidth < 768;
  const hasTouch =
    typeof navigator !== 'undefined' && (navigator.maxTouchPoints ?? 0) > 0;
  return narrowViewport || hasTouch;
}

export interface DevicePerformanceHints {
  isLowPower: boolean;
  maxPixelRatio: number;
  offscreenCanvasSize: number;
}

/**
 * Keep pixel-heavy views inside a predictable memory and fill-rate budget.
 * Browsers that do not expose hardware hints (Safari/iOS) get the normal budget;
 * the runtime FPS guard still degrades quality there when frames drop.
 */
export function getDevicePerformanceHints(): DevicePerformanceHints {
  if (typeof navigator === 'undefined') {
    return {
      isLowPower: false,
      maxPixelRatio: 1.75,
      offscreenCanvasSize: 2048,
    };
  }

  const device = navigator as Navigator & {
    deviceMemory?: number;
    hardwareConcurrency?: number;
    connection?: { saveData?: boolean };
  };
  const memory = typeof device.deviceMemory === 'number' ? device.deviceMemory : null;
  const cores =
    typeof device.hardwareConcurrency === 'number' ? device.hardwareConcurrency : null;
  const saveData = device.connection?.saveData === true;
  // Only clear hardware signals count: a phone or touch laptop alone is not "weak".
  const isLowPower =
    saveData ||
    (memory !== null && memory <= 2) ||
    (cores !== null && cores <= 2) ||
    (memory !== null && cores !== null && memory <= 4 && cores <= 4);

  return {
    isLowPower,
    maxPixelRatio: isLowPower ? 1.25 : 1.75,
    offscreenCanvasSize: isLowPower ? 1280 : 2048,
  };
}

export function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(detectIsMobileDevice);

  useEffect(() => {
    const update = () => {
      const next = detectIsMobileDevice();
      setIsMobile((prev) => (prev === next ? prev : next));
    };
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return isMobile;
}
