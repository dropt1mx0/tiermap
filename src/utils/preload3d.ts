import type { ComponentType } from 'react';
import { useSyncExternalStore } from 'react';

type Listener = () => void;

let warmupTriggered = false;
let modalPromise: Promise<{ default: ComponentType }> | null = null;
const listeners = new Set<Listener>();

export function loadStadiumModal() {
  if (!modalPromise) {
    modalPromise = import('../components/viewer3d/StadiumModal').then((m) => ({
      default: m.StadiumModal,
    }));
  }
  return modalPromise;
}

export function trigger3DWarmup() {
  void loadStadiumModal();
  if (warmupTriggered) return;
  warmupTriggered = true;
  for (const listener of listeners) {
    listener();
  }
}

function subscribeWarmup(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getWarmupSnapshot() {
  return warmupTriggered;
}

export function use3DWarmupReady(): boolean {
  return useSyncExternalStore(
    subscribeWarmup,
    getWarmupSnapshot,
    getWarmupSnapshot
  );
}
