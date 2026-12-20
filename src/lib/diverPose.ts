// Where the diver is on screen right now. The swimming loop writes it every frame and the 3D model reads it,
// so the two never have to go through React.
export const pose = { px: 0, py: 0, face: 1 as 1 | -1, vy: 0, moving: false };
