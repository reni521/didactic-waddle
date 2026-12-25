const reduced = matchMedia('(prefers-reduced-motion: reduce)');

export function createEffects(stage) {
  const box = stage.parentElement;
  const field = document.createElement('div');
  field.className = 'energy-field';
  field.setAttribute('aria-hidden','true');
  field.innerHTML = `<svg viewBox="0 0 640 520" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="beam" x1="0" y1="1" x2="1" y2="0">
        <stop stop-color="currentColor" stop-opacity="0"/>
        <stop offset=".24" stop-color="currentColor" stop-opacity=".75"/>
        <stop offset=".57" stop-color="white" stop-opacity=".9"/>
        <stop offset=".79" stop-color="currentColor" stop-opacity=".82"/>
        <stop offset="1" stop-color="currentColor" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <g stroke="url(#beam)" stroke-linecap="round">
      <path d="M16 384C35 455 259 397 427 292S644 101 567 91C515 84 448 109 373 144" stroke-width="2.2"/>
      <path d="M16 384C35 455 259 397 427 292S644 101 567 91C515 84 448 109 373 144" stroke-width="8" opacity=".13"/>
      <path d="M51 410C165 423 391 304 511 194S567 46 450 95" stroke-width=".9" opacity=".78"/>
      <path d="M63 332C120 228 414 105 552 132S496 360 264 420" stroke-width="1.2" opacity=".55"/>
      <path d="M99 369C190 362 450 233 536 109" stroke-width=".7" opacity=".64"/>
    </g>
  </svg>`;
  let seed=1273;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const sparks=[];
  for(let i=0;i<42;i++) {
    const dot=document.createElement('i');
    const side=i%2?1:-1;
    const dx=side*(15+random()*30);
    const y=12+random()*76;
    const size=.9+random()**3*3.1;
    dot.style.cssText=`left:${50+dx}%;top:${y}%;width:${size}px;height:${size*(i%7===0?3.7:1)}px;opacity:${.18+random()*.68};`;
    if(i%5===0) dot.style.background='#fff';
    field.append(dot);
    sparks.push({dot,dx:dx*.72,dy:(y-50)*.5-12});
  }
  box.insertBefore(field,stage);
  const glint=document.createElement('div');
  glint.className='can-glint';
  glint.setAttribute('aria-hidden','true');
  glint.innerHTML='<i></i>';
  box.append(glint);
  const beam=glint.firstChild;
  const arcs=field.querySelector('svg');
  let animations=[];
  function clear(){ animations.forEach(a=>a.cancel());animations=[]; }
  function accent() {
    clear();
    if(reduced.matches || !beam.animate) return;
    animations.push(beam.animate([
      {transform:'translateX(-140%) skewX(-17deg)',opacity:0},
      {opacity:.68,offset:.34},
      {transform:'translateX(300%) skewX(-17deg)',opacity:0}
    ],{duration:790,easing:'cubic-bezier(.15,.55,.3,1)'}));
    animations.push(arcs.animate([
      {transform:'scale(.86) rotate(-8deg)',opacity:.18},
      {transform:'scale(1.035) rotate(1deg)',opacity:1,offset:.55},
      {transform:'scale(1) rotate(0)',opacity:.76}
    ],{duration:850,easing:'ease-out'}));
    for(const {dot,dx,dy} of sparks) {
      animations.push(dot.animate([
        {transform:`translate(${-dx*.7}px,${-dy*.5}px) rotate(38deg) scale(.5)`,opacity:0},
        {opacity:.95,offset:.32},
        {transform:`translate(${dx}px,${dy}px) rotate(38deg) scale(.65)`,opacity:0,offset:.87},
        {transform:'translate(0,0) rotate(38deg)',opacity:0,offset:1}
      ],{duration:650+Math.abs(dx)*12,easing:'ease-out'}));
    }
  }
  reduced.addEventListener?.('change',clear);
  return {accent,clear};
}
