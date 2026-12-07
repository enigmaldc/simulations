export const DEFAULT_VIEW = Object.freeze({yaw:Math.PI/6,pitch:0.35});
export function stateFromAngles(thetaDegrees,phiDegrees){
  const theta=thetaDegrees*Math.PI/180,phi=phiDegrees*Math.PI/180;
  const a=Math.cos(theta/2),b=Math.sin(theta/2);
  return {theta,phi,vector:[Math.sin(theta)*Math.cos(phi),Math.sin(theta)*Math.sin(phi),Math.cos(theta)],alpha:a,beta:[b*Math.cos(phi),b*Math.sin(phi)],p0:a*a,p1:b*b};
}
// Right-handed camera: +x down-left, +y right and +z up in the default view.
export function project([x,y,z],yaw,pitch){
  const along=x*Math.cos(yaw)+y*Math.sin(yaw);
  return [-x*Math.sin(yaw)+y*Math.cos(yaw),z*Math.cos(pitch)-along*Math.sin(pitch),along*Math.cos(pitch)+z*Math.sin(pitch)];
}
