// How the visitor is diving: not at all, in the submarine, or as a diver (a photo of a man, or a 3D man or woman).
// Off by default and never remembered.
export type Ride = "off" | "sub" | "photo" | "male" | "female";

let ride: Ride = "off";
const listeners = new Set<() => void>();

export const subscribeSub = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

/** True only inside the submarine (the engine hum listens to this). */
export const getSub = () => ride === "sub";
export const getServerSub = () => false;

export const getRide = (): Ride => ride;
export const getServerRide = (): Ride => "off";

export function setRide(next: Ride) {
  if (next === ride) return;
  ride = next;
  listeners.forEach((l) => l());
}

export const setSub = (next: boolean) => setRide(next ? "sub" : "off");
