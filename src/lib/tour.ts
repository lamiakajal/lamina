// Whether the guided dive is running. Never remembered.
let on = false;
const listeners = new Set<() => void>();

export const subscribeTour = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
export const getTour = () => on;
export const getServerTour = () => false;

export function setTour(next: boolean) {
  if (next === on) return;
  on = next;
  listeners.forEach((l) => l());
}
