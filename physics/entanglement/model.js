/* Pure two-qubit model. Basis ordering: |00>, |01>, |10>, |11>. */
(function(root){
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],mul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]],abs2=a=>a[0]*a[0]+a[1]*a[1];
function state(t){t=Math.max(0,Math.min(2,t));const a=Math.min(t,1)*Math.PI/4,c=Math.cos(a),s=Math.sin(a),u=Math.max(0,t-1)*Math.PI;
return [[c,0],[0,0],[s*(1+Math.cos(u))/2,s*Math.sin(u)/2],[s*(1-Math.cos(u))/2,-s*Math.sin(u)/2]];}
function bloch(v,q){let d0=0,d1=0,re=0,im=0;for(let k=0;k<2;k++){const i=q===0?k:k*2,j=q===0?k+2:k*2+1,a=v[i],b=v[j];d0+=abs2(a);d1+=abs2(b);re+=a[0]*b[0]+a[1]*b[1];im+=a[0]*b[1]-a[1]*b[0];}return [2*re,2*im,d0-d1];}
function concurrence(v){const a=mul(v[0],v[3]),b=mul(v[1],v[2]);return Math.min(1,2*Math.hypot(a[0]-b[0],a[1]-b[1]));}
function probabilities(v,basis,mixture=false){if(mixture)return basis==='Z'?[.5,0,0,.5]:[.25,.25,.25,.25];if(basis==='Z')return v.map(abs2);return [0,1,2,3].map(i=>{let a=[0,0];for(let j=0;j<4;j++){const parity=((i>>1)&(j>>1))^((i&1)&(j&1)),sign=parity?-1:1;a=add(a,[sign*v[j][0]/2,sign*v[j][1]/2]);}return abs2(a);});}
function sample(p,r=Math.random()){let s=0;for(let i=0;i<4;i++){s+=p[i];if(r<s)return i;}return p.reduce((best,x,i)=>x>p[best]?i:best,0);}
const api={state,bloch,concurrence,probabilities,sample,abs2};root.Quantum=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
