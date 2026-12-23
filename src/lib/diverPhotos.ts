/** The picture divers: a real-looking photo of a man, swimming to the right on a see-through background. */
export type DiverPhotoEntry = {
  src: string;
  /** Width divided by height of the picture */
  aspect: number;
  /** Width as a share of the shorter screen side */
  size: number;
};

export const DIVER_PHOTOS: { male: DiverPhotoEntry | null } = {
  male: { src: "/images/rides/diver-male.webp", aspect: 1000 / 526, size: 0.44 },
};
