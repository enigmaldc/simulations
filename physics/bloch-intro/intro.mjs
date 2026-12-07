import {DEFAULT_VIEW,stateFromAngles,project} from './model.mjs';
const $=id=>document.getElementById(id),svg=$('sphere'),NS='http://www.w3.org/2000/svg';
let yaw=DEFAULT_VIEW.yaw,pitch=DEFAULT_VIEW.pitch,drag=null;
const format=n=>(Math.abs(n)<0.0005?0:n).toLocaleString('de-CH',{minimumFractionDigits:3,maximumFractionDigits:3});
function element(tag,attributes,parent=svg){const node=document.createElementNS(NS,tag);for(const [key,value] of Object.entries(attributes))node.setAttribute(key,value);parent.append(node);return node;}
function screen(v){const [x,y,depth]=project(v,yaw,pitch);return [320+215*x,320-215*y,depth];}
function line(points,color,width=1.3,dashed=false){
  // Split at the hemisphere boundary to distinguish hidden and visible geometry.
  for(let i=1;i<points.length;i++){
    const a=screen(points[i-1]),b=screen(points[i]);
    element('path',{d:`M${a[0]},${a[1]}L${b[0]},${b[1]}`,fill:'none',stroke:color,'stroke-width':width,opacity:(a[2]+b[2]<0)?0.32:1,...(dashed?{'stroke-dasharray':'3 4'}:{})});
  }
}
function arc(fn,end,color,width=3){if(end<=0)return;const steps=Math.max(2,Math.ceil(end*40));line(Array.from({length:steps+1},(_,i)=>fn(end*i/steps)),color,width);}
function label(v,text,color='#536b63'){const p=screen(v);const node=element('text',{x:p[0],y:p[1],fill:color,'text-anchor':'middle','dominant-baseline':'middle'});node.textContent=text;}
function draw(state){
  svg.replaceChildren();
  const title=element('title',{});title.textContent=`Bloch-Kugel: θ = ${$('theta').value}°, φ = ${$('phi').value}°. x = ${format(state.vector[0])}, y = ${format(state.vector[1])}, z = ${format(state.vector[2])}.`;
  element('circle',{cx:320,cy:320,r:215,fill:'#e5efdf','fill-opacity':0.6,stroke:'#abbfa5','stroke-width':1.5});
  for(const fn of [t=>[Math.cos(t),Math.sin(t),0],t=>[Math.cos(t),0,Math.sin(t)],t=>[0,Math.cos(t),Math.sin(t)]])arc(fn,2*Math.PI,'#9eb399',1);
  for(const axis of [[1,0,0],[0,1,0],[0,0,1]])line([axis.map(n=>-1.18*n),axis.map(n=>1.18*n)],'#849b80');
  const {theta,phi,vector:v}=state,foot=[v[0],v[1],0];
  line([v,foot,[0,0,0]],'#7a9180',1.5,true);
  arc(t=>[0.55*Math.sin(t)*Math.cos(phi),0.55*Math.sin(t)*Math.sin(phi),0.55*Math.cos(t)],theta,'#a36516');
  arc(t=>[0.36*Math.cos(t),0.36*Math.sin(t),0],phi,'#7252a5');
  if(theta>0.04)label([0.65*Math.sin(theta/2)*Math.cos(phi),0.65*Math.sin(theta/2)*Math.sin(phi),0.65*Math.cos(theta/2)],'θ','#a36516');
  if(phi>0.04)label([0.46*Math.cos(phi/2),0.46*Math.sin(phi/2),0],'φ','#7252a5');
  const end=screen(v),origin=screen([0,0,0]),dx=end[0]-origin[0],dy=end[1]-origin[1],length=Math.hypot(dx,dy);
  line([[0,0,0],v],'#237f70',3.5);
  if(length>18){const ux=dx/length,uy=dy/length;element('path',{d:`M${end[0]-14*ux+6*uy},${end[1]-14*uy-6*ux}L${end[0]},${end[1]}L${end[0]-14*ux-6*uy},${end[1]-14*uy+6*ux}`,fill:'none',stroke:'#237f70','stroke-width':3});}
  element('circle',{cx:end[0],cy:end[1],r:6,fill:'#237f70',stroke:'#fffef9','stroke-width':2});
  element('circle',{cx:320,cy:320,r:3,fill:'#536b63'});
  label([1.32,0,0],'+x');label([0,1.32,0],'+y');label([0,0,1.3],'+z · |0⟩');label([0,0,-1.3],'|1⟩');
  label(v.map(n=>1.13*n),'|ψ⟩','#237f70');
}
function update(){
  const theta=Number($('theta').value),phi=Number($('phi').value),s=stateFromAngles(theta,phi);
  $('theta-value').textContent=`${theta}°`;$('phi-value').textContent=`${phi}°`;
  ['x','y','z'].forEach((axis,i)=>$(axis+'-value').textContent=format(s.vector[i]));
  const [re,im]=s.beta;
  $('ket').textContent=`|ψ⟩ = ${format(s.alpha)}|0⟩ + (${format(re)} ${im< -0.0005?'−':'+'} ${format(Math.abs(im))}i)|1⟩`;
  $('probabilities').textContent=`Messung in der z-Basis: P(0) = ${(100*s.p0).toLocaleString('de-CH',{maximumFractionDigits:1})} % · P(1) = ${(100*s.p1).toLocaleString('de-CH',{maximumFractionDigits:1})} %`;
  $('pole-note').textContent=theta===0||theta===180?'Am Pol ist φ geometrisch unbestimmt: Eine Änderung bewegt den Punkt nicht.':'Jeder Punkt auf der Oberfläche entspricht einem reinen Qubit-Zustand.';
  for(const button of $('presets').querySelectorAll('button'))button.setAttribute('aria-pressed',Number(button.dataset.theta)===theta&&(theta===0||theta===180||(Number(button.dataset.phi)-phi)%360===0));
  draw(s);
}
for(const id of ['theta','phi'])$(id).addEventListener('input',update);
$('presets').addEventListener('click',event=>{const b=event.target.closest('button');if(!b)return;$('theta').value=b.dataset.theta;$('phi').value=b.dataset.phi;update();});
$('reset-view').addEventListener('click',()=>{({yaw,pitch}=DEFAULT_VIEW);update();});
svg.addEventListener('pointerdown',event=>{if(event.button!==0)return;drag=[event.clientX,event.clientY];svg.setPointerCapture(event.pointerId);});
svg.addEventListener('pointermove',event=>{if(!drag)return;yaw-=(event.clientX-drag[0])*0.008;pitch=Math.max(-1.45,Math.min(1.45,pitch+(event.clientY-drag[1])*0.008));drag=[event.clientX,event.clientY];update();});
for(const type of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(type,()=>{drag=null;});
svg.addEventListener('keydown',event=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;event.preventDefault();yaw+=event.key==='ArrowLeft'?0.1:event.key==='ArrowRight'?-0.1:0;pitch=Math.max(-1.45,Math.min(1.45,pitch+(event.key==='ArrowDown'?0.1:event.key==='ArrowUp'?-0.1:0)));update();});
update();
