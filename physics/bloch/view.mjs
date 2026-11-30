// Right-handed camera frame: screen right × screen up = towards the viewer.
// Textbook view from above the +x,+y quadrant: +x down-left, +y right, +z up.
export const DEFAULT_VIEW = Object.freeze({yaw:Math.PI/6,pitch:0.35});
export function projectBloch([x,y,z],yaw=DEFAULT_VIEW.yaw,pitch=DEFAULT_VIEW.pitch){
  const along=x*Math.cos(yaw)+y*Math.sin(yaw);
  const right=-x*Math.sin(yaw)+y*Math.cos(yaw);
  const up=z*Math.cos(pitch)-along*Math.sin(pitch);
  const depth=along*Math.cos(pitch)+z*Math.sin(pitch);
  return [right,up,depth]; // Positive depth is the visible (near) hemisphere.
}
