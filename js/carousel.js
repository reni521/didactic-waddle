import { createRotation, TAU, tiltAngle } from './rotation.js';
import { createEffects } from './effects.js';
import { applyLighting } from './lighting.js';
import { flavors, createLabel } from './flavors.js';
import { createSoftwareScene } from './software-scene.js';

const host = document.querySelector('#stage');
const effects = createEffects(host);

const dots = document.querySelector('#flavors');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const count = flavors.length;
const rotation = createRotation(count);
const spinReadout = document.querySelector('#spin-readout');
const spinSlider = document.querySelector('#spin-slider');
const spinReset = document.querySelector('#spin-reset');
let spinFrame = 0;
let lastTap = null;

function showRotation() {
  if (active < 0) return;
  const angle = rotation.degrees(active);
  host.dataset.rotation = String(angle);
  spinReadout.textContent = `${angle}°`;
  if (!spinSlider.matches(':active') || angle!==0) spinSlider.value=String(angle);
  spinSlider.setAttribute('aria-valuetext',`${angle}°`);
  spinReset.disabled = angle === 0;
}

function rotateSelected(angle, immediate=false) {
  if (!scene || active < 0) return;
  rotation.set(active,angle);
  showRotation();
  cancelAnimationFrame(spinFrame);
  const draw = () => { spinFrame=0; scene.draw(phase); };
  if (immediate) draw();
  else spinFrame=requestAnimationFrame(draw);
}

function resetRotation() {
  if (!scene || active < 0) return;
  effects.clear();
  rotateSelected(0,true);
}
spinReset.addEventListener('click',resetRotation);
spinSlider.addEventListener('input',()=>{
  if(!scene) return;
  effects.clear();
  cancelAnimationFrame(frame);
  phase=target;
  applyLighting(phase);
  const degrees=Number(spinSlider.value);
  rotateSelected(degrees*Math.PI/180);
  if(degrees===360) {spinSlider.value='360';spinReadout.textContent='360°';spinSlider.setAttribute('aria-valuetext','360°');}
});
spinSlider.addEventListener('change',()=>{
  if(!scene)return;
  cancelAnimationFrame(spinFrame);
  scene.draw(phase);
});
const wrap = n => ((n % count) + count) % count;
let phase = 0;
let target = 0;
let active = -1;
let frame = 0;
let drag = null;
let scene;

function fallbackScene() {
  host.classList.add('fallback');
  const cans = flavors.map((flavor, i) => {
    const item = document.createElement('div');
    item.className = 'flat-can';
    item.dataset.index = i;
    const label = createLabel(flavor);
    const copy=label.cloneNode(false);
    copy.getContext('2d').drawImage(label,0,0);
    item.append(label,copy);
    host.append(item);
    return item;
  });
  return {
    draw(value) {
      cans.forEach((can, i) => {
        const angle = (i - value) * Math.PI * 2 / count;
        const front = (Math.cos(angle) + 1) / 2;
        const x = Math.sin(angle) * (26 + front * 16);
        const shift=rotation.get(i)/TAU*314;
        can.children[0].style.left=`${-107+shift}%`;
        can.children[1].style.left=`${-421+shift}%`;
        can.style.left = `${50 + x}%`;
        can.style.top = `${38 + 15 * front}%`;
        can.style.zIndex = Math.round(front * 100);
        can.style.transform = `translate(-50%, -50%) scale(${.45 + .55 * front ** 2}) rotate(${8*Math.max(0,Math.cos(angle))**5-Math.sin(angle)*4}deg)`;
        can.style.filter = `brightness(${.48 + .52 * front}) drop-shadow(0 20px 14px #0008)`;
      });
    },
    pick(x, y) {
      const item = document.elementFromPoint(x, y)?.closest('.flat-can');
      return item ? Number(item.dataset.index) : -1;
    }
  };
}

const buttons = flavors.map((flavor, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'swatch';
  button.style.setProperty('--swatch', flavor.color);
  button.setAttribute('aria-label', flavor.name);
  button.title = flavor.name;
  button.addEventListener('click', () => select(index));
  dots.append(button);
  return button;
});

function update(index) {
  const next = wrap(index);
  if (next === active) return;
  active = next;
  const flavor = flavors[next];
  showRotation();

  document.querySelector('#name').textContent = flavor.name;
  document.querySelector('#series').textContent = flavor.series;
  document.querySelector('#description').textContent = flavor.description;
  document.querySelector('#counter').textContent = `${String(next + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`;
  buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === next)));
  if (!reduced.matches) {
    document.querySelector('#details').animate([
      { opacity: .3, transform: 'translateY(6px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ], { duration: 240, easing: 'ease-out' });
  }
}

function renderPhase() {
  applyLighting(phase);
  scene.draw(phase);
}

function animate() {
  effects.clear();
  cancelAnimationFrame(frame);
  if (!scene) return;
  if (reduced.matches) {
    phase = target;
    renderPhase();
    return;
  }
  const start = performance.now();
  const from = phase;
  const distance = target - from;
  const duration = Math.min(1250, 480 + Math.abs(distance) * 240);
  function tick(now) {
    const progress = Math.max(0,Math.min(1, (performance.now() - start) / duration));
    phase = from + distance * (progress * progress * (3 - 2 * progress));
    renderPhase();
    if (progress < 1) frame = requestAnimationFrame(tick);
    else {
      phase = target;
      if (Math.abs(distance)>.015) effects.accent();
    }
  }
  frame = requestAnimationFrame(tick);
}

function go(value) {
  target = Math.round(value);
  update(target);
  animate();
}

function select(index) {
  let delta = wrap(index - wrap(target));
  if (delta > count / 2) delta -= count;
  go(target + delta);
}

for (const direction of [-1, 1]) {
  document.querySelector(direction < 0 ? '#prev' : '#next').addEventListener('click', () => go(target + direction));
}

document.querySelector('#collection').addEventListener('keydown', event => {
  if (event.target===spinSlider || event.altKey || event.ctrlKey || event.metaKey) return;
  if(event.target===host && event.key==='Home') {
    event.preventDefault();resetRotation();return;
  }
  if(event.target===host && event.shiftKey && ['ArrowLeft','ArrowRight'].includes(event.key)) {
    event.preventDefault();
    if(Math.abs(phase-target)<.001) rotateSelected(rotation.get(active)+(event.key==='ArrowRight'?1:-1)*Math.PI/12,true);
    return;
  }
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    go(target + (event.key === 'ArrowRight' ? 1 : -1));
    if (dots.contains(document.activeElement)) buttons[active].focus();
  }
});

host.addEventListener('pointerdown', event => {
  if (!scene || !event.isPrimary || event.button !== 0) return;
  cancelAnimationFrame(frame);
  effects.clear();
  host.setPointerCapture(event.pointerId);
  const picked=scene.pick(event.clientX,event.clientY);
  const spin=picked===active && Math.abs(phase-target)<.001;
  drag={id:event.pointerId,x:event.clientX,y:event.clientY,phase,moved:false,spin,angle:rotation.get(active),index:active};
  host.dataset.gesture=spin?'rotate':'carousel';
  host.classList.add('grabbing');
});

host.addEventListener('pointermove', event => {
  if (!drag || drag.id !== event.pointerId) return;
  const dx = event.clientX - drag.x;
  if (Math.abs(dx) < 5 && !drag.moved) return;
  drag.moved = true;
  if(drag.spin) {
    const dy=event.clientY-drag.y;
    const projected=dx*Math.cos(tiltAngle)+dy*Math.sin(tiltAngle);
    const circumference=Math.max(210,Math.min(host.clientHeight*.855,host.clientWidth*.78)*.93);
    rotateSelected(drag.angle+projected/circumference*TAU);
    return;
  }
  phase = drag.phase - dx / Math.max(100, host.clientWidth * .22);
  renderPhase();
  update(Math.round(phase));
});

function release(event) {
  if (!drag || drag.id !== event.pointerId) return;
  const state = drag;
  drag = null;
  host.classList.remove('grabbing');
  if (host.hasPointerCapture(event.pointerId)) host.releasePointerCapture(event.pointerId);
  delete host.dataset.gesture;
  if(state.spin) {
    cancelAnimationFrame(spinFrame);
    spinFrame=0;
    if(state.moved) {
      scene.draw(phase);
      lastTap=null;
    } else if(event.type==='pointerup' && event.pointerType==='touch') {
      const now=event.timeStamp;
      if(lastTap && lastTap.index===active && now-lastTap.time<450 && Math.hypot(event.clientX-lastTap.x,event.clientY-lastTap.y)<24) {
        resetRotation();lastTap=null;
      } else lastTap={time:now,index:active,x:event.clientX,y:event.clientY};
    }
    return;
  }
  if (!state.moved && event.type === 'pointerup') {
    const index = scene.pick(event.clientX, event.clientY);
    if (index >= 0) { select(index); return; }
  }
  go(Math.round(phase));
}

host.addEventListener('dblclick',event=>{
  if(!scene || Math.abs(phase-target)>.001 || scene.pick(event.clientX,event.clientY)!==active) return;
  event.preventDefault();
  if(rotation.get(active)!==0) resetRotation();
  lastTap=null;
});
host.addEventListener('pointerup', release);
host.addEventListener('pointercancel', release);
host.addEventListener('lostpointercapture', release);

function getHardwareContext() {
  const canvas = document.createElement('canvas');
  let gl;
  try {
    gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
      failIfMajorPerformanceCaveat: true
    });
    if (!gl) return null;
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    if (/swiftshader|llvmpipe|softpipe|software rasterizer|microsoft basic render/i.test(renderer || '')) {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return null;
    }
    return { canvas, gl };
  } catch (error) {
    console.info('Проверка WebGL недоступна.', error);
    return null;
  }
}

function showSoftwareScene() {
  cancelAnimationFrame(frame);
  scene?.dispose?.();
  host.replaceChildren();
  host.classList.remove('fallback');
  try {
    scene = createSoftwareScene(host,rotation);
    host.dataset.mode = 'canvas';
  } catch (error) {
    console.warn('Не удалось создать проекцию банок.', error);
    host.replaceChildren();
    scene = fallbackScene();
    host.dataset.mode = 'fallback';
  }
  renderPhase();
  host.classList.add('ready');
  const poster = document.querySelector('#loading');
  if (poster && !poster.hidden) {
    if (reduced.matches) poster.hidden = true;
    else setTimeout(() => { poster.hidden = true; }, 560);
  }
}

async function init() {
  update(0);
  if (document.fonts) {
    await Promise.race([
      document.fonts.load('700 112px Oswald').catch(() => []),
      new Promise(resolve => setTimeout(resolve, 1200))
    ]);
  }
  phase = reduced.matches ? target : target - .35;
  showSoftwareScene();
  animate();
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const context = getHardwareContext();
  if (!context) return;
  let nextScene;
  try {
    const { createScene } = await import('./scene.js');
    if (context.gl.isContextLost()) return;
    nextScene = createScene(host, context,rotation);
    nextScene.draw(phase);
    if (context.gl.isContextLost()) {
      nextScene.dispose();
      return;
    }
    const previous = scene;
    scene = nextScene;
    previous.dispose?.();
    host.classList.remove('fallback');
    host.replaceChildren(context.canvas);
    host.dataset.mode = 'webgl';
    context.canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      if (scene !== nextScene) return;
      showSoftwareScene();
      animate();
    }, { once: true });
  } catch (error) {
    nextScene?.dispose?.();
    console.info('Используется режим Canvas.', error);
    if (scene === nextScene || !host.childElementCount) showSoftwareScene();
  }
}

init().catch(error => {
  console.error('Ошибка запуска коллекции', error);
  if (!scene) {
    host.classList.remove('ready');
    const poster = document.querySelector('#loading');
    if (poster) poster.hidden = false;
  }
});
