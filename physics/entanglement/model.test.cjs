const {test}=require('node:test');
const assert=require('node:assert/strict');
const Q=require('./model.js');
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-10,`${actual} != ${expected}`);
const vectorNear=(a,b)=>a.forEach((x,i)=>near(x,b[i]));
test('Gate endpoints give |00>, |+0>, and the coherent Bell state',()=>{
  const s=Math.SQRT1_2;
  [ [[1,0],[0,0],[0,0],[0,0]], [[s,0],[0,0],[s,0],[0,0]], [[s,0],[0,0],[0,0],[s,0]] ].forEach((expected,t)=>Q.state(t).forEach((a,i)=>vectorNear(a,expected[i])));
});
test('Continuous states and both measurement distributions remain normalized',()=>{
  for(let k=0;k<=400;k++){
    const v=Q.state(k/200);
    near(v.reduce((sum,z)=>sum+Q.abs2(z),0),1);
    for(const basis of ['X','Z']){
      const p=Q.probabilities(v,basis);
      near(p.reduce((sum,x)=>sum+x,0),1);
      assert.ok(p.every(x=>x>=0&&x<=1+1e-10));
    }
  }
});
test('Product states have pure local states; Bell state has maximally mixed local states',()=>{
  vectorNear(Q.bloch(Q.state(0),0),[0,0,1]);
  vectorNear(Q.bloch(Q.state(1),0),[1,0,0]);
  vectorNear(Q.bloch(Q.state(1),1),[0,0,1]);
  vectorNear(Q.bloch(Q.state(2),0),[0,0,0]);
  vectorNear(Q.bloch(Q.state(2),1),[0,0,0]);
  near(Q.concurrence(Q.state(1)),0);
  near(Q.concurrence(Q.state(2)),1);
  for(let k=0;k<=200;k++)for(let q=0;q<2;q++){
    const v=Q.state(k/100),r=Q.bloch(v,q);
    near(r.reduce((sum,x)=>sum+x*x,0)+Q.concurrence(v)**2,1);
  }
});
test('Bell state and classical mixture agree in Z and differ in X',()=>{
  const v=Q.state(2);
  for(const basis of ['Z','X'])vectorNear(Q.probabilities(v,basis),[.5,0,0,.5]);
  vectorNear(Q.probabilities(v,'Z',true),[.5,0,0,.5]);
  vectorNear(Q.probabilities(v,'X',true),[.25,.25,.25,.25]);
});
test('Born sampler skips zero-probability outcomes and respects boundaries',()=>{
  assert.equal(Q.sample([0,0,0,1],0),3);
  assert.equal(Q.sample([.5,0,0,.5],.499),0);
  assert.equal(Q.sample([.5,0,0,.5],.5),3);
  assert.equal(Q.sample([1,0,0,0],.999),0);
});
