import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { LandingPage } from './components/landing/LandingPage';
import { TicketPortal } from './components/portal/TicketPortal';
import { Stadium3DSkeleton } from './components/viewer3d/Stadium3DSkeleton';
import type { PresetId } from './i18n';
import { useStadiumStore } from './store/useStadiumStore';
import {
  loadStadiumModal,
  trigger3DWarmup,
  use3DWarmupReady,
} from './utils/preload3d';

const StadiumModal = lazy(loadStadiumModal);

type AppRoute = 'landing' | 'app';

function readRouteFromHash(): AppRoute {
  if (typeof window === 'undefined') return 'landing';
  return window.location.hash.startsWith('#/app') ? 'app' : 'landing';
}

export function App() {
  const [route, setRoute] = useState<AppRoute>(readRouteFromHash);
  const is3DModalOpen = useStadiumStore((s) => s.is3DModalOpen);
  const close3DModal = useStadiumStore((s) => s.close3DModal);
  const open3DModal = useStadiumStore((s) => s.open3DModal);
  const applyPreset = useStadiumStore((s) => s.applyPreset);
  const shouldWarmup3D = use3DWarmupReady();

  useEffect(() => {
    const handleHashChange = () => {
      const next = readRouteFromHash();
      setRoute(next);
      if (next === 'landing') {
        close3DModal();
      }
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [close3DModal]);

  useEffect(() => {
    if (route !== 'app' || shouldWarmup3D || is3DModalOpen) return;

    if (typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(() => trigger3DWarmup(), {
        timeout: 1200,
      });
      return () => window.cancelIdleCallback(idleId);
    }

    const timerId = globalThis.setTimeout(() => trigger3DWarmup(), 800);
    return () => globalThis.clearTimeout(timerId);
  }, [route, shouldWarmup3D, is3DModalOpen]);

  const navigateToApp = useCallback(() => {
    if (window.location.hash !== '#/app') {
      window.location.hash = '#/app';
    } else {
      setRoute('app');
      window.scrollTo({ top: 0 });
    }
  }, []);

  const navigateToLanding = useCallback(() => {
    close3DModal();
    if (window.location.hash !== '#/') {
      window.location.hash = '#/';
    } else {
      setRoute('landing');
      window.scrollTo({ top: 0 });
    }
  }, [close3DModal]);

  const handleOpenPresetInApp = useCallback(
    (presetId: PresetId) => {
      applyPreset(presetId);
      navigateToApp();
    },
    [applyPreset, navigateToApp]
  );

  const handleOpen3DFromLanding = useCallback(
    (seatId?: string, mode: 'seat' | 'top' = 'top') => {
      trigger3DWarmup();
      navigateToApp();
      open3DModal(seatId, mode);
    },
    [navigateToApp, open3DModal]
  );

  return (
    <>
      {route === 'landing' ? (
        <LandingPage
          onLaunchApp={navigateToApp}
          onOpenPresetInApp={handleOpenPresetInApp}
          onOpen3DPreview={handleOpen3DFromLanding}
        />
      ) : (
        <TicketPortal onNavigateHome={navigateToLanding} />
      )}

      {(shouldWarmup3D || is3DModalOpen) && (
        <Suspense fallback={is3DModalOpen ? <Stadium3DSkeleton /> : null}>
          <StadiumModal />
        </Suspense>
      )}
    </>
  );
}

export default App;
