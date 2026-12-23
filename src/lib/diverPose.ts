// Where the diver is on screen right now and how it is turned. The swimming loop writes it every frame
// and the 3D model reads it, so the two never have to go through React.
export const pose = {
  px: 0,
  py: 0,
  // the drawn diver only: which way it looks
  face: 1 as 1 | -1,
  vy: 0,
  moving: false,
  /** Lean in radians, clockwise on screen: 0 stands upright, about 2.2 is a head-first dive. */
  theta: 0,
  /** Turn about the body's own upright axis: 0 looks straight at the viewer, about 1.3 shows the side. */
  yaw: 0,
  /** The picture divers only: how far the head tips up (-) or down (+), in radians. */
  heading: 0,
  /** True while the diver is really swimming, false while it floats and looks at the viewer. */
  swim: false,
  /** True while the sprint is held: the kick is faster. */
  boost: false,
};
