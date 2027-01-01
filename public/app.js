
import { tests, categories, categoryName } from './catalog.js';
import { icon, logo, heroArt, cardArt } from './visuals.js';
import { createGameClock, mountGame } from './games.js';
import { mountIQ, getIQProgress, discardIQProgress, resetIQBank, renderIQReport } from './iq-game.js';
import { apiBase } from './runtime-config.js';
import { setupPWA } from './pwa.js';

setupPWA();
const apiURL = path => new URL(path, apiBase).href;

const main = document.querySelector('#main');
const header = document.querySelector('#site-header');
const footer = document.querySelector('#site-footer');
const storageKey = 'pulso-lab-history-v1';
const aliasKey = 'pulso-lab-alias-v1';
let memoryHistory = [];
let category = 'all', search = '', cleanupGame = null, currentResult = null;
let pendingContinuation = null;
let rankingRequest = 0, selectedRanking = tests[0].id, rankingPeriod = 'all', rankingDevice = 'all';

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
}
function getHistory() {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey) || '[]');
    return Array.isArray(data) ? data.filter(r => tests.some(t=>t.id===r.test)) : memoryHistory;
  } catch { return memoryHistory; }
}
function writeHistory(items) {
  memoryHistory = items;
  try { localStorage.setItem(storageKey, JSON.stringify(items)); return true; }
  catch { return false; }
}
function getAlias() {
  try { return localStorage.getItem(aliasKey) || ''; } catch { return ''; }
}
function setAlias(alias) {
  try { localStorage.setItem(aliasKey, alias); } catch { }
}
const findTest = id => tests.find(t=>t.id===id);
const formatScore = (score, unit) => `${Number(score).toLocaleString('es-ES', { maximumFractionDigits: 2 })} ${unit}`;
const dateText = value => new Date(value).toLocaleDateString('es-ES', {day:'numeric', month:'short', year:'numeric'});
const deviceType = () => matchMedia('(pointer: coarse)').matches ? 'mobile' : 'desktop';
const deviceName = id => ({mobile:'Táctil', desktop:'Ordenador', other:'Otro'})[id] || 'Otro';
const id = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const href = (page, value = '') => `#/${page}${value ? '/' + encodeURIComponent(value) : ''}`;
function go(page, value = '') { location.hash = href(page, value); }

function renderHeader(route) {
  const active = ['rankings','espacio'].includes(route) ? route : 'pruebas';
  header.innerHTML = `<div class="header-inner container">
    <a class="brand" href="#/" aria-label="Pulso Lab, inicio">${logo}<span>Pulso <b>Lab</b></span></a>
    <nav class="main-nav" aria-label="Navegación principal">
      <a class="${active==='pruebas'?'active':''}" href="#/pruebas" aria-label="Pruebas">${icon('grid',18)}<span>Pruebas</span></a>
      <a class="${active==='rankings'?'active':''}" href="#/rankings" aria-label="Rankings">${icon('trophy',18)}<span>Rankings</span></a>
      <a class="${active==='espacio'?'active':''}" href="#/espacio" aria-label="Mi espacio">${icon('user',18)}<span>Mi espacio</span></a>
    </nav>
    <button class="install-button" data-install-app aria-label="Instalar Pulso Lab">${icon('download',18)} <span>Instalar app</span></button>
    <div class="local-badge"><span class="status-dot"></span> Datos locales</div>
  </div>`;
}
footer.innerHTML = `<div class="container footer-inner"><span class="footer-brand">${logo} Pulso Lab</span><span>Pruebas y retos de habilidades</span><a href="#/privacidad">Datos y privacidad</a></div>`;

function card(test, index) {
  return `<a class="test-card" href="${href('prueba',test.id)}">
    <div class="card-art ${test.color}">${cardArt(test.art)}${test.id==='1-a-50'?'<span class="featured-label">✦ Destacada</span>':''}</div>
    <div class="card-body">
      <div class="card-meta"><span class="category-tag ${test.color}">${icon(categories.find(c=>c.id===test.category)?.icon,14)} ${categoryName(test.category)}</span><span class="duration">${icon('clock',14)} ${test.duration}</span></div>
      <h3>${test.name}</h3><p>${test.description}</p>
      <div class="card-action">Iniciar prueba <span>${icon('arrow',18)}</span></div>
    </div>
  </a>`;
}
function updateCatalog() {
  const grid = main.querySelector('#test-grid');
  if (!grid) return;
  const query = search.trim().toLocaleLowerCase('es');
  const filtered = tests.filter(t => (category==='all' || t.category===category) &&
    (!query || `${t.name} ${t.description} ${categoryName(t.category)}`.toLocaleLowerCase('es').includes(query)));
  main.querySelector('#result-count').textContent = `${filtered.length} ${filtered.length===1?'prueba':'pruebas'}`;
  grid.innerHTML = filtered.length ? filtered.map(card).join('') : `<div class="empty-state"><h3>No hay pruebas que coincidan</h3><p>Prueba otra búsqueda o selecciona una categoría diferente.</p></div>`;
  main.querySelectorAll('[data-category]').forEach(b=>b.classList.toggle('selected',b.dataset.category===category));
}
function home(scrollToCatalog) {
  main.innerHTML = `<section class="hero">
    <div class="hero-copy"><div class="eyebrow"><span></span> LABORATORIO DE HABILIDADES</div>
      <h1>Pon a prueba tu mente.</h1>
      <p>${apiBase ? 'Explora tus reflejos, memoria y razonamiento con retos interactivos. Juega gratis y comparte tus mejores resultados.' : 'Explora tus reflejos, memoria y razonamiento con retos interactivos. Juega gratis y guarda tus resultados en tu dispositivo.'}</p>
      <div class="hero-actions"><a class="primary" href="#/pruebas">${icon('grid',18)} Explorar pruebas</a><a class="hero-secondary" href="#/rankings">${icon('trophy',18)} Ver rankings</a></div>
    </div><div class="hero-illustration">${heroArt()}</div>
  </section>
  <section class="catalog" id="catalog">
    <div class="section-heading"><div><div class="section-kicker">CATÁLOGO</div><h2>Explora las pruebas <span id="result-count" class="count-pill"></span></h2></div>
      <label class="search-box">${icon('search',19)}<input id="search" type="search" placeholder="Buscar una prueba…" aria-label="Buscar una prueba" value="${escapeHTML(search)}"></label>
    </div>
    <div class="category-list" aria-label="Categorías">${categories.map(c=>`<button data-category="${c.id}" class="category-filter ${category===c.id?'selected':''}">${icon(c.icon,17)} ${c.name}</button>`).join('')}</div>
    <div class="test-grid" id="test-grid"></div>
  </section>`;
  updateCatalog();
  main.querySelector('#search').addEventListener('input',e=>{search=e.target.value; updateCatalog();});
  main.querySelector('.category-list').addEventListener('click',e=>{
    const button=e.target.closest('[data-category]'); if(!button) return;
    category=button.dataset.category; updateCatalog();
  });
  if(scrollToCatalog) requestAnimationFrame(()=>main.querySelector('#catalog')?.scrollIntoView({behavior:'smooth',block:'start'}));
}

const instructions = {
  numbers: 'Selecciona los números en orden. Hay 25 casillas. Al pulsar del 1 al 25, aparecerán del 26 al 50 en su lugar. Después desaparecerán al pulsarlos. El reloj empieza al abrir el tablero.',
  reaction: 'Pulsa para iniciar cada intento. Espera la señal y responde lo antes posible. Se calcula la media de cinco intentos.',
  sequence: 'Observa la secuencia de casillas y repítela en el mismo orden. Cada nivel añade un paso.',
  gridMemory: 'Observa las casillas iluminadas en orden y repite la secuencia cuando se indique.',
  questions: 'Selecciona una respuesta en cada pregunta. Al terminar verás tu porcentaje de aciertos.',
  clicks: 'Pulsa tantas veces como puedas durante diez segundos. El tiempo empieza con la primera pulsación.',
  targets: 'Pulsa cada objetivo que aparezca. El tiempo empieza con el primer acierto y dura veinte segundos.',
  digits: 'Memoriza el número antes de que desaparezca y escríbelo. Cada ronda añade un dígito.',
  pairs: 'Abre las cartas de dos en dos hasta encontrar las ocho parejas. El tiempo empieza al abrir el tablero.',
  rotation: 'Observa la figura de referencia y elige cuál de las opciones es la misma después de girarla.',
  odd: 'En cada ronda, selecciona el símbolo que sea diferente del resto.',
  count: 'Cuenta los símbolos indicados y escribe la cantidad en cada ronda.',
  estimate: 'Inicia el reloj y deténlo cuando creas que han pasado diez segundos.',
  rhythm: 'Escucha los cuatro pulsos y reproduce su intervalo con ocho pulsaciones.',
  typing: 'Copia el texto completo. La velocidad se calcula a partir de los caracteres correctos y el tiempo empleado.',
  mirror: 'Completa la mitad derecha de la cuadrícula como si la línea central fuera un espejo.',
  recall: 'Memoriza las ocho palabras durante doce segundos y selecciónalas después entre varias opciones.',
  inhibition: 'Pulsa cuando la señal diga «Pulsa» y espera cuando diga «Espera». Se presentan veinte señales.',
  numerosity: 'Observa los puntos durante un segundo y escribe cuántos has visto en cada ronda.',
  reading: 'Lee el texto que acompaña a cada pregunta y selecciona la respuesta correcta.',
  pitch: 'Escucha dos tonos y elige cuál es más agudo. Puedes reproducirlos de nuevo.',
  maze: 'Mueve el punto azul hasta la casilla verde. Usa las flechas del teclado o los botones de dirección.'
};
function testIntro(test) {
  const isIQ=test.game==='iq';
  const progress=isIQ ? getIQProgress(test.id) : null;
  const note = isIQ || test.id==='razonamiento-ci' ? `<div class="info-note">La prueba muestra aciertos por área. Las preguntas proceden de un banco de variantes originales y no cuentan todavía con baremos para calcular un CI estandarizado.</div>` : '';
  const audioNote = ['rhythm','pitch'].includes(test.game) || test.mode==='audio' ? '<div class="info-note">Activa el sonido de tu dispositivo para escuchar las señales.</div>' : '';
  main.innerHTML = `<div class="subpage"><a class="back-link" href="#/pruebas">${icon('back',17)} Todas las pruebas</a>
    <div class="intro-panel"><div class="intro-art ${test.color}">${cardArt(test.art)}</div>
      <div class="intro-copy"><span class="category-tag ${test.color}">${categoryName(test.category)}</span><h1>${test.name}</h1><p>${test.description}</p>
      <div class="intro-meta">${icon('clock',17)} ${test.duration} <span>·</span> ${icon('chart',17)} ${test.direction==='low'?'Menor puntuación es mejor':'Mayor puntuación es mejor'}</div></div></div>
    <div class="panel instructions"><h2>Cómo jugar</h2><p>${isIQ ? 'Resuelve cada pregunta a tu ritmo. Puedes volver atrás, elegir «No lo sé» y continuar otro día desde este navegador.' : instructions[test.game]}</p>${note}${audioNote}
    ${progress ? `<div class="info-note">Hay una sesión guardada en la pregunta ${progress.index+1} de ${progress.questions.length}. Empezar de nuevo sustituirá ese progreso.</div>
      <button class="primary" id="resume-iq">${icon('play',18)} Continuar sesión</button>` : ''}
    <button class="${progress?'secondary':'primary'}" id="start-game">${icon('play',18)} ${progress?'Empezar de nuevo':'Comenzar prueba'}</button>
    ${isIQ ? `<details class="bank-info"><summary>Banco de preguntas</summary><p>El banco genera variantes numéricas, visuales, lógicas y de memoria. Solo las ecuaciones lineales permiten 7.656 enunciados distintos. El navegador recuerda las preguntas generadas para evitar repetirlas.</p>
      <button class="secondary" id="reset-bank">Reiniciar registro de preguntas</button><span id="bank-status" role="status"></span></details>` : ''}</div></div>`;
  main.querySelector('#start-game').addEventListener('click',()=>startGame(test));
  main.querySelector('#resume-iq')?.addEventListener('click',()=>startGame(test,{resume:true}));
  main.querySelector('#reset-bank')?.addEventListener('click',()=>{
    const status=main.querySelector('#bank-status');
    status.innerHTML=' <button class="text-button" id="confirm-reset-bank">Confirmar reinicio</button>';
    status.querySelector('button').addEventListener('click',()=>{resetIQBank();status.textContent=' Registro reiniciado.';});
  });
}
function startGame(test, options={}) {
  main.innerHTML = `<div class="subpage"><div class="game-top"><button class="back-link" id="leave-game">${icon('back',17)} Salir de la prueba</button><span>${test.name}</span></div>
    <div class="panel game-panel"><div class="live-clock" role="timer" aria-live="off">
      <span>${icon('clock',18)} <span data-clock-label>Tiempo de sesión</span></span><strong data-clock-value>00:00.0</strong>
    </div><div id="game"></div></div></div>`;
  const clock=createGameClock(main.querySelector('.live-clock'),test);
  main.querySelector('#leave-game').addEventListener('click',()=>{ cleanupGame?.(); cleanupGame=null; testIntro(test); });
  const complete=result=>{
    clock.dispose();
    cleanupGame=null;
    currentResult = { id:id(), test:test.id, score:result.score, detail:result.detail, date:new Date().toISOString(), device:deviceType(), saved:false, published:false, report:result.report, iqSession:result.continuation };
    go('resultado');
  };
  const disposeGame = test.game==='iq' ? mountIQ(main.querySelector('#game'),test,complete,options) : mountGame(main.querySelector('#game'),test,complete,clock);
  cleanupGame=()=>{clock.dispose();disposeGame?.();};
}
function saveResult(result) {
  const history=getHistory(), index=history.findIndex(r=>r.id===result.id);
  result.saved=true;
  const {iqSession, ...copy}={...result};
  if(index>=0) history[index]=copy; else history.unshift(copy);
  return writeHistory(history.slice(0,500));
}
function resultPage() {
  const r=currentResult, test=r && findTest(r.test);
  if(!test) { main.innerHTML='<div class="subpage"><div class="panel empty-state"><h2>No hay un resultado abierto</h2><a class="primary" href="#/pruebas">Explorar pruebas</a></div></div>'; return; }
  main.innerHTML = `<div class="subpage"><a class="back-link" href="#/pruebas">${icon('back',17)} Todas las pruebas</a>
    <div class="panel result-panel"><div class="result-icon">${icon('check',28)}</div><div class="section-kicker">PRUEBA COMPLETADA</div>
      <h1>${test.name}</h1><div class="score">${formatScore(r.score,test.unit)}</div><p>${escapeHTML(r.detail)}</p>
      <div class="result-actions"><button class="primary" id="save-local" ${r.saved?'disabled':''}>${icon('save',18)} ${r.saved?'Guardado localmente':'Guardar en mi dispositivo'}</button>
      <a class="secondary" href="${href('prueba',test.id)}">${icon('rotate',18)} Repetir</a>
      ${r.iqSession ? '<button class="secondary" id="continue-iq">Continuar hasta 119 preguntas</button>' : ''}</div>
    </div>
    ${renderIQReport(r.report)}
    ${r.report && apiBase ? `<div class="panel publish-panel"><h2>Comparación con la web</h2>
      <p>Consulta un índice orientativo basado en los resultados publicados de esta modalidad. Tu puntuación se compara en este dispositivo.</p>
      <button class="secondary" id="compare-iq">Consultar referencia</button><div id="iq-reference" role="status"></div></div>` : ''}
    ${apiBase ? `<div class="panel publish-panel"><h2>Publicar en el ranking</h2>
      <p>Si decides publicar, tu alias, prueba, puntuación, tipo de dispositivo y fecha serán visibles para otras personas. El historial detallado seguirá en tu dispositivo.</p>
      ${r.published?`<div class="info-note">Resultado publicado. <a href="${href('rankings',test.id)}">Ver ranking</a></div>`:
      `<form id="publish-form" class="publish-form"><label>Alias público<input id="alias" minlength="2" maxlength="24" required placeholder="Elige un alias" value="${escapeHTML(getAlias())}"></label>
      <button class="secondary" type="submit">${icon('globe',18)} Guardar y publicar</button></form><p id="publish-status" class="form-status" role="status"></p>`}
    </div>` : '<div class="panel publish-panel"><h2>Ranking compartido</h2><p>Esta edición funciona en modo local. Puedes guardar tu resultado en Mi espacio.</p></div>'}</div>`;
  main.querySelector('#save-local').addEventListener('click',()=>{
    const ok=saveResult(r); resultPage();
    if(!ok) main.querySelector('.publish-panel p').textContent='El navegador no permitió guardar el historial de forma permanente.';
  });
  main.querySelector('#continue-iq')?.addEventListener('click',()=>{
    pendingContinuation=r.iqSession; go('prueba','ci-completo');
  });
  main.querySelector('#compare-iq')?.addEventListener('click',async e=>{
    const button=e.currentTarget, box=main.querySelector('#iq-reference');
    button.disabled=true; box.textContent='Consultando…';
    try {
      const response=await fetch(apiURL('iq-reference')+'?'+new URLSearchParams({test:r.test}));
      if(!response.ok) throw new Error();
      const ref=await response.json();
      if(!box.isConnected) return;
      if(!ref.available) {
        box.innerHTML=`<div class="info-note">Hay ${ref.n} alias con resultados publicados. Se necesitan al menos 100 y variación en las puntuaciones para mostrar el índice.</div>`;
      } else {
        const index=Math.round(100+15*(r.score-ref.mean)/ref.sd);
        box.innerHTML=`<div class="info-note"><strong>Índice orientativo de la web · ${index}</strong>
          <p>Referencia de ${ref.n} alias que publicaron su último resultado en esta modalidad. La escala tiene media 100 y desviación 15 en esa muestra.</p>
          <p>La muestra es voluntaria y las variantes aún no están equiparadas. Este índice no es un CI estandarizado.</p></div>`;
      }
    } catch { if(box.isConnected) box.textContent='No se pudo consultar la referencia.'; }
    finally {button.disabled=false;}
  });
  main.querySelector('#publish-form')?.addEventListener('submit',async e=>{
    e.preventDefault();
    const alias=main.querySelector('#alias').value.trim(), status=main.querySelector('#publish-status'), button=e.submitter;
    if(!/^[\p{L}\p{N} _.-]{2,24}$/u.test(alias)) {status.textContent='Usa de 2 a 24 letras, números, espacios, puntos, guiones o guiones bajos.';return;}
    button.disabled=true; status.textContent='Publicando…';
    try {
      const response=await fetch(apiURL('rankings'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({test:r.test,nickname:alias,score:r.score,device:r.device})});
      const data=await response.json(); if(!response.ok) throw new Error(data.error || 'No se pudo publicar.');
      r.published=true; setAlias(alias); const stored=saveResult(r);
      if(currentResult===r && main.querySelector('#publish-form')) { resultPage(); if(!stored) main.querySelector('.publish-panel p').textContent='Publicado. El historial local no está disponible en este navegador.'; }
    } catch(error) { status.textContent=error.message || 'No se pudo publicar.'; button.disabled=false; }
  });
}

function rankings(testId) {
  if(!apiBase) {
    main.innerHTML=`<div class="subpage"><div class="page-heading"><div class="section-kicker">CLASIFICACIÓN</div><h1>Rankings globales</h1></div>
      <div class="panel empty-state"><div class="empty-icon">${icon('trophy',26)}</div><h3>Ranking compartido no conectado</h3>
      <p>Esta edición de la web funciona con datos locales. Los rankings globales requieren conectar un servicio de resultados.</p>
      <a class="primary" href="#/espacio">Ir a mi espacio</a></div></div>`;
    return;
  }
  if(findTest(testId)) selectedRanking=testId;
  const test=findTest(selectedRanking) || tests[0];
  main.innerHTML = `<div class="subpage wide-page"><div class="page-heading"><div class="section-kicker">CLASIFICACIÓN PÚBLICA</div><h1>Rankings globales</h1><p>Consulta los resultados que otras personas han decidido compartir.</p></div>
    <div class="panel ranking-panel"><div class="ranking-filters">
      <label>Prueba<select id="rank-test">${tests.map(t=>`<option value="${t.id}" ${t.id===test.id?'selected':''}>${t.name}</option>`).join('')}</select></label>
      <label>Periodo<select id="rank-period"><option value="all">Histórico</option><option value="week">Últimos 7 días</option><option value="month">Últimos 30 días</option></select></label>
      <label>Dispositivo<select id="rank-device"><option value="all">Todos</option><option value="desktop">Ordenador</option><option value="mobile">Táctil</option><option value="other">Otro</option></select></label>
    </div><div class="ranking-caption"><span>${icon('trophy',19)} ${test.name}</span><small>${test.direction==='low'?'Menor puntuación primero':'Mayor puntuación primero'}</small></div>
    <div id="ranking-results" aria-live="polite"></div></div></div>`;
  const period=main.querySelector('#rank-period'), device=main.querySelector('#rank-device');
  period.value=rankingPeriod; device.value=rankingDevice;
  main.querySelector('#rank-test').addEventListener('change',e=>{selectedRanking=e.target.value; go('rankings',selectedRanking);});
  period.addEventListener('change',()=>{rankingPeriod=period.value; loadRankings(test);});
  device.addEventListener('change',()=>{rankingDevice=device.value; loadRankings(test);});
  loadRankings(test);
}
async function loadRankings(test) {
  const box=main.querySelector('#ranking-results'), request=++rankingRequest;
  box.innerHTML='<div class="empty-state"><p>Cargando resultados…</p></div>';
  try {
    const params=new URLSearchParams({test:test.id,period:rankingPeriod,device:rankingDevice});
    const response=await fetch(apiURL('rankings')+'?'+params);
    if(!response.ok) throw new Error();
    const data=await response.json();
    if(request!==rankingRequest || !box.isConnected) return;
    if(!data.entries.length) {
      box.innerHTML=`<div class="empty-state"><div class="empty-icon">${icon('trophy',26)}</div><h3>Aún no hay resultados</h3><p>Los resultados publicados para esta selección aparecerán aquí.</p><a class="primary" href="${href('prueba',test.id)}">${icon('play',17)} Jugar esta prueba</a></div>`;
      return;
    }
    box.innerHTML=`<div class="table-wrap"><table><thead><tr><th>Posición</th><th>Alias</th><th>Resultado</th><th>Dispositivo</th><th>Fecha</th></tr></thead><tbody>${data.entries.map((r,i)=>`<tr><td><span class="rank-number ${i<3?'top':''}">${i+1}</span></td><td>${escapeHTML(r.nickname)}</td><td><strong>${formatScore(r.score,test.unit)}</strong></td><td>${deviceName(r.device)}</td><td>${dateText(r.date)}</td></tr>`).join('')}</tbody></table></div><p class="table-foot">Mostrando ${data.entries.length} de ${data.total} resultados publicados.</p>`;
  } catch {
    if(request!==rankingRequest || !box.isConnected) return;
    box.innerHTML='<div class="empty-state"><h3>No se pudo cargar el ranking</h3><p>Comprueba la conexión e inténtalo de nuevo.</p><button class="secondary" id="retry-ranking">Reintentar</button></div>';
    box.querySelector('button').addEventListener('click',()=>loadRankings(test));
  }
}
function workspace() {
  const history=getHistory();
  main.innerHTML=`<div class="subpage wide-page"><div class="page-heading"><div class="section-kicker">EN ESTE DISPOSITIVO</div><h1>Mi espacio</h1><p>Tu historial personal se guarda en este navegador.</p></div>
    <div class="stat-row"><div class="panel stat">${icon('layers',23)}<strong>${history.length}</strong><span>Resultados guardados</span></div>
    <div class="panel stat">${icon('grid',23)}<strong>${new Set(history.map(r=>r.test)).size}</strong><span>Pruebas realizadas</span></div>
    <div class="panel stat">${icon('globe',23)}<strong>${history.filter(r=>r.published).length}</strong><span>Publicados</span></div></div>
    <div class="panel history-panel"><div class="history-heading"><h2>Historial</h2>${history.length?'<div class="history-actions"><button class="secondary" id="export-history">Exportar</button><button class="secondary" id="clear-history">Borrar</button></div>':''}</div>
    ${history.length?`<div class="table-wrap"><table><thead><tr><th>Prueba</th><th>Resultado</th><th>Fecha</th><th>Estado</th><th></th></tr></thead><tbody>${history.map((r,i)=>{const t=findTest(r.test);return `<tr><td>${t.name}</td><td><strong>${formatScore(r.score,t.unit)}</strong></td><td>${dateText(r.date)}</td><td>${r.published?'Publicado':'Local'}</td><td><button class="text-button" data-history="${i}">Ver</button></td></tr>`;}).join('')}</tbody></table></div>`:`<div class="empty-state"><div class="empty-icon">${icon('layers',26)}</div><h3>Tu historial está vacío</h3><p>Completa una prueba y guarda el resultado para verlo aquí.</p><a class="primary" href="#/pruebas">Explorar pruebas ${icon('arrow',17)}</a></div>`}
    <div id="clear-prompt"></div></div></div>`;
  main.querySelectorAll('[data-history]').forEach(b=>b.addEventListener('click',()=>{currentResult={...history[Number(b.dataset.history)]}; go('resultado');}));
  main.querySelector('#export-history')?.addEventListener('click',()=>{
    const blob=new Blob([JSON.stringify(history,null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob), a=document.createElement('a'); a.href=url; a.download='pulso-lab-historial.json'; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  main.querySelector('#clear-history')?.addEventListener('click',()=>{
    const prompt=main.querySelector('#clear-prompt');
    prompt.innerHTML='<div class="info-note">Se borrará el historial de este navegador. Los resultados publicados seguirán en el ranking.<div class="result-actions"><button class="secondary" id="cancel-clear">Cancelar</button><button class="primary" id="confirm-clear">Borrar historial local</button></div></div>';
    prompt.querySelector('#cancel-clear').addEventListener('click',()=>prompt.innerHTML='');
    prompt.querySelector('#confirm-clear').addEventListener('click',()=>{writeHistory([]);workspace();});
  });
}
function privacy() {
  main.innerHTML=`<div class="subpage"><div class="page-heading"><div class="section-kicker">INFORMACIÓN</div><h1>Datos y privacidad</h1></div>
    <div class="panel prose"><h2>Tu dispositivo</h2><p>Los resultados que guardas en tu espacio permanecen en el almacenamiento de este navegador. Puedes exportarlos o borrarlos desde Mi espacio. Si borras los datos del navegador, también se borrará ese historial.</p>
    <p>Las pruebas de CI guardan el progreso durante siete días y un registro local de identificadores de preguntas para reducir las repeticiones. Puedes reiniciar ese registro desde la pantalla de la prueba.</p>
    ${apiBase ? '<h2>Publicación voluntaria</h2><p>Al publicar se envían al servidor tu alias, prueba, puntuación y tipo de dispositivo. El servidor añade la fecha. Estos datos aparecen en los rankings públicos. Los detalles de cada intento permanecen en tu navegador.</p>' : '<h2>Modo local</h2><p>Esta edición no envía resultados a un ranking compartido.</p>'}
    <h2>Rankings</h2><p>Los resultados publicados se almacenan en el servidor para que otras personas puedan consultarlos. Borrar el historial local no retira una publicación. Usa un alias que no incluya información personal.</p>
    <a class="secondary" href="#/espacio">Ir a mi espacio</a></div></div>`;
}
function route() {
  cleanupGame?.(); cleanupGame=null; rankingRequest++;
  const [page='', value=''] = location.hash.replace(/^#/, '').replace(/^\//, '').split('/').map(decodeURIComponent);
  renderHeader(page);
  if(page==='prueba' && findTest(value)) {
    if(value==='ci-completo' && pendingContinuation) {
      const continuation=pendingContinuation; pendingContinuation=null;
      startGame(findTest(value),{continuation});
    } else testIntro(findTest(value));
  }
  else if(page==='resultado') resultPage();
  else if(page==='rankings') rankings(value);
  else if(page==='espacio') workspace();
  else if(page==='privacidad') privacy();
  else home(page==='pruebas');
  if(page!=='pruebas') window.scrollTo(0,0);
}
document.querySelector('.skip-link').addEventListener('click',e=>{e.preventDefault();main.focus();});
window.addEventListener('hashchange',route);
route();
