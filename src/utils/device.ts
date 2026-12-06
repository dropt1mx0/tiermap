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
 * Browsers that do not expose hardware hints safely fall back to viewport size.
 */
export function getDevicePerformanceHints(
  isMobile = detectIsMobileDevice()
): DevicePerformanceHints {
  if (typeof navigator === 'undefined') {
    return {
      isLowPower: isMobile,
      maxPixelRatio: isMobile ? 1.15 : 1.5,
      offscreenCanvasSize: isMobile ? 1280 : 2048,
    };
  }

  const device = navigator as Navigator & {
    deviceMemory?: number;
    hardwareConcurrency?: number;
    connection?: { saveData?: boolean };
  };
  const constrainedMemory =
    typeof device.deviceMemory === 'number' && device.deviceMemory <= 4;
  const limitedCores =
    typeof device.hardwareConcurrency === 'number' && device.hardwareConcurrency <= 4;
  const saveData = device.connection?.saveData === true;
  const isLowPower = isMobile || constrainedMemory || limitedCores || saveData;

  return {
    isLowPower,
    maxPixelRatio: isMobile ? 1.15 : isLowPower ? 1.35 : 1.75,
    offscreenCanvasSize: isMobile || isLowPower ? 1280 : 2048,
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
