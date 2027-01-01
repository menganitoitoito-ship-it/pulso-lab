
export const domains = [
  { id: 'pattern', name: 'Patrones' },
  { id: 'spatial', name: 'Razonamiento espacial' },
  { id: 'numeric', name: 'Razonamiento numérico' },
  { id: 'logic', name: 'Lógica' },
  { id: 'memory', name: 'Memoria de trabajo' },
  { id: 'planning', name: 'Planificación' },
  { id: 'attention', name: 'Atención' }
];

const int = (a,b) => a + Math.floor(Math.random()*(b-a+1));
const pick = a => a[int(0,a.length-1)];
function shuffled(a) {
  const b=[...a];
  for(let i=b.length-1;i>0;i--) { const j=int(0,i); [b[i],b[j]]=[b[j],b[i]]; }
  return b;
}
const range = n => Array.from({length:n},(_,i)=>i);
const key = value => JSON.stringify(value);
function hash(value) {
  let a=2166136261,b=2246822519;
  for(let i=0;i<value.length;i++) {
    a=Math.imul(a^value.charCodeAt(i),16777619);
    b=Math.imul(b^value.charCodeAt(i),3266489917);
  }
  return (a>>>0).toString(36)+'-'+(b>>>0).toString(36);
}
function question(prompt, answer, distractors, explanation, extra={}) {
  const unique=[answer];
  for(const item of distractors) if(!unique.some(x=>key(x)===key(item))) unique.push(item);
  if(unique.length<4) return null;
  const options=shuffled(unique.slice(0,4));
  return {prompt, options, correct:options.findIndex(x=>key(x)===key(answer)), explanation, ...extra};
}
function numeric(prompt, answer, explanation, extra={}) {
  return question(prompt, String(answer), [answer+1,answer-1,answer+2,answer+3].map(String), explanation, extra);
}
const tile = (shape, angle=0, count=1) => ({tile:{shape,angle:((angle%360)+360)%360,count}});
const shapes=['circle','triangle','square','diamond','arrow','flag'];
const angle = x => ((x%360)+360)%360;

function pattern(level) {
  const variant=int(0,3);
  if(variant===0) {
    const start=int(1,12+level*5), step=int(2,5+level*2);
    const seq=range(5).map(i=>start+i*step), answer=start+5*step;
    return numeric(`Completa la serie: ${seq.join(', ')}, …`,answer,`Cada término aumenta en ${step}.`);
  }
  if(variant===1) {
    const start=int(1,8+level*3), a=int(1,4+level), b=int(5,10+level*2);
    if(a===b) return pattern(level);
    const seq=[start,start+a,start+a+b,start+2*a+b,start+2*a+2*b];
    return numeric(`Completa la serie: ${seq.join(', ')}, …`,seq[4]+a,`Los incrementos alternan entre ${a} y ${b}.`);
  }
  if(variant===2) {
    const start=int(1,8+level*2), step=int(1,3+level);
    const seq=range(5).map(i=>start+step*i*i), answer=start+step*25;
    return numeric(`Completa la serie: ${seq.join(', ')}, …`,answer,`Se suma ${step} multiplicado por los cuadrados sucesivos desde 0.`);
  }
  if(int(0,1)===0) {
    const glyph=pick(['circle','triangle','square','diamond']), base=int(0,4);
    const dr=pick([1,2]), dc=pick([1,2]);
    const cells=range(9).map(i=>tile(glyph,0,1+(base+Math.floor(i/3)*dr+(i%3)*dc)%5));
    const answer=cells[8];
    return question('¿Qué figura completa la matriz?',answer,
      shuffled(range(5).filter(i=>i+1!==answer.tile.count).map(i=>tile(glyph,0,i+1))),
      `La cantidad avanza ${dc} por columna y ${dr} por fila, volviendo a 1 después de 5.`,
      {figure:{type:'matrix',cells:cells.slice(0,8),cols:3}});
  }
  const glyph=pick(['arrow','flag','corner']), base=pick([0,45,90,135,180,225,270,315]);
  const row=pick([45,90,135]), col=pick([45,90,135,180]);
  const cells=range(9).map(i=>tile(glyph,base+Math.floor(i/3)*row+(i%3)*col));
  const answer=cells[8];
  const wrong=[45,90,135,180,225,270,315].map(d=>tile(glyph,answer.tile.angle+d));
  return question('¿Qué figura completa la matriz?',answer,shuffled(wrong),
    `Al avanzar una columna gira ${col}° y al bajar una fila gira ${row}°.`,{figure:{type:'matrix',cells:cells.slice(0,8),cols:3}});
}

function spatial(level) {
  if(int(0,1)===0) {
    const shape=pick(['arrow','flag','corner']), start=pick([0,45,90,135,180,225,270,315]);
    const turn=pick(level>2?[45,90,135,180,225,270]:[90,180,270]);
    const answer=tile(shape,start+turn);
    const wrong=shuffled([45,90,135,180,225,270,315].filter(d=>angle(start+d)!==angle(start+turn))).slice(0,3).map(d=>tile(shape,start+d));
    return question(`Gira la figura ${turn}° en sentido horario. ¿Cuál es el resultado?`,answer,wrong,
      `La figura mantiene su forma y gira ${turn}° en sentido horario.`,{figure:{type:'single',item:tile(shape,start)}});
  }
  const size=level>1?4:3, total=size*size;
  const rotate = p => range(total).map(i=>p[(size-1-i%size)*size+Math.floor(i/size)]);
  const horizontal = p => range(total).map(i=>p[Math.floor(i/size)*size+size-1-i%size]);
  const vertical = p => range(total).map(i=>p[(size-1-Math.floor(i/size))*size+i%size]);
  let original, reflected, wrong;
  do {
    const selected=new Set(shuffled(range(total)).slice(0,int(size,2*size+1)));
    original=range(total).map(i=>selected.has(i));
    reflected=horizontal(original);
    wrong=[original,vertical(original),rotate(original)];
  } while(new Set([reflected,...wrong].map(key)).size<4);
  return question('Refleja la figura respecto a un eje vertical. ¿Cuál es el reflejo?',{pixels:reflected},
    shuffled(wrong).map(pixels=>({pixels})),'En el reflejo vertical, la columna izquierda pasa a la derecha y cada fila se conserva.',
    {figure:{type:'pixels',pixels:original}});
}

function numericItem(level) {
  const variant=int(0,3);
  if(variant===0) {
    const a=int(2,12), b=int(2,25), x=int(2,30), c=a*x+b;
    return numeric(`Si ${a}x + ${b} = ${c}, ¿cuánto vale x?`,x,`Resta ${b} a ${c} y divide el resultado entre ${a}.`);
  }
  if(variant===1) {
    const base=pick([40,60,80,100,120,160,200,240,300]), percent=pick([5,10,15,20,25,30,40,50,75]);
    const answer=base*percent/100;
    return numeric(`¿Cuánto es el ${percent}% de ${base}?`,answer,`Multiplica ${base} por ${percent} y divide entre 100.`);
  }
  if(variant===2) {
    const a=int(2,8+level*2), b=int(2,12+level*2), c=int(1,8+level);
    const answer=a*b-c;
    return numeric(`Calcula ${a} × ${b} − ${c}.`,answer,`Primero ${a} × ${b} = ${a*b}, después resta ${c}.`);
  }
  const a=int(2,8), b=int(2,8), scale=int(2,10+level*3);
  return numeric(`Una mezcla usa ${a} partes de agua por ${b} de concentrado. Si se usan ${a*scale} partes de agua, ¿cuántas de concentrado hacen falta?`,b*scale,
    `La cantidad de agua se multiplicó por ${scale}, así que el concentrado también.`);
}

function logic(level) {
  if(int(0,1)===0) {
    const names=shuffled(['Ana','Bruno','Clara','Diana','Eva','Hugo','Leo','Marta','Nora','Pablo','Sara','Tomás']);
    const order=names.slice(0,level>2?6:5);
    const clues=shuffled(order.slice(0,-1).map((n,i)=>`${n} llegó antes que ${order[i+1]}.`));
    const pos=int(0,order.length-1);
    return question(`${clues.join(' ')} ¿Quién llegó en el puesto ${pos+1}?`,order[pos],
      shuffled(order.filter(n=>n!==order[pos])),`El orden compatible es ${order.join(', ')}.`);
  }
  const nouns=shuffled(['lumes','nexos','tavos','rines','dales','miras','sotos','vinos']);
  const [a,b,c]=nouns;
  const kind=pick([0,1,2]);
  if(kind===0) return question(`Todos los ${a} son ${b}. Todos los ${b} son ${c}. ¿Qué se deduce necesariamente?`,
    `Todos los ${a} son ${c}`,[`Todos los ${c} son ${a}`,`Ningún ${a} es ${c}`,`Todos los ${c} son ${b}`],
    `La inclusión se transmite de ${a} a ${b} y de ${b} a ${c}.`);
  if(kind===1) return question(`Ningún ${a} es ${b}. Algunos ${c} son ${a}. ¿Qué se deduce necesariamente?`,
    `Algunos ${c} no son ${b}`,[`Todos los ${c} son ${b}`,`Ningún ${c} es ${a}`,`Todos los ${b} son ${c}`],
    `Los ${c} que son ${a} quedan excluidos de ${b}.`);
  return question(`Si la lámpara ${a} se enciende, suena la alarma ${b}. La alarma ${b} no ha sonado. ¿Qué se deduce?`,
    `La lámpara ${a} no se encendió`,[`La lámpara ${a} se encendió`,'La alarma sonó dos veces','La lámpara se encendió después'],
    'Si la consecuencia no ocurrió, la condición tampoco ocurrió.');
}

function memory(level) {
  const len=4+level+int(0,2);
  const digits=shuffled(range(10)).slice(0,Math.min(len,10)).map(String);
  if(int(0,1)===0) {
    const pos=int(0,digits.length-1), answer=digits[pos];
    return question(`¿Qué dígito estaba en la posición ${pos+1}?`,answer,
      shuffled(range(10).map(String).filter(d=>d!==answer)),`El dígito en la posición ${pos+1} era ${answer}.`,
      {stimulus:{text:digits.join('  '),ms:1800+digits.length*430}});
  }
  const reversed=[...digits].reverse().join(''), wrong=[];
  for(let i=1;i<=3;i++) {
    const copy=[...digits].reverse(), j=(i+1)%copy.length;
    [copy[0],copy[j]]=[copy[j],copy[0]]; wrong.push(copy.join(''));
  }
  return question('¿Cuál es la secuencia en orden inverso?',reversed,wrong,
    `El orden inverso es ${reversed}.`,{stimulus:{text:digits.join('  '),ms:1800+digits.length*430}});
}

function pathDistance(size, blocks, start, goal) {
  const blocked=new Set(blocks), queue=[[start,0]], seen=new Set([start]);
  for(let i=0;i<queue.length;i++) {
    const [p,d]=queue[i]; if(p===goal) return d;
    const x=p%size,y=Math.floor(p/size);
    for(const n of [x>0?p-1:-1,x<size-1?p+1:-1,y>0?p-size:-1,y<size-1?p+size:-1]) {
      if(n>=0&&!blocked.has(n)&&!seen.has(n)) {seen.add(n);queue.push([n,d+1]);}
    }
  }
  return -1;
}
function planning(level) {
  if(int(0,1)===0) {
    const size=4+(level>2?1:0), start=int(0,size-1), goal=(size-1)*size+int(0,size-1);
    let blocks, distance;
    do {
      blocks=shuffled(range(size*size).filter(i=>i!==start&&i!==goal)).slice(0,int(2,3+level));
      distance=pathDistance(size,blocks,start,goal);
    } while(distance<0);
    return numeric('¿Cuál es el mínimo de pasos para llegar de A a B sin atravesar casillas bloqueadas? Puedes moverte en horizontal y vertical.',distance,
      `El camino más corto tiene ${distance} pasos.`,{figure:{type:'board',size,blocks,start,goal}});
  }
  const durations=shuffled(range(12+level).map(i=>i+2)).slice(0,3);
  const [a,b,c]=durations;
  return numeric(`Tres tareas consecutivas duran ${a}, ${b} y ${c} minutos. Si empiezas a las 9:00, ¿cuántos minutos habrán pasado al terminar?`,a+b+c,
    `Suma las tres duraciones: ${a} + ${b} + ${c} = ${a+b+c} minutos.`);
}

function attention(level) {
  if(int(0,1)===0) {
    const alphabet=['A','B','C','D','E'], text=range(15+level*3).map(()=>pick(alphabet)).join('');
    const target=pick(['AB','BC','CD','DA','EA']);
    const count=range(text.length-1).filter(i=>text.slice(i,i+2)===target).length;
    return numeric(`¿Cuántas veces aparece la pareja ${target} en esta cadena?`,count,
      `La pareja ${target} aparece ${count} veces.`,{figure:{type:'text',text:text.split('').join(' ')}});
  }
  const a=int(10000,99999), original=String(a).padStart(6,'0').split('');
  const changed=[...original], position=int(0,5);
  changed[position]=String((Number(changed[position])+int(1,9))%10);
  return question('¿En qué posición cambia el dígito entre las dos filas?',String(position+1),
    shuffled(range(6).filter(i=>i!==position).map(i=>String(i+1))),`El cambio está en la posición ${position+1}.`,
    {figure:{type:'text',text:`${original.join('  ')}\n${changed.join('  ')}`}});
}

const generators={pattern,spatial,numeric:numericItem,logic,memory,planning,attention};

export function buildQuestions(count, seen=new Set(), excluded=new Set()) {
  const result=[], used=new Set(excluded);
  const rounds=Math.ceil(count/domains.length);
  for(let round=0;round<rounds;round++) {
    for(const domain of domains) {
      if(result.length>=count) break;
      const level=Math.min(4,Math.floor(round*5/rounds));
      let q;
      for(let attempt=0;attempt<1500;attempt++) {
        const candidate=generators[domain.id](level);
        if(!candidate) continue;
        const figure=candidate.figure?.type==='board'
          ? {...candidate.figure,blocks:[...candidate.figure.blocks].sort((a,b)=>a-b)}
          : candidate.figure||null;
        const fingerprint=hash(key([domain.id,candidate.prompt,figure,candidate.stimulus||null]));
        candidate.id=fingerprint;
        if(used.has(fingerprint)) continue;
        if(!seen.has(fingerprint)) {q=candidate;break;}
      }
      if(!q) throw new Error('No quedan suficientes variantes nuevas para esta sesión. Puedes reiniciar el registro del banco desde la pantalla de inicio de la prueba.');
      used.add(q.id);
      result.push({...q,domain:domain.id,level});
    }
  }
  return result;
}
