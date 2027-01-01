const shuffle = list => {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};
const range = n => Array.from({ length: n }, (_, i) => i);
const random = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const round = (n, digits = 1) => Number(n.toFixed(digits));
const symbols = ['●', '◆', '▲', '■', '★', '✚', '♥', '☾'];

function arrow(angle) {
  return `<svg viewBox="0 0 48 48" aria-hidden="true"><g transform="rotate(${angle} 24 24)"><path d="M24 7 39 25H29v15H19V25H9Z" fill="currentColor"/></g></svg>`;
}
function shape(points, angle = 0) {
  return `<svg viewBox="0 0 80 80" aria-hidden="true"><g transform="rotate(${angle} 40 40)">${points.map(([x,y]) => `<rect x="${10+x*15}" y="${10+y*15}" width="14" height="14" rx="2" fill="currentColor"/>`).join('')}</g></svg>`;
}

function questionBank(mode) {
  const bank = {

    knowledge: [
      ['¿Qué planeta tiene el día más corto del sistema solar?', 'Júpiter', ['Tierra','Marte','Venus']],
      ['¿En qué continente se encuentra el desierto del Sahara?', 'África', ['Asia','Europa','América']],
      ['¿Quién escribió Don Quijote de la Mancha?', 'Miguel de Cervantes', ['Lope de Vega','Francisco de Quevedo','Gustavo Adolfo Bécquer']],
      ['¿Cuál es el símbolo químico del oro?', 'Au', ['Ag','Fe','Cu']],
      ['¿Qué órgano bombea la sangre en el cuerpo humano?', 'El corazón', ['El pulmón','El hígado','El riñón']],
      ['¿En qué océano está la isla de Madagascar?', 'Índico', ['Atlántico','Pacífico','Ártico']],
      ['¿Qué civilización construyó Machu Picchu?', 'Inca', ['Maya','Romana','Egipcia']],
      ['¿Cuántos lados tiene un hexágono?', '6', ['5','7','8']],
      ['¿Qué gas absorben las plantas durante la fotosíntesis?', 'Dióxido de carbono', ['Oxígeno','Helio','Hidrógeno']],
      ['¿Cuál es la capital de Japón?', 'Tokio', ['Kioto','Seúl','Pekín']],
      ['¿En qué siglo comenzó la Revolución francesa?', 'XVIII', ['XVI','XVII','XIX']],
      ['¿Qué instrumento mide la presión atmosférica?', 'Barómetro', ['Termómetro','Sismógrafo','Anemómetro']]
    ],
    series: [
      ['2, 4, 8, 16, …', '32', ['24','30','34']],
      ['3, 6, 9, 12, …', '15', ['14','16','18']],
      ['1, 1, 2, 3, 5, …', '8', ['6','7','10']],
      ['25, 20, 15, 10, …', '5', ['0','6','8']],
      ['1, 4, 9, 16, …', '25', ['20','24','36']],
      ['2, 5, 8, 11, …', '14', ['12','13','15']],
      ['64, 32, 16, 8, …', '4', ['2','6','12']],
      ['1, 3, 6, 10, …', '15', ['12','13','14']]
    ],
    verbal: [
      ['Pájaro es a nido como abeja es a…', 'colmena', ['flor','miel','ala']],
      ['Libro es a leer como canción es a…', 'escuchar', ['escribir','bailar','dibujar']],
      ['Ojo es a ver como oído es a…', 'oír', ['tocar','oler','hablar']],
      ['Médico es a hospital como profesor es a…', 'escuela', ['libro','pizarra','alumno']],
      ['Día es a noche como frío es a…', 'calor', ['hielo','invierno','viento']],
      ['Pez es a agua como ave es a…', 'aire', ['nido','pluma','árbol']],
      ['Teclado es a escribir como tijeras es a…', 'cortar', ['pegar','medir','pintar']],
      ['Semilla es a planta como huevo es a…', 'ave', ['nido','pluma','agua']]
    ],
    synonym: [
      ['Sereno', 'tranquilo', ['ruidoso','áspero','rápido']],
      ['Efímero', 'breve', ['eterno','amplio','lejano']],
      ['Preciso', 'exacto', ['confuso','tardío','débil']],
      ['Valiente', 'audaz', ['tímido','torpe','lento']],
      ['Escaso', 'poco', ['mucho','lleno','grande']],
      ['Deducir', 'inferir', ['olvidar','mezclar','ocultar']],
      ['Alegre', 'feliz', ['triste','serio','raro']],
      ['Ampliar', 'aumentar', ['reducir','borrar','atar']]
    ],
    deduction: [
      ['Todos los robles son árboles. Todos los árboles son plantas. ¿Qué se deduce?', 'Todos los robles son plantas', ['Todas las plantas son robles','Ningún roble es planta','Todos los árboles son robles']],
      ['Algunos músicos son docentes. Todos los docentes leen. ¿Qué se deduce?', 'Algunos músicos leen', ['Todos los músicos leen','Nadie lee','Todos los lectores son músicos']],
      ['Ningún círculo es un cuadrado. Esta figura es un círculo. ¿Qué se deduce?', 'No es un cuadrado', ['Es un cuadrado','Es un triángulo','No es un círculo']],
      ['Todos los gatos son mamíferos. Luna es un gato. ¿Qué se deduce?', 'Luna es mamífero', ['Luna es un perro','Luna es un ave','Todos los mamíferos son gatos']],
      ['Si llueve, el suelo se moja. Llueve. ¿Qué se deduce?', 'El suelo se moja', ['El suelo está seco','Hace sol','No llueve']],
      ['Ningún pez es ave. Algunos animales son peces. ¿Qué se deduce?', 'Algunos animales no son aves', ['Todos son aves','Ninguno es animal','Todos son peces']],
      ['Todos los cubos tienen caras. Esta figura es un cubo. ¿Qué se deduce?', 'Tiene caras', ['Es una esfera','No tiene caras','Todos los cuerpos son cubos']],
      ['Algunos libros son antiguos. Todos los libros se leen. ¿Qué se deduce?', 'Algunos objetos antiguos se leen', ['Todos son antiguos','Ningún libro se lee','Todo lo leído es antiguo']]
    ],
    alphabet: [
      ['Ordena: pera, uva, mango, limón. ¿Cuál va primero?', 'limón', ['pera','uva','mango']],
      ['Ordena: barco, dado, árbol, casa. ¿Cuál va tercero?', 'casa', ['árbol','barco','dado']],
      ['Ordena: nube, mesa, río, sol. ¿Cuál va segundo?', 'nube', ['mesa','río','sol']],
      ['Ordena: tren, taza, techo, tierra. ¿Cuál va primero?', 'taza', ['tren','techo','tierra']],
      ['Ordena: pato, pala, palo, paso. ¿Cuál va último?', 'pato', ['paso','pala','palo']],
      ['Ordena: flor, fuego, fruta, frío. ¿Cuál va primero?', 'flor', ['fuego','fruta','frío']],
      ['Ordena: sol, sal, silla, sopa. ¿Cuál va tercero?', 'sol', ['sal','silla','sopa']],
      ['Ordena: banco, barco, baile, bala. ¿Cuál va segundo?', 'baile', ['bala','banco','barco']]
    ]
  };
  if (mode === 'mixed') {
    return shuffle([...questionBank('series').slice(0, 4), ...questionBank('verbal').slice(0, 4),
      ...questionBank('deduction').slice(0, 4), ...questionBank('math').slice(0, 4), ...questionBank('matrix').slice(0, 4)]);
  }
  if (mode === 'math') return range(12).map(() => {
    const a = random(3, 24), b = random(2, 12), op = shuffle(['+','−','×'])[0];
    const value = op === '+' ? a+b : op === '−' ? a-b : a*b;
    return { prompt: `${a} ${op} ${b} = ?`, answer: String(value), wrong: [value+1,value-2,value+4].map(String) };
  });
  if (mode === 'matrix') return range(8).map(i => {
    const step = [45,90,135,180][i%4], start = (i*45)%360;
    const values = range(9).map(n => (start + n*step)%360);
    const answer = values[8];
    const wrong = shuffle([45,90,135,180,225,270,315].map(x => (answer+x)%360)).slice(0,3);
    return { prompt: '¿Qué flecha completa la matriz?', visual: `<div class="matrix-board">${values.slice(0,8).map(v=>`<div>${arrow(v)}</div>`).join('')}<div>?</div></div>`, answer: String(answer), wrong: wrong.map(String), draw: arrow };
  });
  if (mode === 'stroop') {
    const colors = [{name:'rojo',hex:'#c43e35'},{name:'azul',hex:'#2456c4'},{name:'verde',hex:'#26783c'},{name:'morado',hex:'#8145ac'}];
    return range(12).map(() => {
      const ink = shuffle(colors)[0], word = shuffle(colors)[0];
      return { prompt: '¿De qué color es la tinta?', visual: `<div class="color-word" style="color:${ink.hex}">${word.name.toUpperCase()}</div>`, answer: ink.name, wrong: colors.filter(c=>c!==ink).map(c=>c.name) };
    });
  }
  if (mode === 'choice') return range(16).map(() => {
    const angle = shuffle([0,90,180,270])[0];
    return { prompt: 'Elige la dirección de la flecha.', visual: `<div class="big-arrow">${arrow(angle)}</div>`, answer: String(angle), wrong: [0,90,180,270].filter(a=>a!==angle).map(String), draw: v => ({0:'Arriba',90:'Derecha',180:'Abajo',270:'Izquierda'})[v] };
  });
  return shuffle((bank[mode] || bank.series).map(([prompt,answer,wrong]) => ({prompt: mode === 'synonym' ? `Elige un sinónimo de «${prompt}».` : prompt, answer, wrong})));
}


function readingQuestions() {
  const passages = [
    {
      text: 'El martes, el observatorio del barrio abrió más tarde de lo habitual. Una nube cubría el cielo a primera hora, pero se despejó al anochecer. La directora decidió mantener la visita prevista y avisó a las familias por correo.',
      items: [
        ['¿Cuándo se despejó el cielo?', 'Al anochecer', ['A primera hora','Al mediodía','El miércoles']],
        ['¿Cómo avisó la directora?', 'Por correo', ['Por teléfono','Por radio','Con un cartel']],
        ['¿Qué ocurrió con la visita?', 'Se mantuvo', ['Se canceló','Se trasladó al miércoles','Se hizo por la mañana']]
      ]
    },
    {
      text: 'En la biblioteca, Mara encontró un mapa doblado dentro de un atlas. El mapa señalaba un sendero que salía del molino y terminaba junto al río. El bibliotecario explicó que el atlas había llegado como donación el año anterior.',
      items: [
        ['¿Dónde estaba el mapa?', 'Dentro de un atlas', ['En el molino','Junto al río','En una caja']],
        ['¿Dónde terminaba el sendero?', 'Junto al río', ['En la biblioteca','En el molino','En la estación']],
        ['¿Cómo llegó el atlas a la biblioteca?', 'Como donación', ['Por compra','Por préstamo','Como premio']]
      ]
    },
    {
      text: 'La cooperativa recogió las naranjas antes de la lluvia. Una parte se vendió esa misma tarde y el resto se guardó en un almacén fresco. Al día siguiente, las cajas restantes se enviaron a dos mercados cercanos.',
      items: [
        ['¿Cuándo recogieron las naranjas?', 'Antes de la lluvia', ['Después de la lluvia','Al día siguiente','Por la noche']],
        ['¿Dónde guardaron las naranjas restantes?', 'En un almacén fresco', ['En un mercado','En un campo','En un camión']],
        ['¿A cuántos mercados se enviaron las cajas?', 'Dos', ['Uno','Tres','Cuatro']]
      ]
    }
  ];
  return shuffle(passages.flatMap(p=>p.items.map(([prompt,answer,wrong])=>({
    prompt, answer, wrong, visual:`<p class="reading-passage">${p.text}</p>`
  }))));
}


export function createGameClock(element, test) {
  const label=element.querySelector('[data-clock-label]');
  const value=element.querySelector('[data-clock-value]');
  const duration=test.game==='clicks' ? 10000 : test.game==='targets' ? 20000 : null;
  let started=null, interval=null, concealed=false;
  const format=ms=>{
    const tenths=Math.floor(Math.max(0,ms)/100);
    const minutes=Math.floor(tenths/600), seconds=Math.floor(tenths/10)%60;
    return String(minutes).padStart(2,'0')+':'+String(seconds).padStart(2,'0')+'.'+tenths%10;
  };
  const render=()=>{
    label.textContent=concealed ? 'Tiempo oculto' : duration ? 'Tiempo restante' : 'Tiempo de sesión';
    const elapsed=started===null ? 0 : performance.now()-started;
    value.textContent=concealed ? '••:••.•' : format(duration ? Math.max(0,duration-elapsed) : elapsed);
  };
  const start=()=>{
    if(started!==null) return;
    started=performance.now();
    render();
    interval=setInterval(render,80);
  };
  const conceal=()=>{concealed=true;render();};
  const dispose=()=>{clearInterval(interval);interval=null;};
  render();
  if(!duration && test.game!=='estimate') start();
  return {start,conceal,dispose};
}

export function mountGame(root, test, onFinish, clock) {
  let alive = true;
  const timers = new Set(), cleanups = [];
  const later = (fn, ms) => {
    const id = setTimeout(() => { timers.delete(id); if (alive) fn(); }, ms);
    timers.add(id); return id;
  };
  const cancel = id => { clearTimeout(id); timers.delete(id); };
  const cleanup = () => {
    alive = false;
    for (const id of timers) clearTimeout(id);
    timers.clear();
    for (const fn of cleanups) fn();
  };
  const finish = (score, detail) => {
    if (!alive) return;
    cleanup();
    onFinish({ score: round(score, 2), detail });
  };
  const listen = (element, event, fn) => {
    element.addEventListener(event, fn);
    cleanups.push(() => element.removeEventListener(event, fn));
  };
  const show = html => { root.innerHTML = html; };
  const progress = (current, total, label = 'Ronda') => `<div class="game-progress"><span>${label} ${current} / ${total}</span><div><i style="width:${Math.min(100,current/total*100)}%"></i></div></div>`;
  const click = (selector, fn) => root.querySelectorAll(selector).forEach(el => listen(el, 'click', () => fn(el)));
  let audio;
  const tone = (frequency = 650, duration = .10) => {
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      audio ||= new Audio();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      const oscillator = audio.createOscillator(), gain = audio.createGain();
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(.12, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001, audio.currentTime + duration);
      oscillator.connect(gain); gain.connect(audio.destination);
      oscillator.start(); oscillator.stop(audio.currentTime + duration);
    } catch { }
  };
  cleanups.push(() => { if (audio) audio.close().catch(() => {}); });

  if (test.game === 'numbers') {
    let next = 1, started = performance.now(), errors = 0;
    const numbers = shuffle(range(25).map(i=>i+1));
    show(`<div class="game-hud"><strong id="next-number">Busca el 1</strong><span id="number-progress">0 / 50</span></div><div class="number-board">${numbers.map(n=>`<button data-n="${n}">${n}</button>`).join('')}</div>`);
    click('[data-n]', el => {
      if (Number(el.dataset.n) !== next) {
        errors++; el.classList.add('wrong'); later(()=>el.classList.remove('wrong'), 300); return;
      }
      el.classList.remove('wrong');
      if(next<=25) {
        el.dataset.n=String(next+25);
        el.textContent=String(next+25);
      } else {
        el.disabled=true;
        el.classList.add('empty-slot');
      }
      next++;
      root.querySelector('#number-progress').textContent=`${next-1} / 50`;
      if (next === 51) finish((performance.now()-started)/1000, `${errors} errores · 50 números`);
      else root.querySelector('#next-number').textContent = `Busca el ${next}`;
    });
  } else if (test.game === 'reaction') {
    let phase = 'ready', pending, start, samples = [], early = 0;
    const render = () => {
      const audioWaiting = test.mode === 'audio' && phase !== 'ready';
      const message = audioWaiting ? 'Escucha y pulsa al oír el tono' : phase === 'ready' ? 'Pulsa para comenzar' : phase === 'wait' ? 'Espera el cambio…' : '¡Ahora!';
      show(`${progress(samples.length,5,'Intentos')}${samples.length && phase==='ready' ? `<div class="game-hud"><strong>Última respuesta</strong><span>${Math.round(samples[samples.length-1])} ms</span></div>` : ''}<button class="reaction-zone ${audioWaiting ? 'wait' : phase}" id="reaction-zone">${message}<small>${audioWaiting ? 'Haz clic o toca cuando lo oigas' : phase === 'wait' ? 'No pulses todavía' : 'Haz clic o toca esta zona'}</small></button>`);
      click('#reaction-zone', () => {
        if (phase === 'ready') {
          if (test.mode === 'audio') tone(220,.03);
          phase = 'wait'; render();
          pending = later(() => { phase = 'go'; start = performance.now(); if (test.mode === 'audio') tone(); render(); }, random(1700,4200));
        } else if (phase === 'wait') {
          early++; cancel(pending); phase = 'ready'; render();
        } else {
          samples.push(performance.now()-start);
          if (samples.length === 5) finish(samples.reduce((a,b)=>a+b,0)/5, `${early} salidas anticipadas · 5 intentos`);
          else { phase = 'ready'; render(); }
        }
      });
    };
    render();
  } else if (test.game === 'questions' || test.game === 'reading') {
    const questions = test.game === 'reading' ? readingQuestions() : questionBank(test.mode);
    let index = 0, correct = 0;
    const render = () => {
      const q = questions[index], options = shuffle([q.answer,...q.wrong]);
      show(`${progress(index+1,questions.length,'Pregunta')}<div class="question"><h2>${q.prompt}</h2>${q.visual || ''}<div class="answer-grid">${options.map((v,i)=>`<button data-answer="${i}">${q.draw ? q.draw(v) : v}</button>`).join('')}</div></div>`);
      click('[data-answer]', el => {
        const good = options[Number(el.dataset.answer)] === q.answer;
        if (good) correct++;
        root.querySelectorAll('[data-answer]').forEach(b=>b.disabled=true);
        el.classList.add(good?'right':'wrong');
        index++;
        later(() => index === questions.length ? finish(correct/questions.length*100, `${correct} de ${questions.length} respuestas correctas`) : render(), 380);
      });
    };
    render();
  } else if (test.game === 'clicks') {
    let start = 0, count = 0;
    show(`<div class="game-hud"><strong id="count">0</strong><span id="remaining">10 s</span></div><button class="action-zone" id="click-zone">${test.mode === 'space' ? 'Pulsa la barra espaciadora' : 'Pulsa aquí para empezar'}<small>La cuenta empieza con la primera pulsación</small></button>`);
    const hit = () => {
      if (!start) {
        clock?.start();
        start = performance.now();
        const update = () => {
          const left = Math.max(0, 10000-(performance.now()-start));
          if (!left) { finish(count/10, `${count} pulsaciones en 10 segundos`); return; }
          root.querySelector('#remaining').textContent = `${(left/1000).toFixed(1)} s`;
          later(update,80);
        };
        later(update,80);
      }
      if (performance.now()-start >= 10000) return;
      count++; root.querySelector('#count').textContent = count;
    };
    if (test.mode === 'space') {
      listen(document, 'keydown', e => { if (e.code === 'Space' && !e.repeat) { e.preventDefault(); hit(); } });
      click('#click-zone', hit);
    } else click('#click-zone', hit);
  } else if (test.game === 'targets') {
    let start = 0, hits = 0;
    show(`<div class="game-hud"><strong id="hits">0 aciertos</strong><span id="remaining">20 s</span></div><div class="target-field"><button class="target-dot" id="target" aria-label="Objetivo"></button></div>`);
    const target = root.querySelector('#target');
    const move = () => { target.style.left = `${5+Math.random()*85}%`; target.style.top = `${8+Math.random()*78}%`; };
    move();
    listen(target,'click', () => {
      if (!start) {
        clock?.start();
        start = performance.now();
        const update = () => {
          const left = Math.max(0, 20000-(performance.now()-start));
          if (!left) { finish(hits, 'Objetivos acertados en 20 segundos'); return; }
          root.querySelector('#remaining').textContent = `${(left/1000).toFixed(1)} s`; later(update,80);
        };
        later(update,80);
      }
      if (performance.now()-start >= 20000) return;
      hits++; root.querySelector('#hits').textContent = `${hits} aciertos`; move();
    });
  } else if (test.game === 'sequence' || test.game === 'gridMemory') {
    const grid = test.game === 'gridMemory', size = grid ? 16 : 4;
    let level = 1, sequence = [], entered = 0, accepting = false;
    const renderBoard = () => {
      show(`<div class="game-hud"><strong>Nivel ${level}</strong><span id="phase">Observa la secuencia</span></div><div class="memory-board ${grid?'sixteen':''}">${range(size).map(i=>`<button data-cell="${i}" aria-label="Casilla ${i+1}">${i+1}</button>`).join('')}</div>`);
      click('[data-cell]', el => {
        if (!accepting) return;
        const i = Number(el.dataset.cell);
        if (i !== sequence[entered]) { finish(level-1, `${level-1} niveles completados`); return; }
        el.classList.add('lit'); later(()=>el.classList.remove('lit'),180); entered++;
        if (entered === sequence.length) {
          accepting = false;
          if (level >= 12) { finish(level, 'Todos los niveles completados'); return; }
          level++; later(begin, 650);
        }
      });
    };
    const begin = () => {
      entered = 0; accepting = false;
      if (grid) sequence = shuffle(range(size)).slice(0,Math.min(level+2,12));
      else sequence.push(random(0,size-1));
      renderBoard();
      const cells = [...root.querySelectorAll('[data-cell]')];
      sequence.forEach((v,i) => {
        later(()=>cells[v].classList.add('lit'), 450+i*650);
        later(()=>cells[v].classList.remove('lit'), 900+i*650);
      });
      later(()=>{ accepting = true; root.querySelector('#phase').textContent = 'Tu turno'; }, 500+sequence.length*650);
    };
    begin();



  } else if (test.game === 'digits') {
    let length = 3, current = '';
    const begin = () => {
      current = range(length).map(()=>random(0,9)).join('');
      show(`<div class="game-hud"><strong>${length} dígitos</strong><span>Memoriza el número</span></div><div class="big-display">${current}</div>`);
      later(()=>{
        show(`<div class="game-hud"><strong>${length} dígitos</strong><span>Escribe el número</span></div><form class="answer-form"><input aria-label="Número recordado" inputmode="numeric" autocomplete="off" required><button class="primary">Responder</button></form>`);
        const form = root.querySelector('form'); form.querySelector('input').focus();
        listen(form,'submit',e=>{ e.preventDefault(); if (form.querySelector('input').value.trim() !== current) finish(length-1, `${length-1} dígitos alcanzados`); else if (length >= 16) finish(length,'Nivel máximo completado'); else { length++; begin(); } });
      }, 1000+length*350);
    };
    begin();
  } else if (test.game === 'pairs') {
    const cards = shuffle([...symbols,...symbols]);
    let open = [], matched = new Set(), moves = 0, start = performance.now(), locked = false;
    const render = () => {
      show(`<div class="game-hud"><strong>${matched.size/2} / 8 parejas</strong><span>${moves} intentos</span></div><div class="memory-board sixteen">${cards.map((v,i)=>`<button data-cell="${i}" class="${matched.has(i)?'found':open.includes(i)?'lit':''}" ${matched.has(i)?'disabled':''} aria-label="Carta ${i+1}">${matched.has(i)||open.includes(i)?v:'?'}</button>`).join('')}</div>`);
      click('[data-cell]',el=>{
        const i = Number(el.dataset.cell);
        if (locked || open.includes(i) || matched.has(i)) return;
        open.push(i);
        if (open.length === 2) {
          moves++;
          if (cards[open[0]] === cards[open[1]]) {
            open.forEach(n=>matched.add(n)); open=[];
            if (matched.size === 16) { finish((performance.now()-start)/1000, `${moves} intentos`); return; }
          } else {
            locked = true; render(); later(()=>{ open=[]; locked=false; render(); },650); return;
          }
        }
        render();
      });
    };
    render();
  } else if (test.game === 'estimate') {
    let start;
    show(`<button class="action-zone" id="estimate">Iniciar los 10 segundos<small>El reloj quedará oculto</small></button>`);
    click('#estimate',el=>{
      if (!start) { clock?.start(); clock?.conceal(); start = performance.now(); el.innerHTML = 'Detener<small>Pulsa cuando creas que han pasado 10 segundos</small>'; }
      else { const elapsed = performance.now()-start; finish(Math.abs(elapsed-10000), `Tiempo real ${(elapsed/1000).toFixed(2)} s`); }
    });
  } else if (test.game === 'rhythm') {
    let taps = [], playing = false, listening = false;
    show(`<button class="action-zone" id="rhythm">Escuchar el pulso<small>Escucha cuatro pulsos y repítelos con ocho pulsaciones</small></button>`);
    click('#rhythm',el=>{
      if (!playing) {
        playing = true; el.innerHTML = 'Escucha…'; tone(550);
        for (let i=1;i<4;i++) later(()=>tone(550),i*600);
        later(()=>{ listening = true; el.innerHTML = 'Repite el pulso<small>8 pulsaciones</small>'; },2450);
        return;
      }
      if (!listening) return;
      taps.push(performance.now()); el.innerHTML = `Pulsación ${taps.length} / 8<small>Mantén el pulso</small>`;
      if (taps.length === 8) {
        const error = taps.slice(1).reduce((sum,t,i)=>sum+Math.abs(t-taps[i]-600),0)/7;
        finish(error, 'Desviación media respecto a 600 ms');
      }
    });
  } else if (test.game === 'typing') {
    const text = 'La luz atraviesa el bosque mientras el viento mueve las hojas verdes y el rio sigue su camino entre las piedras.';
    show(`<div class="game-hud"><strong>Escritura</strong><span id="typing-time">Sin iniciar</span></div><p class="typing-text">${text}</p><textarea id="typing-input" rows="4" placeholder="Copia el texto aquí" aria-label="Texto para copiar"></textarea><button class="primary" id="typing-finish" disabled>Terminar</button>`);
    let start = 0;
    const input = root.querySelector('#typing-input'), button = root.querySelector('#typing-finish');
    listen(input,'input',()=>{ if (!start) start=performance.now(); root.querySelector('#typing-time').textContent='En curso'; button.disabled=input.value.length<text.length; });
    click('#typing-finish',()=>{
      const typed = input.value;
      if (!start || typed.length<text.length) return;
      const minutes = Math.max(1000,performance.now()-start)/60000;
      const correct = [...typed].filter((c,i)=>c===text[i]).length;
      const accuracy = Math.round(correct/typed.length*100);
      finish((correct/5)/minutes, `${accuracy}% de precisión · ${correct} caracteres correctos`);
    });
  } else if (test.game === 'odd' || test.game === 'count') {
    let index = 0, correct = 0;
    const render = () => {
      const base = shuffle(symbols)[0], other = shuffle(symbols.filter(s=>s!==base))[0];
      const count = test.game === 'odd' ? 1 : random(5,12);
      const positions = shuffle(range(25)).slice(0,count);
      const cells = range(25).map(i=>positions.includes(i)?other:base);
      show(`${progress(index+1,10)}<div class="question"><h2>${test.game === 'odd' ? 'Selecciona la figura diferente' : `¿Cuántas figuras ${other} hay?`}</h2><div class="visual-grid">${cells.map((s,i)=>`<button data-cell="${i}" ${test.game === 'count'?'disabled':''}>${s}</button>`).join('')}</div>${test.game === 'count'?'<form class="answer-form"><input type="number" min="0" max="25" required aria-label="Cantidad"><button class="primary">Responder</button></form>':''}</div>`);
      const respond = good => {
        if (good) correct++;
        index++;
        if (index === 10) finish(correct*10, `${correct} de 10 rondas correctas`); else render();
      };
      if (test.game === 'odd') click('[data-cell]',el=>respond(positions.includes(Number(el.dataset.cell))));
      else {
        const form = root.querySelector('form'); form.querySelector('input').focus();
        listen(form,'submit',e=>{e.preventDefault(); respond(Number(form.querySelector('input').value)===count);});
      }
    };
    render();
  } else if (test.game === 'rotation') {
    const shapes = [
      [[0,0],[0,1],[0,2],[1,2]], [[0,0],[1,0],[2,0],[1,1]],
      [[0,0],[1,0],[0,1],[1,1]], [[0,0],[0,1],[1,1],[1,2]]
    ];
    let index=0, correct=0;
    const render=()=>{
      const target = random(0,3), options = shuffle(range(4));
      show(`${progress(index+1,8,'Pregunta')}<div class="question"><h2>¿Qué figura tiene la misma forma al girarla?</h2><div class="shape-target">${shape(shapes[target],random(0,3)*90)}</div><div class="answer-grid">${options.map((n,i)=>`<button data-answer="${i}" aria-label="Opción ${i+1}">${shape(shapes[n],random(0,3)*90)}</button>`).join('')}</div></div>`);
      click('[data-answer]',el=>{ if(options[Number(el.dataset.answer)]===target) correct++; index++; if(index===8) finish(correct/8*100,`${correct} de 8 figuras correctas`); else render(); });
    };
    render();
  } else if (test.game === 'mirror') {
    let index=0, correct=0, target=[], selected=new Set();
    const render=()=>{
      target = shuffle(range(8)).slice(0,random(3,6)); selected = new Set();
      show(`${progress(index+1,8,'Ronda')}<div class="question"><h2>Completa el reflejo respecto a la línea central</h2><div class="mirror-board">${range(16).map(i=>{
        const row=Math.floor(i/4),col=i%4, left=col<2;
        return `<button data-cell="${i}" class="${left&&target.includes(row*2+col)?'lit':''} ${col===1?'divider':''}" ${left?'disabled':''} aria-label="Casilla ${i+1}"></button>`;
      }).join('')}</div><button class="primary" id="submit-mirror">Confirmar figura</button></div>`);
      click('[data-cell]',el=>{ const n=Number(el.dataset.cell); if(selected.has(n)) selected.delete(n); else selected.add(n); el.classList.toggle('lit'); });
      click('#submit-mirror',()=>{
        const expected = target.map(n=>Math.floor(n/2)*4+(3-n%2));
        if(selected.size===expected.length && expected.every(n=>selected.has(n))) correct++;
        index++; if(index===8) finish(correct/8*100,`${correct} de 8 reflejos correctos`); else render();
      });
    };
    render();
  } else if (test.game === 'recall') {
    const words = ['nube','mesa','tren','lago','perla','bosque','cobre','piano','nieve','papel','rama','faro','arena','luna','vaso','piedra','carta','río','sol','barco','casa','roca','taza','campo'];
    const chosen=shuffle(words).slice(0,8), distract=shuffle(words.filter(w=>!chosen.includes(w))).slice(0,8);
    show(`<div class="game-hud"><strong>Memoriza las palabras</strong><span>12 s</span></div><div class="word-list">${chosen.map(w=>`<span>${w}</span>`).join('')}</div>`);
    later(()=>{
      const options=shuffle([...chosen,...distract]), selected=new Set();
      show(`<div class="game-hud"><strong>Reconoce las palabras</strong><span>Elige las 8 anteriores</span></div><div class="word-list">${options.map((w,i)=>`<button data-word="${i}">${w}</button>`).join('')}</div><button class="primary" id="submit-words">Confirmar</button>`);
      click('[data-word]',el=>{const i=Number(el.dataset.word); if(selected.has(i)) selected.delete(i); else if(selected.size<8) selected.add(i); el.classList.toggle('lit',selected.has(i));});
      click('#submit-words',()=>{const correct=[...selected].filter(i=>chosen.includes(options[i])).length; finish(correct/8*100,`${correct} de 8 palabras reconocidas`);});
    },12000);

  } else if (test.game === 'inhibition') {
    let index=0, correct=0, signal=null, responded=false;
    const total=20;
    const next=()=>{
      if(index===total) { finish(correct/total*100,`${correct} de ${total} señales resueltas correctamente`); return; }
      signal=Math.random()<.65; responded=false;
      show(`${progress(index+1,total,'Señal')}<button class="reaction-zone ${signal?'go':'wait'}" id="signal">${signal?'Pulsa':'Espera'}<small>${signal?'Señal verde':'Señal roja'}</small></button>`);
      click('#signal',()=>{
        if(responded) return;
        responded=true;
      });
      later(()=>{
        if(responded===signal) correct++;
        index++;
        show(`${progress(index,total,'Señal')}<div class="reaction-zone ready">…</div>`);
        later(next,300);
      },750);
    };
    next();
  } else if (test.game === 'numerosity') {
    let index=0, correct=0;
    const next=()=>{
      const count=random(6,24), positions=shuffle(range(36)).slice(0,count);
      show(`${progress(index+1,8)}<div class="game-hud"><strong>Observa los puntos</strong><span>Un segundo</span></div><div class="dot-board">${range(36).map(i=>`<span>${positions.includes(i)?'●':''}</span>`).join('')}</div>`);
      later(()=>{
        show(`${progress(index+1,8)}<div class="question"><h2>¿Cuántos puntos había?</h2><form class="answer-form"><input type="number" min="1" max="36" required aria-label="Cantidad de puntos"><button class="primary">Responder</button></form></div>`);
        const form=root.querySelector('form'); form.querySelector('input').focus();
        listen(form,'submit',e=>{
          e.preventDefault(); if(Number(form.querySelector('input').value)===count) correct++;
          index++; if(index===8) finish(correct/8*100,`${correct} de 8 cantidades exactas`); else next();
        });
      },1000);
    };
    next();
  } else if (test.game === 'pitch') {
    let index=0, correct=0, notes, ready=false;
    const play=()=>{
      ready=false;
      const button=root.querySelector('#play-notes');
      if(button) button.disabled=true;
      root.querySelectorAll('[data-pitch]').forEach(b=>b.disabled=true);
      tone(notes[0],.35);
      later(()=>tone(notes[1],.35),600);
      later(()=>{ ready=true; if(button) button.disabled=false; root.querySelectorAll('[data-pitch]').forEach(b=>b.disabled=false); },1050);
    };
    const next=()=>{
      const base=shuffle([330,392,440,523])[0], high=base*Math.pow(2,shuffle([1,2,3,5])[0]/12);
      notes=shuffle([base,high]);
      show(`${progress(index+1,8)}<div class="question"><h2>¿Qué tono es más agudo?</h2><button class="secondary" id="play-notes">Escuchar tonos</button><div class="answer-grid"><button data-pitch="0" disabled>Primero</button><button data-pitch="1" disabled>Segundo</button></div></div>`);
      click('#play-notes',play);
      click('[data-pitch]',el=>{
        if(!ready) return;
        if(notes[Number(el.dataset.pitch)]===high) correct++;
        index++; if(index===8) finish(correct/8*100,`${correct} de 8 comparaciones correctas`); else next();
      });
    };
    next();
  } else if (test.game === 'maze') {
    const size=8, total=size*size;
    const walls=range(total).map(()=>[true,true,true,true]);
    const neighbors=(i,d)=>{
      const x=i%size,y=Math.floor(i/size);
      if(d===0) return y>0?i-size:-1;
      if(d===1) return x<size-1?i+1:-1;
      if(d===2) return y<size-1?i+size:-1;
      return x>0?i-1:-1;
    };
    const visited=new Set([0]), stack=[0];
    while(stack.length) {
      const current=stack[stack.length-1];
      const choices=shuffle(range(4)).filter(d=>neighbors(current,d)>=0&&!visited.has(neighbors(current,d)));
      if(!choices.length) { stack.pop(); continue; }
      const d=choices[0], next=neighbors(current,d);
      walls[current][d]=false; walls[next][(d+2)%4]=false; visited.add(next); stack.push(next);
    }
    const lines=walls.flatMap((w,i)=>{
      const x=i%size*40,y=Math.floor(i/size)*40;
      return [w[0]?`M${x} ${y}h40`:'',w[1]?`M${x+40} ${y}v40`:'',w[2]?`M${x} ${y+40}h40`:'',w[3]?`M${x} ${y}v40`:''].filter(Boolean);
    }).join(' ');
    let position=0, moves=0; const start=performance.now();
    show(`<div class="game-hud"><strong>Encuentra la salida</strong><span id="maze-moves">0 movimientos</span></div>
      <svg class="maze-board" viewBox="0 0 320 320" role="img" aria-label="Laberinto con salida marcada en verde">
      <rect x="280" y="280" width="40" height="40" fill="#c8f568"/><path d="${lines}" fill="none" stroke="#50624d" stroke-width="2.5" stroke-linecap="round"/>
      <circle id="maze-player" cx="20" cy="20" r="10" fill="#5269b4"/></svg>
      <div class="direction-pad"><button data-dir="0" aria-label="Arriba">↑</button><button data-dir="3" aria-label="Izquierda">←</button><button data-dir="2" aria-label="Abajo">↓</button><button data-dir="1" aria-label="Derecha">→</button></div>`);
    const move=d=>{
      if(walls[position][d]) return;
      position=neighbors(position,d); moves++;
      const player=root.querySelector('#maze-player');
      player.setAttribute('cx',position%size*40+20); player.setAttribute('cy',Math.floor(position/size)*40+20);
      root.querySelector('#maze-moves').textContent=`${moves} movimientos`;
      if(position===total-1) finish((performance.now()-start)/1000,`${moves} movimientos`);
    };
    click('[data-dir]',el=>move(Number(el.dataset.dir)));
    listen(document,'keydown',e=>{
      const d=({ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3})[e.key];
      if(d!==undefined) { e.preventDefault(); move(d); }
    });

  }
  return cleanup;
}
