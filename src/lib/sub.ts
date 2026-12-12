// Whether the visitor is inside the submarine. Off by default, never remembered.
let on = false;
const listeners = new Set<() => void>();

export const subscribeSub = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
export const getSub = () => on;
export const getServerSub = () => false;

export function setSub(next: boolean) {
  if (next === on) return;
  on = next;
  listeners.forEach((l) => l());
}
