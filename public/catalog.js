export const categories = [
  { id: 'all', name: 'Todas', icon: 'grid' },
  { id: 'focus', name: 'Atención', icon: 'focus' },
  { id: 'reflex', name: 'Reflejos', icon: 'bolt' },
  { id: 'memory', name: 'Memoria', icon: 'layers' },
  { id: 'logic', name: 'Lógica y CI', icon: 'spark' },
  { id: 'speed', name: 'Velocidad', icon: 'cursor' },
  { id: 'spatial', name: 'Visión espacial', icon: 'cube' },
  { id: 'rhythm', name: 'Tiempo y ritmo', icon: 'clock' },
  { id: 'verbal', name: 'Verbal', icon: 'type' },
  { id: 'knowledge', name: 'Conocimientos', icon: 'book' }
];

const define = (id, name, category, description, duration, game, art, color, unit, direction, mode = '') =>
  ({ id, name, category, description, duration, game, art, color, unit, direction, mode });

export const tests = [
  define('1-a-50', '1 a 50', 'focus', 'Encuentra los números en orden, del 1 al 50, lo más rápido posible.', '1–3 min', 'numbers', 'numbers', 'lime', 's', 'low'),
  define('reaccion-visual', 'Reacción visual', 'reflex', 'Espera a que cambie el color y responde en cuanto lo veas.', '30 s', 'reaction', 'reaction', 'violet', 'ms', 'low', 'visual'),
  define('memoria-secuencia', 'Memoria de secuencias', 'memory', 'Observa las luces y repite su orden en cada ronda.', '2–4 min', 'sequence', 'tiles', 'coral', 'niveles', 'high'),
  define('ci-rapido', 'CI · Prueba rápida', 'logic', '49 preguntas originales de razonamiento en siete áreas.', '15–25 min', 'iq', 'matrix', 'blue', '%', 'high'),
  define('ci-completo', 'CI · Prueba completa', 'logic', '119 preguntas con resultados por área y progreso local.', '35–60 min', 'iq', 'matrix', 'violet', '%', 'high'),
  define('razonamiento-ci', 'Razonamiento mixto', 'logic', 'Resuelve una batería breve de patrones, cálculos y analogías.', '4–7 min', 'questions', 'matrix', 'blue', '%', 'high', 'mixed'),
  define('clics-10', 'Clics por segundo', 'speed', 'Cuenta cuántos clics puedes hacer durante 10 segundos.', '10 s', 'clicks', 'clicks', 'peach', 'CPS', 'high', 'click'),
  define('matrices', 'Matrices de patrones', 'logic', 'Completa matrices descubriendo la regla que falta.', '3–5 min', 'questions', 'matrix', 'violet', '%', 'high', 'matrix'),
  define('reaccion-sonora', 'Reacción auditiva', 'reflex', 'Responde cuando escuches el tono de inicio.', '30 s', 'reaction', 'sound', 'blue', 'ms', 'low', 'audio'),
  define('memoria-visual', 'Memoria espacial', 'memory', 'Recuerda las casillas iluminadas en una cuadrícula.', '2–4 min', 'gridMemory', 'gridMemory', 'lime', 'niveles', 'high'),
  define('stroop', 'Color y palabra', 'focus', 'Identifica el color de la tinta mientras ignoras la palabra.', '1–2 min', 'questions', 'colors', 'coral', '%', 'high', 'stroop'),
  define('objetivos', 'Puntería de objetivos', 'speed', 'Acertar tantos objetivos como puedas en 20 segundos.', '20 s', 'targets', 'target', 'violet', 'aciertos', 'high'),
  define('numeros-memoria', 'Memoria de números', 'memory', 'Memoriza números cada vez más largos y escríbelos.', '2–4 min', 'digits', 'numbers', 'blue', 'dígitos', 'high'),
  define('pares', 'Parejas visuales', 'memory', 'Da la vuelta a las cartas y encuentra todas las parejas.', '1–3 min', 'pairs', 'tiles', 'peach', 's', 'low'),
  define('series', 'Series numéricas', 'logic', 'Descubre el siguiente número de cada serie.', '2–4 min', 'questions', 'numbers', 'lime', '%', 'high', 'series'),
  define('calculo', 'Cálculo mental', 'logic', 'Resuelve operaciones sencillas con precisión.', '2–4 min', 'questions', 'matrix', 'blue', '%', 'high', 'math'),
  define('analogia', 'Analogías verbales', 'verbal', 'Encuentra la relación correcta entre palabras.', '2–4 min', 'questions', 'words', 'coral', '%', 'high', 'verbal'),
  define('silogismos', 'Deducción lógica', 'logic', 'Decide qué conclusión se deriva de las premisas.', '2–4 min', 'questions', 'matrix', 'violet', '%', 'high', 'deduction'),
  define('rotacion', 'Rotación mental', 'spatial', 'Reconoce una figura aunque esté girada.', '2–4 min', 'rotation', 'cube', 'blue', '%', 'high'),
  define('figura-distinta', 'Figura distinta', 'focus', 'Localiza el símbolo diferente entre varios similares.', '1–2 min', 'odd', 'target', 'lime', '%', 'high'),
  define('tiempo', 'Los 10 segundos', 'rhythm', 'Detén el reloj cuando creas que han pasado diez segundos.', '20 s', 'estimate', 'clock', 'peach', 'ms error', 'low'),
  define('ritmo', 'Sigue el ritmo', 'rhythm', 'Reproduce un pulso y mide la regularidad de tus pulsaciones.', '20 s', 'rhythm', 'sound', 'coral', 'ms error', 'low'),
  define('eleccion', 'Reacción de elección', 'reflex', 'Elige la dirección indicada por cada señal.', '1 min', 'questions', 'reaction', 'lime', '%', 'high', 'choice'),
  define('barra', 'Velocidad de barra', 'speed', 'Pulsa la barra espaciadora durante diez segundos.', '10 s', 'clicks', 'clicks', 'blue', 'PPS', 'high', 'space'),
  define('escritura', 'Velocidad de escritura', 'speed', 'Copia un texto y mide tu velocidad y precisión.', '1–2 min', 'typing', 'words', 'violet', 'ppm', 'high'),
  define('busqueda', 'Búsqueda visual', 'focus', 'Cuenta las figuras indicadas en una cuadrícula.', '1–3 min', 'count', 'gridMemory', 'peach', '%', 'high'),
  define('alfabeto', 'Orden alfabético', 'verbal', 'Identifica la palabra que ocupa el lugar indicado.', '2–4 min', 'questions', 'words', 'lime', '%', 'high', 'alphabet'),
  define('vocabulario', 'Sinónimos', 'verbal', 'Elige la palabra de significado más parecido.', '2–4 min', 'questions', 'words', 'blue', '%', 'high', 'synonym'),
  define('simetria', 'Simetría visual', 'spatial', 'Completa el reflejo de una figura sobre una cuadrícula.', '2–4 min', 'mirror', 'cube', 'coral', '%', 'high'),
  define('memoria-palabras', 'Memoria verbal', 'memory', 'Reconoce las palabras que aparecieron antes.', '2–3 min', 'recall', 'words', 'violet', '%', 'high'),
  define('inhibicion', 'Atención sostenida', 'focus', 'Responde a las señales verdes y espera ante las rojas.', '30 s', 'inhibition', 'reaction', 'coral', '%', 'high'),
  define('cantidad', 'Estimación de cantidad', 'focus', 'Observa conjuntos de puntos y estima cuántos hay.', '1–2 min', 'numerosity', 'gridMemory', 'blue', '%', 'high'),
  define('comprension', 'Comprensión lectora', 'verbal', 'Lee textos breves y responde preguntas sobre su contenido.', '4–6 min', 'reading', 'words', 'peach', '%', 'high'),
  define('cultura', 'Cultura general', 'knowledge', 'Responde preguntas de ciencia, historia y geografía.', '2–4 min', 'questions', 'matrix', 'lime', '%', 'high', 'knowledge'),
  define('oido', 'Altura musical', 'rhythm', 'Compara dos tonos y elige cuál es más agudo.', '2–3 min', 'pitch', 'sound', 'violet', '%', 'high'),
  define('laberinto', 'Laberinto', 'spatial', 'Encuentra la salida de un laberinto usando las direcciones.', '1–4 min', 'maze', 'cube', 'lime', 's', 'low')
];

export const categoryName = id => categories.find(c => c.id === id)?.name || id;
