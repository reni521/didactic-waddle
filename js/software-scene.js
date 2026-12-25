import { lightAt } from './lighting.js';
import { flavors, createLabel } from './flavors.js';

const TAU = Math.PI * 2;
const clamp = (x, min, max) => Math.min(max, Math.max(min, x));

function makeTexture(flavor) {
  return createLabel(flavor);
}

function focusLight(ctx,item,accent) {
  const {x,y,radius:r,height:h,focus}=item;
  if (focus < .015) return;
  ctx.save();
  ctx.globalAlpha=focus;
  ctx.translate(x,y);
  ctx.scale(1,h/(r*3.25));
  const aura=ctx.createRadialGradient(0,0,r*.65,0,0,r*2.35);
  aura.addColorStop(0,accent+'66');
  aura.addColorStop(.36,accent+'30');
  aura.addColorStop(1,accent+'00');
  ctx.fillStyle=aura;
  ctx.fillRect(-r*2.4,-r*2.4,r*4.8,r*4.8);
  ctx.restore();
  ctx.save();ctx.translate(x-Math.sin(item.tilt)*h*.48,y+h/2+r*.08);ctx.scale(1,.17);
  ctx.globalAlpha=focus*.85;
  const pool=ctx.createRadialGradient(0,0,r*.35,0,0,r*2.3);
  pool.addColorStop(0,accent+'b0');pool.addColorStop(.48,accent+'39');pool.addColorStop(1,accent+'00');
  ellipse(ctx,0,0,r*2.3,r*2.3,pool);
  ctx.restore();
}

function ellipse(ctx, x, y, rx, ry, fill, stroke, lineWidth = 1) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}

function metallic(ctx, radius) {
  const g = ctx.createLinearGradient(-radius, 0, radius, 0);
  for (const [stop, color] of [[0,'#444a4a'],[.09,'#cdd3d5'],[.2,'#fafafa'],[.36,'#8e9497'],[.58,'#cdd3d5'],[.8,'#fafafa'],[.94,'#82898c'],[1,'#414849']]) g.addColorStop(stop, color);
  return g;
}

function paintCan(ctx, item, texture, accent) {
  const { x, y, radius:r, height:h, yaw, tilt, brightness, pitch } = item;
  const half = h / 2;
  const lip = r * .83;
  const top = -half + r * .07;
  const bottom = half - r * .075;
  const oval = lip * pitch;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  const metal = metallic(ctx, r);
  if(item.focus>.02) {
    ctx.save();
    ctx.globalAlpha=item.focus*.72;
    ctx.shadowColor=accent;ctx.shadowBlur=r*.23;
    ctx.fillStyle=accent;
    ctx.beginPath();ctx.roundRect(-r*.98,top+r*.14,r*1.96,h-r*.38,r*.22);ctx.fill();
    ctx.restore();
  }
  ellipse(ctx, 0, bottom, lip, oval + r * .045, metal, '#53595b', r * .012);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-lip, top);
  ctx.bezierCurveTo(-lip, top+r*.19, -r, top+r*.22, -r, top+r*.47);
  ctx.lineTo(-r, bottom-r*.33);
  ctx.quadraticCurveTo(-r, bottom-r*.14, -lip, bottom);
  ctx.bezierCurveTo(-lip*.45, bottom+oval*1.35, lip*.45, bottom+oval*1.35, lip, bottom);
  ctx.quadraticCurveTo(r, bottom-r*.14, r, bottom-r*.33);
  ctx.lineTo(r, top+r*.47);
  ctx.bezierCurveTo(r, top+r*.22, lip, top+r*.19, lip, top);
  ctx.closePath();
  ctx.clip();
  const strips = clamp(Math.ceil(r * (item.focus>.5 ? 2 : 1.2)), 36, 240);
  for (let i=0; i<strips; i++) {
    const a = i / strips * Math.PI - Math.PI / 2;
    const b = (i+1) / strips * Math.PI - Math.PI / 2;
    const x0 = Math.sin(a) * r;
    const x1 = Math.sin(b) * r;
    const u = ((.5 + (a - yaw) / TAU) % 1 + 1) % 1;
    const curve = Math.cos((a+b)/2) * oval;
    const sx=u*texture.width, sw=(b-a)/TAU*texture.width+.25;
    const dx=x0, dw=x1-x0+.8, dy=top+curve-r*.12, dh=bottom-top+r*.24;
    const first=Math.min(sw,texture.width-sx);
    if(first>0) ctx.drawImage(texture,sx,0,first,texture.height,dx,dy,dw*first/sw,dh);
    if(first<sw) ctx.drawImage(texture,0,0,sw-first,texture.height,dx+dw*first/sw-.25,dy,dw*(sw-first)/sw+.25,dh);
  }
  const surface = ctx.createLinearGradient(-r, 0, r, 0);
  const stops = [
    [0,'#000000c2'],[.018,accent+'b0'],[.04,'#ffffff25'],
    [.075,'#00000067'],[.125,'#00000023'],[.19,'#ffffff38'],
    [.235,'#ffffff12'],[.36,'#ffffff03'],[.53,'#00000000'],
    [.69,'#00000018'],[.81,'#00000049'],[.9,'#0000008c'],
    [.956,'#00000055'],[.982,accent+'a0'],[1,'#ffffff8a']
  ];
  for (const [pos,color] of stops) surface.addColorStop(pos,color);
  ctx.fillStyle = surface;
  ctx.fillRect(-r,-half,r*2,h+r);

  if(item.focus>.01) {
    ctx.save();ctx.globalAlpha=item.focus;
    const edge=ctx.createLinearGradient(-r,0,r,0);
    for(const [p,c] of [[0,'#ffffffce'],[.009,accent+'bc'],[.036,accent+'35'],[.075,accent+'00'],[.88,accent+'00'],[.963,accent+'40'],[.993,accent+'ed'],[1,'#ffffffcc']]) edge.addColorStop(p,c);
    ctx.fillStyle=edge;ctx.fillRect(-r,-half,2*r,h+r);
    ctx.restore();
  }
  const highlightX = -r*(.58+Math.sin(yaw)*.12);
  const strip = ctx.createLinearGradient(highlightX-r*.18,0,highlightX+r*.18,0);
  strip.addColorStop(0,'#ffffff00');
  strip.addColorStop(.38,'#ffffff14');
  strip.addColorStop(.5,'#ffffff38');
  strip.addColorStop(.68,'#ffffff10');
  strip.addColorStop(1,'#ffffff00');
  ctx.fillStyle=strip;
  ctx.fillRect(-r,-half,r*2,h+r);

  const shoulder = ctx.createLinearGradient(0, top, 0, bottom);
  for (const [pos,color] of [[0,'#000000d6'],[.024,'#00000070'],[.047,'#ffffff4d'],[.069,'#ffffff15'],[.115,'#ffffff00'],[.82,'#00000000'],[.93,'#00000020'],[.964,'#0000006c'],[.982,'#ffffff30'],[1,'#000000a0']]) shoulder.addColorStop(pos,color);
  ctx.fillStyle = shoulder;
  ctx.fillRect(-r,-half,r*2,h+r);
  const glow = ctx.createRadialGradient(r*.95,bottom-r*.3,0,r*.95,bottom-r*.3,r*1.6);
  glow.addColorStop(0,accent+'55');
  glow.addColorStop(1,accent+'00');
  ctx.fillStyle=glow;
  ctx.fillRect(-r,-half,r*2,h+r);
  if (brightness < 1) {
    ctx.fillStyle = `rgba(4,8,7,${1-brightness})`;
    ctx.fillRect(-r, -half, r*2, h+r);
  }
  ctx.restore();
  ellipse(ctx, 0, top+r*.025, lip*1.015, oval+r*.044, metal, '#35393b', r*.019);
  ellipse(ctx, 0, top, lip, oval+r*.038, metal, '#fafafa', r*.013);
  ellipse(ctx, 0, top-r*.023, lip*.94, oval*.91, '#929a9c', '#eaeeee', r*.018);
  ellipse(ctx, 0, top-r*.023, lip*.82, oval*.8, metal, '#53595d', r*.017);
  ellipse(ctx, 0, top-r*.023, lip*.74, oval*.7, '#89919360', '#ffffff8a', r*.008);
  ctx.save();
  ctx.translate(0, top-r*.023);
  ctx.scale(1,pitch);
  ctx.rotate(-yaw);
  for(let k=0;k<4;k++) {
    ctx.beginPath();ctx.arc(0,0,r*(.58+k*.032),.18,Math.PI*1.82);
    ctx.strokeStyle=k%2?'#ffffff76':'#26333885';ctx.lineWidth=r*.008;ctx.stroke();
  }
  ctx.save();ctx.translate(0,r*.32);
  ellipse(ctx,0,0,r*.265,r*.29,'#cccccc','#4a5558',r*.017);
  ellipse(ctx,0,0,r*.238,r*.265,'#798387','#f5fafb',r*.011);
  ctx.restore();
  ellipse(ctx, 0, r*.34, r*.22, r*.24, '#505859', '#d2d7d9', r*.024);
  ellipse(ctx, 0, -r*.13, r*.19, r*.33, '#374449', '#364247', r*.035);
  ellipse(ctx, 0, -r*.16, r*.185, r*.33, metal, '#edf4f5', r*.025);
  ellipse(ctx, 0, -r*.23, r*.095, r*.135, '#555d60');
  ellipse(ctx, 0, 0, r*.067, r*.067, '#626c70', '#e7eaec', r*.014);
  ellipse(ctx, -r*.011, -r*.014, r*.039, r*.039, '#d8dfe0');
  ctx.restore();
  ctx.restore();
}

export function createSoftwareScene(host,rotation) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d', { alpha: true, willReadFrequently: true });
  if (!ctx) throw new Error('Canvas 2D недоступен');
  const textures = flavors.map(makeTexture);
  const sprites = new Map();
  let settledTimer = 0;
  let disposed = false;

  function spriteFor(item) {
    const key = item.index;
    const angle=rotation.get(key);
    if (sprites.has(key) && sprites.get(key).angle===angle) return sprites.get(key);
    const sprite = document.createElement('canvas');
    sprite.width = 288;
    sprite.height = 640;
    const paint = sprite.getContext('2d', {alpha:true,willReadFrequently:true});
    paintCan(paint, {
      x:144,y:320,radius:117,height:580,
      yaw:angle,tilt:0,brightness:1,pitch:.175,focus:0
    }, textures[key], flavors[key].color);
    sprite.angle=angle;
    sprites.set(key,sprite);
    return sprite;
  }

  function drawMovingCan(item,accent) {
    const sprite=spriteFor(item);
    const scale=item.height/580;
    ctx.save();
    ctx.translate(item.x,item.y);
    ctx.rotate(item.tilt);
    ctx.scale(scale,scale);
    ctx.globalAlpha=1;
    ctx.drawImage(sprite,-144,-320);
    if(item.brightness<.99) {
      ctx.fillStyle=`rgba(4,8,7,${(1-item.brightness)*.85})`;
      ctx.beginPath();ctx.roundRect(-115,-278,230,556,28);ctx.fill();
    }
    if(item.focus>.02) {
      ctx.globalAlpha=item.focus*.72;
      const shine=ctx.createLinearGradient(-117,0,117,0);
      shine.addColorStop(0,accent+'aa');
      shine.addColorStop(.045,accent+'00');
      shine.addColorStop(.93,accent+'00');
      shine.addColorStop(1,accent+'aa');
      ctx.fillStyle=shine;
      ctx.beginPath();ctx.roundRect(-117,-267,234,534,25);ctx.fill();
    }
    ctx.restore();
  }
  let width = 0, height = 0, phase = 0, items = [];
  function draw(value = phase, highQuality = false) {
    if (disposed) return;
    const moving = !highQuality && Math.abs(value-Math.round(value))>.00001;
    clearTimeout(settledTimer);
    if (moving) settledTimer = setTimeout(() => draw(phase,true),160);
    phase = value;
    if (!width || !height) return;
    ctx.clearRect(0, 0, width, height);
    const cameraZ = 8.6;
    const depthRadius = 2.65;
    const frontDistance = cameraZ-depthRadius;
    const canHeight = Math.min(height*.855,width*.78);
    const accent = lightAt(value);
    const radiusX = width*.434;
    items = flavors.map((flavor, index) => {
      const a = (index-value)*TAU/flavors.length;
      const z = Math.cos(a)*depthRadius;
      const front = (Math.cos(a)+1)/2;
      const perspective = frontDistance/(cameraZ-z);
      const focus = Math.pow(Math.max(0, Math.cos(a)), 5);
      const scale = perspective*(.60+.13*front+.27*focus);
      const h = canHeight*scale;
      return {
        index, z, focus,
        x: width/2 + Math.sin(a)*radiusX*perspective,
        y: height*(.50+.32*front+.096*focus)-h/2,
        height:h, radius:h*.202,
        yaw:rotation.get(index)-Math.sin(a)*.48,
        tilt:focus*Math.PI*8/180-Math.sin(a)*.075,
        brightness:.36+.25*front+.39*focus,
        pitch:.175+.105*(1-front)
      };
    }).sort((a,b)=>a.z-b.z);
    for (const item of items) {
      const {x,y,height:h,radius:r} = item;
      focusLight(ctx,item,accent);
      ctx.save();
      ctx.translate(x-Math.sin(item.tilt)*h*.48,y+h/2);
      ctx.scale(1,.17);
      const shadow=ctx.createRadialGradient(0,0,0,0,0,r*1.75);
      shadow.addColorStop(0,'#000000cd');
      shadow.addColorStop(1,'#00000000');
      ellipse(ctx,0,0,r*1.75,r*1.75,shadow);
      ctx.restore();
      ctx.save();
      ctx.translate(x-Math.sin(item.tilt)*h*.48,y+h/2+r*.04);
      ctx.scale(1,.17);
      const contact=ctx.createRadialGradient(0,0,r*.45,0,0,r*1.15);
      contact.addColorStop(0,'#000000d8');
      contact.addColorStop(.72,'#00000078');
      contact.addColorStop(1,'#00000000');
      ellipse(ctx,0,0,r*1.15,r*1.15,contact);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha=1;
      if (moving || (host.dataset.gesture==='rotate' && item.focus<.99)) drawMovingCan(item,accent);
      else paintCan(ctx,item,textures[item.index],accent);
      ctx.restore();
    }
  }
  function resize() {
    const w=host.clientWidth, h=host.clientHeight;
    if (!w || !h || (w===width && h===height)) return;
    width=w; height=h;
    const dpr=Math.min(window.devicePixelRatio || 1,1.75);
    canvas.width=Math.round(width*dpr);
    canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    draw();
  }
  function pick(clientX,clientY) {
    const rect=host.getBoundingClientRect();
    const x=clientX-rect.left, y=clientY-rect.top;
    for (let i=items.length-1;i>=0;i--) {
      const item=items[i];
      const dx=x-item.x,dy=y-item.y;
      const c=Math.cos(item.tilt),s=Math.sin(item.tilt);
      if (Math.abs(dx*c+dy*s)<=item.radius && Math.abs(dy*c-dx*s)<=item.height/2) return item.index;
    }
    return -1;
  }
  host.replaceChildren(canvas);
  resize();
  const observer=new ResizeObserver(resize);
  observer.observe(host);
  return {draw,pick,dispose(){
    disposed=true;
    clearTimeout(settledTimer);
    observer.disconnect();
    canvas.remove();
    textures.forEach(t=>{t.width=t.height=1;});
    sprites.forEach(t=>{t.width=t.height=1;});
    sprites.clear();
  }};
}
