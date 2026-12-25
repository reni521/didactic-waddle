function stroke(ctx, path, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke(new Path2D(path));
}

function floral(ctx, x, y, radius, color, petals) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(radius/100,radius/100);
  for(let i=0;i<petals;i++) {
    ctx.rotate(Math.PI*2/petals);
    stroke(ctx,'M0 -12 C-35 -31 -30 -80 0 -99 C30 -80 35 -31 0 -12Z',color,2.7);
    stroke(ctx,'M0 -14 Q-12 -52 0 -83 Q12 -52 0 -14 M0 -34 L0 -73',color,1.8);
  }
  for(const r of [8,15,23]) {
    ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();
  }
  ctx.restore();
}

function butterfly(ctx,x,y,s,angle,color) {
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(s,s);
  for(const d of [-1,1]) {
    ctx.save();ctx.scale(d,1);
    const wing=new Path2D('M0 0 C25 -55 115 -106 89 -30 Q80 -5 43 2 C88 25 48 89 19 54 Q2 35 0 0Z');
    ctx.fillStyle=color+'38';ctx.fill(wing);
    ctx.strokeStyle=color;ctx.lineWidth=3;ctx.stroke(wing);
    stroke(ctx,'M0 0 Q28 -19 83 -54 M0 0 Q46 -5 82 -29 M0 0 Q35 10 51 35 M0 0 Q13 30 26 54 M0 0 Q28 -45 64 -69',color,2);
    for(let i=0;i<5;i++) {
      ctx.beginPath();ctx.arc(48+i*8,-57+i*6,2.7,0,Math.PI*2);ctx.fillStyle='#ffeca8';ctx.fill();
    }
    ctx.restore();
  }
  stroke(ctx,'M0 20 L0 -20 Q-3 -38 -17 -42 M0 -20 Q2 -38 17 -42',color,3);
  ctx.restore();
}

function leaf(ctx,x,y,s,angle,color) {
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(s,s);
  stroke(ctx,'M0 0 Q34 -85 108 -157',color,3);
  for(let i=0;i<13;i++) {
    const t=i/13, x0=68*t+40*t*t, y0=-170*t+13*t*t;
    const size=12+Math.sin(Math.PI*t)*48;
    for(const d of [-1,1]) {
      ctx.beginPath();ctx.moveTo(x0,y0);
      ctx.quadraticCurveTo(x0+d*size*.8,y0-20,x0+d*size,y0-56);
      ctx.quadraticCurveTo(x0+d*size*.36,y0-16,x0,y0+5);
      ctx.fillStyle=color+'65';ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.stroke();
    }
  }
  ctx.restore();
}

function skull(ctx,x,y,s) {
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  const shape=new Path2D('M-34 25 Q-72 10 -60 -36 Q-51 -77 0 -76 Q51 -77 60 -36 Q72 10 34 25 L30 55 Q0 69 -30 55Z');
  ctx.fillStyle='#ffda91';ctx.fill(shape);ctx.lineWidth=5;ctx.strokeStyle='#1b3c51';ctx.stroke(shape);
  for(const d of [-1,1]) {
    ctx.fillStyle='#083d58';ctx.beginPath();ctx.ellipse(25*d,-12,18,22,d*.27,0,Math.PI*2);ctx.fill();
    floral(ctx,25*d,-12,14,'#ff9342',7);
  }
  stroke(ctx,'M0 3 L-7 19 L7 19 Z M-29 33 Q0 43 29 33 M-19 34 L-19 55 M-7 36 L-7 58 M7 36 L7 58 M19 34 L19 55','#193b54',3);
  floral(ctx,0,-53,18,'#c64452',8);
  ctx.restore();
}

export function labelDetails(ctx,flavor,random) {
  ctx.save();
  const kind=flavor.pattern;
  for(const side of [-1,1]) {
    const x=768+side*222;
    ctx.globalAlpha=kind==='carbon'?.38:.86;
    if(kind==='fiesta') {
      for(let j=0;j<7;j++) floral(ctx,x+side*(j%2)*38,105+j*140,62+random()*32,j%2?'#ffcd56':'#ff926b',8);
      skull(ctx,x,305,1.02);skull(ctx,x+side*19,744,.92);
    } else if(kind==='wings') {
      for(let j=0;j<6;j++) butterfly(ctx,x+random()*40-20,110+j*155,.52+random()*.36,side*(.35+random()),'#692c47');
      for(let j=0;j<5;j++) floral(ctx,x+side*70,150+j*170,52,'#ffe8b5',6);
    } else if(kind==='palm') {
      for(let j=0;j<8;j++) leaf(ctx,x+side*random()*65,130+j*134,.72+random()*.42,side*(.5+random()*1.7),flavor.mark);
      for(let j=0;j<5;j++) floral(ctx,x+side*13,130+j*187,48,flavor.ink,5);
    } else if(kind==='frost') {
      for(let j=0;j<7;j++) {
        floral(ctx,x,110+j*142,98,'#73868d',14);
        floral(ctx,x,110+j*142,67,'#ffffff',14);
      }
    } else {
      for(let j=0;j<11;j++) {
        const y=95+j*83;
        ctx.save();ctx.translate(x,y);ctx.scale(side,1);
        stroke(ctx,'M-40 0 L-5 -23 29 -6 92 -60 M-40 12 L-5 -11 29 6 92 -48',flavor.mark,2);
        ctx.restore();
      }
    }
  }
  ctx.save();
  ctx.translate(768,385);
  ctx.globalAlpha=kind==='carbon'?.28:.34;
  for(let i=0;i<66;i++) {
    const angle=i*Math.PI*2/66;
    const radius=175+random()*52;
    ctx.save();ctx.rotate(angle);
    ctx.strokeStyle=i%3===0?flavor.ink:flavor.mark;
    ctx.lineWidth=i%4===0?2.6:1;
    ctx.beginPath();ctx.moveTo(0,-radius*.82);ctx.lineTo(0,-radius);ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  ctx.globalAlpha=.7;
  for(const y of [63,70,954,961]) {
    ctx.fillStyle=flavor.mark;ctx.fillRect(0,y,1536,2);
  }
  ctx.globalAlpha=.85;
  ctx.fillStyle=flavor.ink;
  ctx.textAlign='center';ctx.font='600 19px Oswald, sans-serif';
  ctx.letterSpacing='3px';
  ctx.fillText(flavor.series.includes('Ultra')?'ZERO SUGAR':'ENERGY DRINK',768,110);
  for(const side of [-1,1]) {
    ctx.save();ctx.translate(768+side*193,875);
    for(let j=0;j<3;j++) {
      ctx.fillStyle=flavor.mark;ctx.beginPath();ctx.moveTo(-13+j*10,8);ctx.lineTo(-7+j*10,-8);ctx.lineTo(-3+j*10,-8);ctx.lineTo(-9+j*10,8);ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

export function brushedMetal(ctx, random) {
  ctx.save();
  for(let i=0;i<2600;i++) {
    ctx.fillStyle=random()>.5?'#ffffff0a':'#0000000e';
    ctx.fillRect(random()*1536,random()*1024,random()*110+8,.45+random()*.6);
  }
  ctx.restore();
}

export function backLabel(ctx, flavor, paths) {
  ctx.save();
  for (const center of [0,1536]) {
    ctx.save();
    ctx.translate(center,0);
    ctx.fillStyle=flavor.base+'ed';
    ctx.beginPath();ctx.roundRect(-187,105,374,800,24);ctx.fill();
    ctx.strokeStyle=flavor.mark;ctx.lineWidth=3;ctx.stroke();
    ctx.save();ctx.translate(-48,147);ctx.scale(.62,.62);
    ctx.fillStyle=flavor.mark;
    for (const shape of paths) ctx.fill(new Path2D(shape));
    ctx.restore();
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle=flavor.ink;ctx.font='700 54px Oswald, sans-serif';
    ctx.fillText('MONSTER',0,355,315);
    ctx.fillStyle=flavor.mark;ctx.font='600 29px Oswald, sans-serif';
    ctx.fillText(flavor.name.toUpperCase(),0,417,310);
    ctx.fillRect(-142,457,284,2);
    ctx.fillStyle=flavor.ink;ctx.font='600 23px Manrope, sans-serif';
    const words=flavor.description.split(' ');
    const lines=[];let line='';
    for(const word of words) {
      const test=line?line+' '+word:word;
      if(line && ctx.measureText(test).width>289) {lines.push(line);line=word;}
      else line=test;
    }
    if(line) lines.push(line);
    lines.forEach((value,i)=>ctx.fillText(value,0,500+i*35,295));
    ctx.fillStyle=flavor.mark;ctx.fillRect(-142,721,284,2);
    ctx.font='600 25px Oswald, sans-serif';
    ctx.fillText(flavor.series.toUpperCase(),0,765,290);
    ctx.globalAlpha=.7;
    for(let i=0;i<17;i++) {
      const x=-130+i*16;
      ctx.beginPath();ctx.moveTo(x,840);ctx.lineTo(x+12,804);ctx.lineTo(x+17,804);ctx.lineTo(x+5,840);ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}
