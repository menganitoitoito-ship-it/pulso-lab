const paths = {
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
  book: '<path d="M12 6c-3-3-7-3-10-2v14c4-1 7 0 10 3 3-3 6-4 10-3V4c-3-1-7-1-10 2Zm0 0v15"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  focus: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3"/>',
  bolt: '<path d="m13 2-9 12h7l-1 8 10-13h-7z"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
  spark: '<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z"/>',
  cursor: '<path d="m5 3 14 11-7 1-3 6L5 3Z"/>',
  cube: '<path d="m12 2 9 5v10l-9 5-9-5V7l9-5Zm0 10 9-5m-9 5L3 7m9 5v10"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  type: '<path d="M4 6V3h16v3M12 3v18m-4 0h8"/>',
  trophy: '<path d="M8 3h8v6a4 4 0 0 1-8 0V3Zm0 2H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 2v5m-5 3h10m-8-3h6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  play: '<path d="m8 4 12 8-12 8z"/>',
  chart: '<path d="M3 20h18M6 17v-5m6 5V5m6 12V9"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18Z"/>',
  device: '<rect x="4" y="4" width="16" height="12" rx="2"/><path d="M8 20h8m-4-4v4"/>',
  back: '<path d="M20 12H5m6-6-6 6 6 6"/>',
  save: '<path d="M4 3h13l4 4v14H3V3h1Zm3 0v7h10V3M7 21v-8h10v8"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  rotate: '<path d="M20 8a9 9 0 1 0 1 7M20 3v5h-5"/>'
};

export function icon(name, size = 20) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.spark}</svg>`;
}

export const logo = `<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect width="40" height="40" rx="12" fill="#c8f568"/><path d="M7 22h7l3-10 5 17 4-11 3 4h5" fill="none" stroke="#1b2724" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export function heroArt() {
  const rings = [40, 62, 86, 112, 140, 171, 204, 239].map((r, i) =>
    `<ellipse cx="273" cy="153" rx="${r}" ry="${r * .48}" fill="none" stroke="${i % 3 === 0 ? '#a5dc8c' : '#688e90'}" stroke-opacity="${.28 + i * .045}" stroke-width="${i === 6 ? 1.5 : 1}" ${i % 3 === 1 ? 'stroke-dasharray="3 5"' : ''}/>`).join('');
  const ticks = Array.from({length: 60}, (_, i) => {
    const a = i * Math.PI / 30;
    const x = 273 + 219 * Math.cos(a), y = 153 + 106 * Math.sin(a);
    const x2 = 273 + (i % 5 === 0 ? 230 : 224) * Math.cos(a), y2 = 153 + (i % 5 === 0 ? 111 : 109) * Math.sin(a);
    return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="#bce9ad" opacity=".47"/>`;
  }).join('');
  return `<svg class="hero-art" viewBox="0 0 540 310" role="img" aria-label="Ilustración abstracta de órbitas y señales">
    <defs>
      <radialGradient id="halo"><stop stop-color="#b8f16e" stop-opacity=".36"/><stop offset="1" stop-color="#92e68b" stop-opacity="0"/></radialGradient>
      <radialGradient id="orb" cx=".35" cy=".28"><stop stop-color="#f0ffd0"/><stop offset=".35" stop-color="#caf772"/><stop offset=".75" stop-color="#68a766"/><stop offset="1" stop-color="#263d43"/></radialGradient>
      <filter id="glow"><feGaussianBlur stdDeviation="4"/></filter>
    </defs>
    <ellipse cx="275" cy="156" rx="240" ry="145" fill="url(#halo)"/>
    <g transform="rotate(-17 273 153)">${rings}${ticks}
      <path d="M70 153h406M273 51v205" stroke="#9bc5a2" stroke-opacity=".24" stroke-dasharray="3 5"/>
      <g fill="#c8f568"><circle cx="103" cy="126" r="5"/><circle cx="413" cy="189" r="4"/><circle cx="301" cy="73" r="3.5"/></g>
      <g fill="#d7ff93" opacity=".7" filter="url(#glow)"><circle cx="103" cy="126" r="9"/><circle cx="413" cy="189" r="8"/></g>
    </g>
    <circle cx="273" cy="153" r="34" fill="#b9f574" opacity=".26" filter="url(#glow)"/>
    <circle cx="273" cy="153" r="27" fill="url(#orb)"/>
    <g fill="none" stroke="#e6ffba" stroke-opacity=".62" stroke-width="1">
      <ellipse cx="273" cy="153" rx="13" ry="27" transform="rotate(-23 273 153)"/>
      <ellipse cx="273" cy="153" rx="25" ry="11" transform="rotate(-23 273 153)"/>
      <path d="M250 143q22 15 45 14m-44 5q20 13 40 8"/>
    </g>
    <g fill="#a5c9ad" font-family="monospace" font-size="8" letter-spacing="1.5" opacity=".8">
      <text x="390" y="30">SEÑAL / 01</text><text x="62" y="287">MAPA DE HABILIDADES</text>
    </g>
    <path d="M465 39h17v13M56 265v13h16" fill="none" stroke="#8eb39e" opacity=".65"/>
  </svg>`;
}

export function cardArt(kind) {
  const frame = '<path d="M0 35h320M0 70h320M0 105h320M40 0v140M80 0v140M120 0v140M160 0v140M200 0v140M240 0v140M280 0v140" stroke="currentColor" stroke-opacity=".09" stroke-width="1"/>';
  const art = {
    numbers: `<g transform="rotate(-7 160 70)" font-family="system-ui,sans-serif" font-weight="750" text-anchor="middle" font-size="13">
      ${[3,12,8,21,5,16,1,24,10,19,7,14,25,4,11].map((n,i) => {const x=75+(i%5)*35,y=22+Math.floor(i/5)*33; return `<rect x="${x}" y="${y}" width="29" height="27" rx="6" fill="${n===1?'#293b28':'#f5ffd9'}" fill-opacity="${n===1?1:.9}" stroke="#587044" stroke-opacity=".27"/><text x="${x+14.5}" y="${y+18}" fill="${n===1?'#d9ff85':'#3b5136'}">${n}</text>`;}).join('')}</g>`,
    reaction: `<circle cx="160" cy="70" r="55" fill="none" stroke="currentColor" stroke-opacity=".22" stroke-dasharray="3 4"/><circle cx="160" cy="70" r="43" fill="none" stroke="currentColor" stroke-opacity=".4"/><circle cx="160" cy="70" r="32" fill="#7560d3"/><path d="m164 42-22 32h17l-3 25 24-36h-17z" fill="#f3edff"/><circle cx="205" cy="39" r="5" fill="#8a72e8"/><path d="M90 69h19m103 1h18" stroke="currentColor" stroke-width="2" opacity=".4"/>`,
    tiles: `<g transform="rotate(8 160 70)">${Array.from({length:9},(_,i)=>{const x=108+i%3*36,y=17+Math.floor(i/3)*36;return `<rect x="${x}" y="${y}" width="29" height="29" rx="8" fill="${['#f39778','#fbd7c5','#f8b292','#fbd7c5','#d96b52','#fbd7c5','#f8b292','#fbd7c5','#f39778'][i]}" stroke="#b96852" stroke-opacity=".25"/>`;}).join('')}</g>`,
    matrix: `<g transform="rotate(-6 160 70)">${Array.from({length:9},(_,i)=>{const x=109+i%3*36,y=17+Math.floor(i/3)*36;return `<rect x="${x}" y="${y}" width="29" height="29" rx="6" fill="#f3f5ff" fill-opacity=".85" stroke="currentColor" stroke-opacity=".22"/><g transform="translate(${x+14.5} ${y+14.5}) rotate(${i*25})" fill="currentColor" opacity=".78"><path d="M0 -9 9 7 -9 7z"/></g>`;}).join('')}</g>`,
    clicks: '<g transform="rotate(-10 160 70)"><rect x="130" y="17" width="60" height="105" rx="29" fill="#fff1df" stroke="#a96445" stroke-width="2"/><path d="M130 53h60m-30-35v35" stroke="#a96445" stroke-width="2"/><rect x="155" y="30" width="10" height="18" rx="5" fill="#db8153"/><path d="m191 29 9-7m-6 19 13-2m-13 12 10 5" stroke="#ad633f" stroke-width="3" stroke-linecap="round"/></g>',
    sound: '<g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round">'+Array.from({length:17},(_,i)=>{const h=9+42*Math.abs(Math.sin(i*.68))*Math.sin((i+1)/18*Math.PI);return `<path d="M${80+i*10} ${70-h}v${h*2}"/>`;}).join('')+'</g>',
    target: '<g fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="160" cy="70" r="47"/><circle cx="160" cy="70" r="32"/><circle cx="160" cy="70" r="17"/><path d="M160 14v20m0 72v20m-56-56h20m72 0h20"/></g><circle cx="160" cy="70" r="6" fill="currentColor"/>',
    gridMemory: `<g transform="rotate(-5 160 70)">${Array.from({length:16},(_,i)=>`<rect x="${109+i%4*26}" y="${19+Math.floor(i/4)*26}" width="21" height="21" rx="4" fill="currentColor" opacity="${[1,4,6,9,10,15].includes(i)?'.8':'.18'}"/>`).join('')}</g>`,
    cube: '<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"><path d="m160 17 48 26v52l-48 27-48-27V43zM160 70l48-27m-48 27-48-27m48 27v52"/><path d="m136 30 48 27v52m-48 0V57l48-27m-72 39 48 27 48-27" opacity=".4"/></g>',
    clock: '<g fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="160" cy="70" r="48"/><circle cx="160" cy="70" r="39" stroke-dasharray="2 7"/><path d="M160 37v33l21 13" stroke-width="4" stroke-linecap="round"/></g><circle cx="160" cy="70" r="5" fill="currentColor"/>',
    words: '<g transform="rotate(-7 160 70)" font-family="system-ui,sans-serif" font-weight="750" text-anchor="middle" fill="currentColor"><rect x="104" y="25" width="67" height="53" rx="9" fill="#fff" fill-opacity=".55" stroke="currentColor" stroke-opacity=".25"/><text x="137" y="62" font-size="30">Aa</text><rect x="158" y="67" width="64" height="42" rx="8" fill="#fff" fill-opacity=".7" stroke="currentColor" stroke-opacity=".25"/><text x="190" y="94" font-size="17">Bb</text></g>',
    colors: '<g transform="rotate(7 160 70)" font-size="22" font-family="system-ui,sans-serif" font-weight="800" text-anchor="middle"><text x="160" y="58" fill="#7355bf">ROJO</text><text x="160" y="91" fill="#c35945">AZUL</text></g>'
  };
  return `<svg viewBox="0 0 320 140" aria-hidden="true">${frame}${art[kind] || art.target}</svg>`;
}
