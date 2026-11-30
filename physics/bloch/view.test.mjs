import {test} from 'node:test';
import assert from 'node:assert/strict';
import {projectBloch} from './view.mjs';
import {initialState,rotate} from './model.mjs';
const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
test('default view puts +x down-left, +y right and +z up, with near equator below centre',()=>{
  const x=projectBloch([1,0,0]),y=projectBloch([0,1,0]),z=projectBloch([0,0,1]);
  assert.ok(x[0]<0&&x[1]<0&&x[2]>0);
  assert.ok(y[0]>0&&y[1]<0&&y[2]>0);
  assert.ok(Math.abs(z[0])<1e-12&&z[1]>0);
});
test('camera preserves handedness and length through arbitrary orbit angles',()=>{
  for(const yaw of [-3,-1,0,.6,2])for(const pitch of [-1.3,0,.35,1.3]){
    const x=projectBloch([1,0,0],yaw,pitch),y=projectBloch([0,1,0],yaw,pitch),z=projectBloch([0,0,1],yaw,pitch);
    assert.ok(Math.abs(dot(cross(x,y),z)-1)<1e-12);
    assert.ok(Math.abs(Math.hypot(...projectBloch([.3,.4,Math.sqrt(.75)],yaw,pitch))-1)<1e-12);
  }
});
test('state and pulse signs remain consistent with textbook axes',()=>{
  const plus=initialState(90,0),plusi=initialState(90,90);
  assert.ok(projectBloch(plus)[0]<0&&projectBloch(plusi)[0]>0);
  const yHalf=rotate([0,0,1],[0,1,0],Math.PI/2),xHalf=rotate([0,0,1],[1,0,0],Math.PI/2);
  assert.ok(yHalf[0]>.999&&projectBloch(yHalf)[0]<0);
  assert.ok(xHalf[1]<-.999&&projectBloch(xHalf)[0]<0);
});
