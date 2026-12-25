import { labelDetails, brushedMetal, backLabel } from './details.js';
import { condensation } from './condensation.js';

export const flavors = [
  { id: 'original', name: 'Original', series: 'Monster Energy', color: '#a4ed32', base: '#111512', ink: '#f0f3e9', mark: '#97e329', pattern: 'carbon', description: 'Классический сладкий вкус с лёгкой кислинкой и цитрусовым послевкусием.' },
  { id: 'mango', name: 'Mango Loco', series: 'Juice Monster', color: '#36d9ec', base: '#0089ab', ink: '#fff3cd', mark: '#ffac28', pattern: 'fiesta', description: 'Сочное манго, тропические фрукты и яркая сладость в мексиканском стиле.' },
  { id: 'ultra', name: 'Ultra White', series: 'Monster Ultra', color: '#d8e9f4', base: '#e5e9e9', ink: '#313b41', mark: '#87949a', pattern: 'frost', description: 'Лёгкий цитрусовый вкус с освежающей кислинкой. Без сахара.' },
  { id: 'pipeline', name: 'Pipeline Punch', series: 'Juice Monster', color: '#ff83aa', base: '#e94d82', ink: '#fff1ed', mark: '#802241', pattern: 'palm', description: 'Гавайское сочетание маракуйи, апельсина и гуавы с мягким фруктовым послевкусием.' },
  { id: 'paradise', name: 'Ultra Paradise', series: 'Monster Ultra', color: '#83ed65', base: '#54bc37', ink: '#152e20', mark: '#194a2b', pattern: 'palm', description: 'Киви, лайм и прохладная огуречная нота. Тропический вкус без сахара.' },
  { id: 'peach', name: 'Monarch', series: 'Juiced Monster', color: '#ffad65', base: '#ef885a', ink: '#42283b', mark: '#722d48', pattern: 'wings', description: 'Мягкий персик и сочный нектарин с лёгкой цитрусовой кислинкой.' }
];

export const clawPaths = [
  'M8 5 L20 13 27 9 44 31 40 39 48 59 44 62 50 86 47 97 51 115 47 135 48 154 43 171 43 189 36 207 32 243 28 216 27 195 30 180 26 167 28 143 24 126 26 109 21 91 23 78 17 61 19 48 12 33 14 25 4 11 Z',
  'M59 8 L71 14 80 7 92 20 99 37 94 44 102 63 96 76 100 90 94 107 97 124 90 144 91 158 84 179 82 201 73 233 71 206 68 188 72 163 68 148 72 131 68 112 72 100 66 78 69 65 61 47 64 36 55 21 Z',
  'M111 15 L124 19 136 5 146 9 143 24 151 33 143 54 144 68 138 83 138 104 131 124 132 140 123 161 121 183 111 203 103 226 105 205 103 190 109 169 107 154 113 133 111 118 117 98 115 79 121 59 118 46 122 35 108 26 Z'
];

function randomSource(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function ornament(ctx, flavor, random) {
  const kind = flavor.pattern;
  ctx.save();
  ctx.strokeStyle = flavor.ink;
  ctx.lineWidth = 2;
  ctx.globalAlpha = kind === 'carbon' ? .045 : .25;
  if (kind === 'carbon') {
    for (let x = -1024; x < 1536; x += 13) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 650, 1024); ctx.stroke();
    }
  } else {
    for (let i = 0; i < 80; i++) {
      ctx.save();
      ctx.translate(random() * 1536, random() * 1024);
      ctx.rotate(random() * Math.PI * 2);
      const s = .4 + random() * 1.4;
      ctx.scale(s, s);
      if (kind === 'palm') {
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10, -70, 65, -105); ctx.stroke();
        for (let j = 0; j < 9; j++) {
          const y = -j * 10, x = j * j * .65;
          for (const d of [-1, 1]) {
            ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + d * 25, y - 10, x + d * 29, y - 36); ctx.stroke();
          }
        }
      } else if (kind === 'wings') {
        for (const d of [-1, 1]) {
          ctx.save(); ctx.scale(d, 1);
          ctx.stroke(new Path2D('M0 0 C75 -90 88 -8 34 8 C72 48 9 66 0 0 M0 0 L54 -28 M0 0 L28 33'));
          ctx.restore();
        }
      } else {
        const n = kind === 'fiesta' ? 8 : 12;
        ctx.strokeStyle = kind === 'fiesta' && i % 2 ? '#ffb536' : flavor.ink;
        for (let j = 0; j < n; j++) {
          ctx.rotate(Math.PI * 2 / n);
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-20, -35, 0, -72, 0, -72); ctx.bezierCurveTo(18, -38, 15, -12, 0, 0); ctx.stroke();
        }
      }
      ctx.restore();
    }
  }
  ctx.restore();
}

function lettering(ctx, text, y, size, width, color, spacing = 0) {
  ctx.save(); ctx.translate(768, y);
  ctx.font = `700 ${size}px Oswald, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.letterSpacing = `${spacing}px`;
  ctx.fillStyle = color;
  ctx.scale(width / ctx.measureText(text).width, 1);
  ctx.fillText(text, 0, 0); ctx.restore();
}

export function createLabel(flavor) {
  const canvas = document.createElement('canvas');
  canvas.width = 1536; canvas.height = 1024;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const random = randomSource(100 + flavors.indexOf(flavor));
  ctx.fillStyle = flavor.base; ctx.fillRect(0, 0, 1536, 1024);
  ornament(ctx, flavor, random);
  const shade = ctx.createRadialGradient(768, 480, 70, 768, 480, 450);
  shade.addColorStop(0, flavor.base + 'ef'); shade.addColorStop(1, flavor.base + '00');
  ctx.fillStyle = shade; ctx.fillRect(0, 0, 1536, 1024);
  labelDetails(ctx, flavor, random);
  brushedMetal(ctx, random);
  ctx.save(); ctx.translate(614, 137); ctx.scale(2, 1.91);
  for (const shape of clawPaths) {
    const path = new Path2D(shape);
    ctx.strokeStyle = '#090e0bc0'; ctx.lineWidth = 3; ctx.stroke(path);
    const foil = ctx.createLinearGradient(0,0,147,218);
    foil.addColorStop(0,flavor.mark);
    foil.addColorStop(.36,flavor.mark);
    foil.addColorStop(.49,flavor.ink);
    foil.addColorStop(.54,flavor.mark);
    foil.addColorStop(1,flavor.mark);
    ctx.fillStyle=flavor.mark;ctx.fill(path);
    ctx.save();ctx.globalAlpha=.45;ctx.fillStyle=foil;ctx.fill(path);ctx.restore();
    ctx.strokeStyle='#ffffff45';ctx.lineWidth=.85;ctx.stroke(path);
    ctx.save(); ctx.clip(path);
    for (let i = 0; i < 340; i++) {
      ctx.fillStyle = random() > .5 ? '#ffffff38' : '#00000038';
      ctx.fillRect(random() * 150, random() * 245, random() * 2, random() * 7);
    }
    ctx.restore();
  }
  ctx.restore();
  ctx.save();
  ctx.shadowColor='#030504a0';ctx.shadowBlur=6;ctx.shadowOffsetY=3;
  lettering(ctx, 'MONSTER', 657, 116, 418, flavor.ink, 1);
  ctx.restore();
  lettering(ctx, flavor.series.includes('Ultra') ? 'U L T R A' : 'E N E R G Y', 758, 49, 315, flavor.mark, 5);
  ctx.save();
  ctx.translate(768,873);
  const plate=new Path2D('M-196 -37 L198 -37 179 36 -212 36Z');
  ctx.fillStyle=flavor.mark;ctx.fill(plate);
  ctx.strokeStyle=flavor.ink;ctx.lineWidth=2;ctx.stroke(plate);
  ctx.globalAlpha=.55;
  ctx.fillStyle=flavor.ink;
  for(let i=0;i<3;i++)ctx.fillRect(-168+i*111,-47,84,2);
  ctx.restore();
  const plateInk=['original','mango'].includes(flavor.id)?'#101411':'#ffffff';
  lettering(ctx, flavor.name.toUpperCase(), 871, 48, Math.min(345,flavor.name.length*31),plateInk,2);
  for (const x of [255, 1281]) {
    ctx.save(); ctx.translate(x, 500); ctx.rotate(-Math.PI / 2);
    ctx.globalAlpha = .6; ctx.fillStyle = flavor.ink; ctx.textAlign = 'center';
    ctx.font = '700 58px Oswald, sans-serif'; ctx.fillText(flavor.series.toUpperCase(), 0, 0);
    ctx.restore();
  }
  for (let i = 0; i < 32000; i++) {
    ctx.fillStyle = random() > .5 ? '#ffffff12' : '#00000013';
    ctx.fillRect(random() * 1536, random() * 1024, 1.5, 1.5);
  }
  backLabel(ctx, flavor, clawPaths);
  condensation(ctx, random);
  return canvas;
}
