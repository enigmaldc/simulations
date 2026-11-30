import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compile,atTime,noiseRates,initialState,TAU} from './model.mjs';
const near=(a,b,tol=1e-9)=>a.forEach((v,i)=>assert.ok(Math.abs(v-b[i])<tol,`${a} != ${b}`));
const wait=duration=>({axis:'wait',angle:0,phase:0,shape:'square',duration});
const settings=(pulses,noise,theta=90,phi=0,detuning=0)=>({theta,phi,detuning,pulses,noise:{enabled:true,t1:null,tphi:null,tdep:null,...noise}});
test('T1 waits obey excited-state decay and the relaxation-limited coherence time',()=>{
  const a=compile(settings([wait(1000)],{t1:500},180));
  for(const t of [0,1,123.4,500,1000])near(atTime(a,t).r,[0,0,1-2*Math.exp(-t/500)]);
  const b=compile(settings([wait(1000)],{t1:500}));
  near(b.final,[Math.exp(-1),0,1-Math.exp(-2)]);
});
test('pure dephasing preserves populations and depolarization approaches the centre',()=>{
  const r=initialState(61,37),a=compile(settings([wait(1000)],{tphi:300},61,37));
  near(a.final,[r[0]*Math.exp(-1000/300),r[1]*Math.exp(-1000/300),r[2]]);
  const b=compile(settings([wait(1000)],{tdep:500},61,37));near(b.final,r.map(v=>v*Math.exp(-2)));
});
test('combined channels and detuning match the analytic idle channel',()=>{
  const c=settings([wait(1000)],{t1:500,tphi:300,tdep:800},61,37,2.5),a=compile(c),r=initialState(61,37),n=noiseRates(c.noise);
  const t=343.7,phase=TAU*c.detuning*t/1000,decay=Math.exp(-n.transverse*t),eq=n.t1/n.longitudinal;
  near(atTime(a,t).r,[(r[0]*Math.cos(phase)-r[1]*Math.sin(phase))*decay,(r[0]*Math.sin(phase)+r[1]*Math.cos(phase))*decay,eq+(r[2]-eq)*Math.exp(-n.longitudinal*t)]);
});
test('driven dissipative evolution agrees with independent fine-step RK4 integration',()=>{
  const duration=40,angle=180,phase=37*Math.PI/180,detuning=3;
  const c=settings([{axis:'xy',angle,phase:37,shape:'square',duration}],{t1:10,tphi:15,tdep:30},71,123,detuning),a=compile(c),n=noiseRates(c.noise);
  const w=[Math.PI/duration*Math.cos(phase),Math.PI/duration*Math.sin(phase),TAU*detuning/1000];
  const f=([x,y,z])=>[w[1]*z-w[2]*y-n.transverse*x,w[2]*x-w[0]*z-n.transverse*y,w[0]*y-w[1]*x-n.longitudinal*z+n.t1];
  let r=initialState(c.theta,c.phi);const dt=duration/20000;
  const plus=(a,b,s)=>a.map((v,i)=>v+s*b[i]);
  for(let i=0;i<20000;i++){const k1=f(r),k2=f(plus(r,k1,dt/2)),k3=f(plus(r,k2,dt/2)),k4=f(plus(r,k3,dt));r=r.map((v,j)=>v+dt*(k1[j]+2*k2[j]+2*k3[j]+k4[j])/6);}
  near(a.final,r,5e-5);
});
test('noise stays inside the Bloch ball and scrubbing agrees at pulse boundaries',()=>{
  const c=settings([{axis:'xy',angle:90,phase:20,shape:'gaussian',duration:40},wait(100),{axis:'z',angle:-45,phase:0,shape:'sine',duration:40}],{t1:100,tphi:80,tdep:300},54,32,2.5),a=compile(c);
  for(let t=0;t<=a.duration;t+=.37)assert.ok(Math.hypot(...atTime(a,t).r)<=1+1e-10);
  const first=compile({...c,pulses:c.pulses.slice(0,1)});near(atTime(a,40).r,first.final);
});
test('disabling noise exactly restores ideal evolution; settings are validated',()=>{
  const c=settings([wait(500)],{t1:500},90,45,2),a=compile({...c,noise:{...c.noise,enabled:false}}),b=compile({...c,noise:undefined});assert.deepEqual(a.final,b.final);
  assert.equal(noiseRates({enabled:true,t1:null,tphi:null,tdep:null}),null);
  assert.throws(()=>noiseRates({enabled:true,t1:0}));assert.throws(()=>noiseRates({enabled:true,tphi:NaN}));
});
