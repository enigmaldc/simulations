import test from 'node:test';
import assert from 'node:assert/strict';
import {stateFromAngles,project,DEFAULT_VIEW} from './model.mjs';
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-12,`${a} ≠ ${b}`);
test('six canonical states agree with the positive-y phase convention',()=>{
  for(const [theta,phi,expected] of [[0,0,[0,0,1]],[180,0,[0,0,-1]],[90,0,[1,0,0]],[90,180,[-1,0,0]],[90,90,[0,1,0]],[90,270,[0,-1,0]]]){
    stateFromAngles(theta,phi).vector.forEach((n,i)=>close(n,expected[i]));
  }
});
test('amplitudes reconstruct a unit Bloch vector and normalized probabilities',()=>{
  for(let theta=0;theta<=180;theta+=9)for(let phi=0;phi<=360;phi+=15){
    const {alpha:a,beta:[re,im],vector:[x,y,z],p0,p1}=stateFromAngles(theta,phi);
    close(a*a+re*re+im*im,1);close(p0+p1,1);close(x*x+y*y+z*z,1);
    close(x,2*a*re);close(y,2*a*im);close(z,a*a-re*re-im*im);
  }
});
test('phase wraps at 360 degrees and cannot move the poles',()=>{
  for(const theta of [0,42,90,180])stateFromAngles(theta,0).vector.forEach((v,i)=>close(v,stateFromAngles(theta,360).vector[i]));
  for(const theta of [0,180])for(const phi of [0,80,190,360])stateFromAngles(theta,phi).vector.forEach((v,i)=>close(v,[0,0,theta===0?1:-1][i]));
});
test('camera projection preserves length and the textbook axis orientation',()=>{
  const {yaw,pitch}=DEFAULT_VIEW;
  assert.ok(project([1,0,0],yaw,pitch)[0]<0);
  assert.ok(project([0,1,0],yaw,pitch)[0]>0);
  assert.ok(project([0,0,1],yaw,pitch)[1]>0);
  for(const yaw of [-3,0,2])for(const pitch of [-1.45,0,1.45]){
    const p=project(stateFromAngles(73,213).vector,yaw,pitch);close(p.reduce((s,n)=>s+n*n,0),1);
  }
});
