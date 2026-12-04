import { useEffect, useState } from 'react';

export function detectIsMobileDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const narrowViewport = window.innerWidth < 768;
  const hasTouch =
    typeof navigator !== 'undefined' && (navigator.maxTouchPoints ?? 0) > 0;
  return narrowViewport || hasTouch;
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
