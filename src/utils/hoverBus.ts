import type { SeatData } from '../types/stadium';

export interface SeatHoverPayload {
  seat: SeatData | null;
  sectionNumber: number | null;
}

type HoverListener = (payload: SeatHoverPayload) => void;

const listeners = new Set<HoverListener>();
let currentPayload: SeatHoverPayload = { seat: null, sectionNumber: null };

export function emitSeatHover(payload: SeatHoverPayload): void {
  if (
    currentPayload.seat?.id === payload.seat?.id &&
    currentPayload.sectionNumber === payload.sectionNumber
  ) {
    return;
  }
  currentPayload = payload;
  listeners.forEach((fn) => fn(currentPayload));
}

export function clearSeatHover(): void {
  emitSeatHover({ seat: null, sectionNumber: null });
}

export function subscribeSeatHover(fn: HoverListener): () => void {
  listeners.add(fn);
  fn(currentPayload);
  return () => {
    listeners.delete(fn);
  };
}
