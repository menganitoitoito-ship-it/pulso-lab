
import { buildQuestions, domains } from './iq-bank.js';

const VERSION='pulso-ci-1';
const PREFIX='pulso-lab-ci-v1-';
const WEEK=7*86400000;
const fallback=new Map();
const escape = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
function read(key, defaultValue) {
  try { const raw=localStorage.getItem(PREFIX+key); return raw===null ? (fallback.get(key)??defaultValue) : JSON.parse(raw); }
  catch { return fallback.get(key)??defaultValue; }
}
function write(key,value) {
  fallback.set(key,value);
  try { localStorage.setItem(PREFIX+key,JSON.stringify(value)); } catch { }
}
function remove(key) {
  fallback.delete(key);
  try { localStorage.removeItem(PREFIX+key); } catch { }
}
export function getIQProgress(mode) {
  const saved=read('progress-'+mode,null);
  if(!saved || saved.version!==VERSION || Date.now()-saved.updated>WEEK) { remove('progress-'+mode); return null; }
  return saved;
}
export function discardIQProgress(mode) { remove('progress-'+mode); }
export function resetIQBank() { write('seen',[]); }

function generate(count, existing=[]) {
  const seen=new Set(read('seen',[])), excluded=new Set(existing.map(q=>q.id));
  const questions=buildQuestions(count,seen,excluded);
  questions.forEach(q=>seen.add(q.id));
  write('seen',[...seen]);
  return questions;
}

const glyphs={
  circle:'<circle r="12"/>',
  triangle:'<path d="M0 -15 14 12H-14Z"/>',
  square:'<rect x="-12" y="-12" width="24" height="24" rx="2"/>',
  diamond:'<path d="M0 -16 13 0 0 16 -13 0Z"/>',
  arrow:'<path d="M0 -17 15 0H7v16H-7V0h-8Z"/>',
  flag:'<path d="M-11 17v-34h5v3h20l-5 8 5 8H-6v15Z"/>',
  corner:'<path d="M-14 -15h9V6h20v9h-29Z"/>'
};
function renderTile(t) {
  const positions={1:[[0,0]],2:[[-14,0],[14,0]],3:[[0,-13],[-14,11],[14,11]],
    4:[[-13,-13],[13,-13],[-13,13],[13,13]],5:[[-15,-15],[15,-15],[0,0],[-15,15],[15,15]]};
  const scale=t.count===1 ? 1.25 : t.count===2 ? .72 : .52;
  const marks=(positions[t.count]||positions[1]).map(([x,y])=>`<g transform="translate(${x} ${y}) scale(${scale})">${glyphs[t.shape]||glyphs.circle}</g>`).join('');
  return `<svg class="iq-tile" viewBox="0 0 72 72" aria-hidden="true"><g transform="translate(36 36) rotate(${t.angle})" fill="currentColor">${marks}</g></svg>`;
}
function pixels(p) {
  return `<span class="iq-pixels" style="--pixel-size:${Math.sqrt(p.length)}" aria-label="Figura en cuadrícula">${p.map(on=>`<i class="${on?'on':''}"></i>`).join('')}</span>`;
}
function option(value) {
  if(typeof value==='object' && value?.tile) return renderTile(value.tile);
  if(typeof value==='object' && value?.pixels) return pixels(value.pixels);
  return escape(value);
}
function figure(f) {
  if(!f) return '';
  if(f.type==='matrix') return `<div class="iq-matrix">${[...f.cells,null].map(c=>`<div>${c?option(c):'?'}</div>`).join('')}</div>`;
  if(f.type==='single') return `<div class="iq-single">${option(f.item)}</div>`;
  if(f.type==='pixels') return `<div class="iq-single">${pixels(f.pixels)}</div>`;
  if(f.type==='text') return `<pre class="iq-text">${escape(f.text)}</pre>`;
  if(f.type==='board') return `<div class="iq-board" style="--size:${f.size}">${Array.from({length:f.size*f.size},(_,i)=>
    `<span class="${f.blocks.includes(i)?'blocked':i===f.start||i===f.goal?'endpoint':''}">${i===f.start?'A':i===f.goal?'B':f.blocks.includes(i)?'×':''}</span>`).join('')}</div>`;
  return '';
}

export function mountIQ(root, test, onFinish, options={}) {
  const mode=test.id, total=mode==='ci-rapido'?49:119;
  let alive=true, timer=null, state;
  const cleanup=()=>{alive=false;clearTimeout(timer);};
  const persist=()=>{state.updated=Date.now();write('progress-'+mode,state);};
  const create=()=>{
    if(options.continuation && mode==='ci-completo') {
      const first=options.continuation.questions, answers=options.continuation.answers;
      return {version:VERSION,questions:[...first,...generate(70,first)],answers:[...answers,...Array(70).fill(null)],index:49};
    }
    return {version:VERSION,questions:generate(total),answers:Array(total).fill(null),index:0};
  };
  try { state=options.resume ? getIQProgress(mode)||create() : create(); }
  catch(error) {
    root.innerHTML=`<div class="empty-state"><h2>No se pudo preparar la sesión</h2><p>${escape(error.message)}</p><button class="secondary" id="reset-iq-bank">Reiniciar registro de preguntas</button></div>`;
    root.querySelector('#reset-iq-bank').addEventListener('click',()=>{resetIQBank();mountIQ(root,test,onFinish,options);});
    return cleanup;
  }
  persist();
  const complete=()=>{
    const byDomain=domains.map(d=>{
      const indices=state.questions.map((q,i)=>q.domain===d.id?i:-1).filter(i=>i>=0);
      return {id:d.id,name:d.name,total:indices.length,correct:indices.filter(i=>state.answers[i]===state.questions[i].correct).length};
    });
    const correct=byDomain.reduce((n,d)=>n+d.correct,0);
    const skipped=state.answers.filter(a=>a===-1).length;
    const items=state.questions.map((q,i)=>({
      prompt:q.prompt,figure:q.figure||null,correctAnswer:q.options[q.correct],
      chosen:state.answers[i]>=0?q.options[state.answers[i]]:null,
      right:state.answers[i]===q.correct,explanation:q.explanation,domain:q.domain
    }));
    const report={version:VERSION,total:state.questions.length,correct,skipped,byDomain,items};
    const continuation=mode==='ci-rapido'?{questions:state.questions,answers:state.answers}:null;
    remove('progress-'+mode); cleanup();
    onFinish({score:Number((correct/state.questions.length*100).toFixed(2)),
      detail:`${correct} de ${state.questions.length} aciertos · ${skipped} sin responder`,report,continuation});
  };
  const render=()=>{
    clearTimeout(timer);
    const i=state.index, q=state.questions[i], selected=state.answers[i];
    const domain=domains.find(d=>d.id===q.domain);
    root.innerHTML=`<div class="iq-progress"><div><strong>Pregunta ${i+1} de ${total}</strong><span>${escape(domain.name)}</span></div>
      <div class="iq-track"><i style="width:${(i+1)/total*100}%"></i></div></div>
      <div class="iq-question"><div class="section-kicker">DIFICULTAD ${q.level+1} DE 5</div><h2>${escape(q.prompt)}</h2>
      ${figure(q.figure)}${q.stimulus?'<div class="iq-stimulus" id="iq-stimulus"></div>':''}
      <div class="iq-options">${q.options.map((v,n)=>`<button data-option="${n}" class="${selected===n?'chosen':''}" aria-pressed="${selected===n}" ${q.stimulus&&selected===null?'disabled':''}><b>${String.fromCharCode(65+n)}</b><span>${option(v)}</span></button>`).join('')}</div></div>
      <div class="iq-navigation"><button class="secondary" id="iq-prev" ${i===0?'disabled':''}>Anterior</button>
      <button class="text-button" id="iq-skip">No lo sé</button>
      <button class="primary" id="iq-next" ${selected===null?'disabled':''}>${i===total-1?'Finalizar':'Siguiente'}</button></div>
      <p class="iq-autosave">El progreso se guarda en este navegador durante 7 días.</p>`;
    const options=[...root.querySelectorAll('[data-option]')], next=root.querySelector('#iq-next');
    const choose=n=>{
      state.answers[i]=n; persist(); next.disabled=false;
      options.forEach((b,j)=>{b.classList.toggle('chosen',j===n);b.setAttribute('aria-pressed',String(j===n));});
    };
    options.forEach(b=>b.addEventListener('click',()=>choose(Number(b.dataset.option))));
    const advance=()=>{
      if(i===total-1) {
        const empty=state.answers.findIndex(a=>a===null);
        if(empty>=0) {state.index=empty;persist();render();return;}
        complete(); return;
      }
      state.index=i+1;persist();render();
    };
    next.addEventListener('click',advance);
    root.querySelector('#iq-prev').addEventListener('click',()=>{if(i>0){state.index=i-1;persist();render();}});
    root.querySelector('#iq-skip').addEventListener('click',()=>{state.answers[i]=-1;persist();advance();});
    if(q.stimulus) {
      const box=root.querySelector('#iq-stimulus');
      const hide=()=>{
        box.innerHTML='<button class="secondary" id="show-sequence">Ver secuencia de nuevo</button>';
        options.forEach(b=>b.disabled=false);
        box.querySelector('button').addEventListener('click',reveal);
      };
      const reveal=()=>{
        box.innerHTML=`<div class="iq-memory">${escape(q.stimulus.text)}</div><small>Memoriza la secuencia</small>`;
        options.forEach(b=>b.disabled=true);
        timer=setTimeout(()=>{if(alive) hide();},q.stimulus.ms);
      };
      if(selected===null) reveal(); else hide();
    }
  };
  render();
  return cleanup;
}

export function renderIQReport(report) {
  if(!report?.byDomain) return '';
  return `<div class="panel iq-report"><h2>Resultados por área</h2>
    <p>Porcentaje de aciertos en los ejercicios de cada área. Las áreas se solapan y esta puntuación no equivale a un CI estandarizado.</p>
    <div class="iq-domain-list">${report.byDomain.map(d=>`<div><span>${escape(d.name)}</span><div class="iq-track"><i style="width:${100*d.correct/d.total}%"></i></div><strong>${d.correct}/${d.total}</strong></div>`).join('')}</div>
    <details class="iq-review"><summary>Revisar las ${report.total} preguntas</summary>
    ${report.items.map((q,i)=>`<details class="iq-review-item"><summary>${i+1}. ${escape(q.prompt)} <span>${q.right?'Correcta':q.chosen===null?'Sin responder':'Incorrecta'}</span></summary>
    ${figure(q.figure)}<p>Tu respuesta ${q.chosen===null?'Sin responder':option(q.chosen)}</p><p>Respuesta correcta ${option(q.correctAnswer)}</p><p>${escape(q.explanation)}</p></details>`).join('')}</details></div>`;
}
