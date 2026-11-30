import {prepareMath,ketAtTime} from './quantum.mjs';
import {atTime} from './model.mjs?v=20261130-noise';
const $=id=>document.getElementById(id);
const number=x=>Math.abs(x)<.00005?'0':String(+x.toFixed(4)).replace('-','−');
export function complex([re,im]) {
  const r=number(re),v=number(Math.abs(im));
  if(v==='0')return r;
  const imag=v==='1'?'i':`${v}i`;
  return r==='0'?`${im<0?'−':''}${imag}`:`${r} ${im<0?'−':'+'} ${imag}`;
}
const matrix=(values,cols=2)=>`<span class="math-matrix ${cols===1?'ket-vector':''}" role="math" aria-label="${cols===1?'Zustandsvektor':'Matrix'}: ${values.map(complex).join('; ')}">${values.map(v=>`<span>${complex(v)}</span>`).join('')}</span>`;
const ket=p=>`(${complex(p[0])})|0⟩ + (${complex(p[1])})|1⟩`;
const product=(u,p,row)=>`(${complex(u[row*2])}) · (${complex(p[0])}) + (${complex(u[row*2+1])}) · (${complex(p[1])})`;
function probabilities(p){
  return p.map((v,i)=>`P(${i}) = |${i===0?'α':'β'}|² = (${number(v[0])})² + (${number(v[1])})² ≈ <b>${(100*(v[0]**2+v[1]**2)).toFixed(2)} %</b>`).join('<br>');
}
export function buildMath(run,config,title,seek) {
  $('pure-math-guide').hidden=!!run.noise;
  $('noise-math-guide').hidden=!run.noise;
  $('math-steps-hint').textContent=run.noise?'Klappe einen Puls auf, um die Dichtematrix vor und nach dem verrauschten Puls zu vergleichen. Der laufende Puls ist grün markiert.':'Klappe einen Puls auf, um die eingesetzten Zahlen und beide Zeilen der Matrixmultiplikation zu sehen. Der laufende Puls ist grün markiert.';
  if(run.noise)return buildNoiseMath(run,config,title,seek);
  const math=prepareMath(run,config.theta,config.phi);
  $('math-initial').innerHTML=`<p>Mit θ = ${config.theta}° und φ = ${config.phi}°:</p><div class="math-equation">|ψ₀⟩ = ${matrix(math.initial,1)} = <span>${ket(math.initial)}</span></div><p class="hint">Oben steht α, unten β. i² = −1; für eine komplexe Zahl a + bi gilt |a + bi|² = a² + b².</p>`;
  $('math-steps').replaceChildren(...run.segments.map((s,i)=>{
    const details=document.createElement('details');details.className='math-step';details.open=run.segments.length===1;
    const {u,before,after}=s.math;
    const analytical=config.detuning===0||s.pulse.axis!=='xy'||s.pulse.shape==='square';
    const angle=s.pulse.axis==='wait'?0:s.pulse.angle*Math.PI/180,phase=s.pulse.phase*Math.PI/180,delta=2*Math.PI*config.detuning*s.pulse.duration/1000;
    const vector=s.pulse.axis==='xy'?[angle*Math.cos(phase),angle*Math.sin(phase),delta]:[0,0,delta+(s.pulse.axis==='z'?angle:0)];
    const a=Math.hypot(...vector);
    const parameters=analytical?`<p class="math-parameters">Eingesetzt: A = ${number(a)} rad; n = (${vector.map(v=>number(a?v/a:0)).join(', ')}); c = ${number(Math.cos(a/2))}; s = ${number(Math.sin(a/2))}.${a<1e-12?' Bei A = 0 ist die Achse beliebig und U = I.':''}</p>`:'';
    const summary=document.createElement('summary');summary.textContent=`${i+1}. ${title(s.pulse)} · ${s.start}–${s.end} ns`;
    const body=document.createElement('div');body.innerHTML=`<p>${analytical?'Für diesen Puls gilt U = cos(A/2)I − i sin(A/2)(n · σ).':'Bei einem geformten, verstimmten XY-Puls ändert sich die effektive Drehachse. Deshalb wird U aus kleinen Zeitschritten zusammengesetzt: U ≈ Uₘ · … · U₂ · U₁.'}</p><div class="math-equation"><span>|ψ${i+1}⟩ = U${i+1}|ψ${i}⟩ ≈</span>${matrix(u)}<span>·</span>${matrix(before,1)}<span>=</span>${matrix(after,1)}</div><div class="math-expansion"><p>α${i+1} ≈ ${product(u,before,0)} = <b>${complex(after[0])}</b></p><p>β${i+1} ≈ ${product(u,before,1)} = <b>${complex(after[1])}</b></p></div><p class="hint">Multipliziere jede Matrixzeile mit dem Eingangsvektor: erster Eintrag mal α plus zweiter Eintrag mal β. Angezeigt sind auf vier Dezimalstellen gerundete Werte; gerechnet wird mit voller Genauigkeit.</p><p class="math-equation">|ψ${i+1}⟩ ≈ ${ket(after)}</p><p>${probabilities(after)}</p>`;
    body.insertAdjacentHTML('afterbegin',parameters);
    if(s.pulse.axis==='wait'){
      const info=document.createElement('p');info.textContent=config.detuning===0?'Ohne Verstimmung: U = I. Die Wartezeit verändert den Zustand nicht.':`Wartezeit: U = diag(e^(−iΔτ/2), e^(+iΔτ/2)), mit Δτ = ${(2*Math.PI*config.detuning*s.pulse.duration/1000).toFixed(4)} rad.`;body.prepend(info);
    }
    const b=document.createElement('button');b.textContent='Diesen Zustand auf der Kugel zeigen';b.onclick=()=>seek(s.end);body.append(b);details.append(summary,body);return details;
  }));
  const count=run.segments.length;
  $('math-final').innerHTML=`<h3>Endzustand nach ${count} ${count===1?'Puls':'Pulsen'}</h3><p class="math-equation">${count>1?`|ψ${count}⟩ = U${count} · … · U₁ |ψ₀⟩`:count===1?'|ψ₁⟩ = U₁ |ψ₀⟩':'|ψEnde⟩ = |ψ₀⟩'}</p><p>Die rechte Matrix wirkt zuerst. Jeder Ausgangszustand wird zum Eingang des nächsten Pulses.</p><div class="math-equation">|ψEnde⟩ ≈ ${matrix(math.final,1)} = <span>${ket(math.final)}</span></div><p>${probabilities(math.final)}</p><p class="hint">Eine gemeinsame globale Phase ändert die Messwahrscheinlichkeiten und den Bloch-Vektor nicht. Darum sind zum Beispiel −i|1⟩ und |1⟩ derselbe Punkt auf der Kugel.</p>`;
  return math;
}
export function updateMath(run,math,time){
  if(run.noise){updateNoiseMath(run,time);return;}
  const p=ketAtTime(run,math,time);
  $('math-now-time').textContent=`t = ${time.toFixed(1)} ns`;
  $('math-now-ket').textContent=`|ψ(t)⟩ ≈ ${ket(p)}`;
  $('math-now-probabilities').innerHTML=probabilities(p);
  for(const [i,d] of [...$('math-steps').children].entries()){
    const s=run.segments[i];d.classList.toggle('current-step',time>=s.start&&time<s.end);d.classList.toggle('finished-step',time>=s.end);
  }
}
const density=r=>[[(1+r[2])/2,0],[r[0]/2,-r[1]/2],[r[0]/2,r[1]/2],[(1-r[2])/2,0]];
const purity=r=>(1+r.reduce((sum,v)=>sum+v*v,0))/2;
function mixedProbabilities(r){return `P(0) = ρ₀₀ ≈ ${((1+r[2])*50).toFixed(2)} % · P(1) = ρ₁₁ ≈ ${((1-r[2])*50).toFixed(2)} %<br>Reinheit Tr(ρ²) = (1 + |r|²)/2 ≈ ${purity(r).toFixed(4)}`;}
function buildNoiseMath(run,config,title,seek){
  const n=run.noise,eq=n.longitudinal?n.t1/n.longitudinal:0;
  $('noise-math-guide').innerHTML=`<h3>Mit Rauschen: vom Zustandsvektor zur Dichtematrix</h3><p>Die Kugel zeigt den gemittelten Zustand vieler gleich vorbereiteter Qubits. Er kann gemischt sein und ist dann nicht durch ein einziges Paar α, β beschreibbar. Wir verwenden ρ = ½(I + xσx + yσy + zσz).</p><div class="math-equation">ρ = <span class="math-matrix" role="math" aria-label="Dichtematrix"><span>(1 + z)/2</span><span>(x − iy)/2</span><span>(x + iy)/2</span><span>(1 − z)/2</span></span></div><p>Der Hamiltonoperator dreht den Vektor wie zuvor. Zwischen den Rotationen wirkt ein kontinuierliches, gedächtnisloses Rauschmodell (Markov-Modell). In jedem kleinen Schritt wird zuerst eine halbe Rauschzeit, dann die Rotation und danach die zweite halbe Rauschzeit angewendet.</p><p class="math-equation">x′ = x e<sup>−Γ₂δt</sup>, y′ = y e<sup>−Γ₂δt</sup><br>z′ = z∞ + (z − z∞)e<sup>−Γ₁δt</sup></p><p>Γ₂ = 1/(2T₁) + 1/Tφ + 1/Tdep = ${number(n.transverse)} ns⁻¹; Γ₁ = 1/T₁ + 1/Tdep = ${number(n.longitudinal)} ns⁻¹; z∞ = ${number(eq)}. Deaktivierte Kanäle tragen die Rate 0 bei. Ohne longitudinales Rauschen bleibt z unverändert.</p><p>Ohne Antrieb gelten diese Exponentialgesetze über die gesamte Wartezeit exakt (eine Verstimmung dreht zusätzlich x und y). Während Pulsen wird die gemeinsame Wirkung numerisch angenähert. Tφ beschreibt zusätzliche reine Dephasierung; T₂ ergibt sich aus 1/T₂ = 1/(2T₁) + 1/Tφ + 1/Tdep.</p>`;
  $('math-initial').innerHTML=`<p>Mit θ = ${config.theta}° und φ = ${config.phi}° startet das Qubit rein:</p><div class="math-equation">ρ₀ = ${matrix(density(run.initial))}</div><p>${mixedProbabilities(run.initial)}</p>`;
  $('math-steps').replaceChildren(...run.segments.map((s,i)=>{
    const before=atTime(run,s.start).r,after=atTime(run,s.end).r;
    const d=document.createElement('details');d.className='math-step';d.open=run.segments.length===1;
    const summary=document.createElement('summary');summary.textContent=`${i+1}. ${title(s.pulse)} · ${s.start}–${s.end} ns`;
    const body=document.createElement('div');body.innerHTML=`<p>Rotation und Rauschen wirken während der gesamten Dauer von ${s.pulse.duration} ns.</p><div class="math-equation">ρ vorher = ${matrix(density(before))}<span>ρ nachher ≈</span>${matrix(density(after))}</div><p>${mixedProbabilities(after)}</p><p class="hint">Diagonalwerte sind die Messwahrscheinlichkeiten. Die komplexen Nebendiagonalwerte beschreiben Kohärenz. Gerundet auf vier Dezimalstellen.</p>`;
    const b=document.createElement('button');b.textContent='Diesen Zustand auf der Kugel zeigen';b.onclick=()=>seek(s.end);body.append(b);d.append(summary,body);return d;
  }));
  $('math-final').innerHTML=`<h3>Endzustand mit Rauschen</h3><div class="math-equation">ρEnde ≈ ${matrix(density(run.final))}</div><p>${mixedProbabilities(run.final)}</p><p>Ein Vektor im Inneren der Kugel beschreibt einen gemischten Zustand: Reinheit &lt; 1. Der Mittelpunkt ρ = I/2 ist maximal gemischt (Reinheit ½). Relaxation kann langfristig wieder zum reinen Grundzustand |0⟩ führen.</p>`;
  return {mixed:true};
}
function updateNoiseMath(run,time){
  const r=atTime(run,time).r;
  $('math-now-time').textContent=`t = ${time.toFixed(1)} ns`;
  $('math-now-ket').innerHTML=`ρ(t) ≈ ${matrix(density(r))}`;
  $('math-now-probabilities').innerHTML=mixedProbabilities(r);
  for(const [i,d]of [...$('math-steps').children].entries()){const s=run.segments[i];d.classList.toggle('current-step',time>=s.start&&time<s.end);d.classList.toggle('finished-step',time>=s.end);}
}
