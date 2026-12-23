/* Purpose-built inline SVG. Geometry is schematic, the 88-layer map uses config order. */
const Art = (() => {
  const paths = {
    grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
    box:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5',
    route:'M5 8a3 3 0 1 0 0-6 3 3 0 1 0 0 6ZM19 22a3 3 0 1 0 0-6 3 3 0 1 0 0 6ZM8 5h10a3.5 3.5 0 1 1 0 7H6a3.5 3.5 0 1 0 0 7h10',
    chart:'M4 3v17h17M8.5 15v-5M14 15V5M19.5 15V8',
    trend:'M2 17l7-7 4 4 8-9M15 5h6v6',
    refresh:'M3 11a9 9 0 0 1 15-6l3 3M21 3v5h-5M21 13a9 9 0 0 1-15 6l-3-3M3 21v-5h5',
    book:'M12 6Q8 2 2 4v15q6-2 10 1 4-3 10-1V4q-6-2-10 2v14',
    file:'M6 2h8l5 5v15H5V2zM14 2v6h5M9 12h6m-6 4h6',
    download:'M12 3v12m-5-5 5 5 5-5M3 15v5a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-5',
    play:'M6 4.6Q6 3 7.6 4L20 11Q21.5 12 20 13L7.6 20Q6 21 6 19.4Z',
    arrow:'M4 12h16m-6-6 6 6-6 6', next:'M9 6l6 6-6 6', prev:'M15 6l-6 6 6 6',
    chevron:'M6 9l6 6 6-6', external:'M5 19 19 5M6 5h13v13',
    expand:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',
    cpu:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3',
    network:'M12 7v4M5 16v-5h14v5M12 11v5M9 2h6v5H9zM2 16h6v6H2zM16 16h6v6h-6z',
    bolt:'M14 2 3 14h8l-1 8 11-12h-8z',
    database:'M4 6a8 3.5 0 1 0 16 0 8 3.5 0 1 0-16 0ZM4 6v12a8 3.5 0 0 0 16 0V6M4 12a8 3.5 0 0 0 16 0',
    info:'M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20ZM12 11v5m0-9v.4',
    target:'M21 12a9 9 0 1 1-9-9m4 9a4 4 0 1 1-4-4m0 4 9-9m-4 4V3m0 4h4',
    messages:'M21 15a2 2 0 0 1-2 2H9l-6 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2ZM8 8h8m-8 4h5',
    close:'m6 6 12 12M18 6 6 18', check:'m4 12 5 5 11-11', search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-2 6 6 6',
    sliders:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h2m4 0h12M7 4h4v4H7zM13 10h4v4h-4zM5 16h4v4H5z',
    activity:'M2 12h5l3-9 4 18 3-9h5', clock:'M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20Zm0-15v5l3 2',
    flash:'M10 3h4m-3 0v6l-7 11q0 1 1 1h14q1 0 1-1L13 9V3M8 14h8',
    list:'M4 6h.5M9 6h11M4 12h.5M9 12h11M4 18h.5M9 18h11',
    git:'M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.36-1.18-3.36-1.18-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.64-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65a3.88 3.88 0 0 1 1.03 2.69c0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.86V21c0 .27.18.58.69.48A10 10 0 0 0 12 2Z'
  };
  function icon(name,size=18){
    return `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${['git','play'].includes(name)?'currentColor':'none'}" stroke="currentColor" stroke-width="${name==='git'?0:1.85}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
  }
  const boards = [
    ['LM Head','Output','#2459f3','#84baff','#1435ce',52,1,'Đầu ra & MTP'],
    ['LatentMoE','E','#7951df','#c0aeff','#6032d2',111,-1,'40 lớp · Top-22 / 512'],
    ['Attention','*','#079caa','#67ede7','#00949f',169,1,'8 lớp · GQA'],
    ['Mamba-2','M','#2168ee','#79bcff','#1654d0',227,-1,'40 lớp · SSM'],
    ['Embedding','Input','#5875ae','#b4ceff','#698bce',284,1,'4.096 chiều']
  ];
  const lines=(count,make)=>Array.from({length:count},(_,i)=>make(i)).join('');
  function stack() {
    const plate = 'M-116 -4 L-9 -49 Q0 -53 9 -49 L116 -4 Q126 0 116 4 L9 49 Q0 53 -9 49 L-116 4 Q-126 0 -116 -4Z';
    const front = 'M-121 0 Q-121 2 -116 4 L-9 49 Q0 53 9 49 L116 4 Q121 2 121 0 V8 Q121 10 116 12 L9 57 Q0 61 -9 57 L-116 12 Q-121 10 -121 8Z';
    const defs = boards.map(([,k,c,l,d],i)=>`<linearGradient id="face${i}" x2="0.84" y2="1"><stop stop-color="${l}"/><stop offset=".5" stop-color="${i===4?'#deedff':c}"/><stop offset="1" stop-color="${l}"/></linearGradient>
    <linearGradient id="rim${i}"><stop stop-color="${d}"/><stop offset=".48" stop-color="${c}"/><stop offset=".51" stop-color="${d}"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join('');
    function board(i){
      const [name,k,c,l,d,y] = boards[i];
      const pins = lines(13,j=>`<path d="M${22+j*6.8} ${46-j*2.86}v3" stroke="white" opacity="${j%4===0?1:.52}" stroke-width="1.4"/>`);
      const grid = lines(13,j=>`<path d="M${j*12-72} -75v150 M-75 ${j*12-72}h150" stroke="white" opacity=".43" stroke-width=".85"/>`);
      const traces = lines(4,r=>`<g transform="rotate(${r*90})">${lines(7,t=>`<path d="M${t*8-24} 28v${9+t%3*5}l${t*3-9} 8v${18-t%3*4}" stroke="white" opacity=".7" stroke-width="1.35"/><circle cx="${t*11-33}" cy="${63+t%3}" r="2" fill="#eefdff"/>`)}</g>`);
      const chips = i===0?`<g fill="none">${traces}</g><rect x="-34" y="-34" width="68" height="68" rx="8" fill="${d}" stroke="#fff" stroke-width="2.4"/><rect x="-28" y="-28" width="56" height="56" rx="5" stroke="#96cfff" fill="#224ff3" stroke-width="1.5"/>
      <g stroke="white" stroke-width="2.3" fill="none"><path d="M-15 -14l15 6 15-6M-15 0l15-8L15 0 0 9-15 0Zm0 14L0 9l15 5"/></g>
      ${[-15,15].map(x=>[-14,0,14].map(z=>`<circle cx="${x}" cy="${z}" r="3.7" fill="white"/>`).join('')).join('')}<circle cy="-8" r="4" fill="#fff"/><circle cy="9" r="4" fill="#fff"/>`:
      i===1?lines(11,t=>lines(11,j=>`<rect x="${t*12-65}" y="${j*12-65}" width="10" height="10" rx="2" fill="${(t+j)%4?'#ffffff':'#331abb'}" opacity="${(t+j)%4?0.28:.5}"/>`)):
      i===2?lines(11,t=>`<path d="M-66 ${t*12-60}h132" stroke="white" stroke-width="2" stroke-dasharray="3 3" opacity=".76"/>`):
      i===3?`<g fill="none">${traces}</g>`:grid;
      return `<g class="plate" transform="translate(330 ${y})">
        <path d="${plate}" fill="${d}" transform="translate(0 15)" opacity=".16" filter="url(#blur)"/>
        ${i>0&&i<4?`<use href="#tray" y="8" fill="url(#rim${i})" stroke="${d}"/><use href="#edge" y="8" fill="url(#rim${i})" stroke="${d}"/><use href="#tray" y="8" fill="none" stroke="white" stroke-width="2"/>`:''}
        <use href="#edge" fill="url(#rim${i})" stroke="${d}"/>
        <use href="#tray" fill="url(#face${i})" stroke="${d}" stroke-width="1.3"/>
        <path d="${plate}" fill="none" stroke="white" stroke-width="1.3" stroke-opacity=".86" transform="scale(.94)"/>
        <g transform="matrix(.79 .334 -.79 .334 0 0)">${chips}</g>${pins}
        <g transform="scale(-1 1)">${pins}</g>
      </g>`;
    }
    function label(i){
      const [name,k,c,l,d,y,side,sub]=boards[i], left=side<0;
      const x=left?40:504, x0=330+side*107, x1=330+side*146;
      return `<g data-board="${i}" role="link" tabindex="0" aria-label="${name}, ${sub}">
      <rect x="${left?24:493}" y="${y-34}" width="149" height="72" rx="8" fill="transparent"/>
      <path d="M${x0} ${y+7}h${side*21}L${x1} ${y-6}H${left?164:493}" fill="none" stroke="${c}" stroke-width="1.35"/>
      <circle cx="${x0}" cy="${y+7}" r="4" fill="${c}" stroke="#fff" stroke-width="1.5"/>
      <circle cx="${x}" cy="${y-7}" r="4.4" fill="${c}"/>
      <text x="${x+12}" y="${y-2}" fill="#152441" font-size="15.5" font-weight="700">${name}</text>
      <text x="${x+12}" y="${y+18}" fill="#546680" font-size="13">${sub}</text></g>`;
    }
    return `<svg class="architecture" xmlns="http://www.w3.org/2000/svg" viewBox="0 -10 660 368" aria-label="Sơ đồ nhóm thành phần của Nemotron 3 Super" font-family="Inter, Arial, sans-serif">
    <defs>${defs}<path id="tray" d="${plate}"/><path id="edge" d="${front}"/><filter id="blur" x="-50%" width="200%" y="-100%" height="300%"><feGaussianBlur stdDeviation="6"/></filter></defs>
    <g stroke="#91b6ed" stroke-width="1.2" stroke-dasharray="3,5"><path d="M209 46V295M451 46V295M330 0V342"/></g>
    ${[4,3,2,1,0].map(board).join('')}${[0,1,2,3,4].map(label).join('')}</svg>`;
  }
  return {icon,stack,boards};
})();
