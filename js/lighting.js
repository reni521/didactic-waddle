import { flavors } from './flavors.js';

const palette = flavors.map(({ color }) => [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16)));
const wrap = n => ((n % palette.length) + palette.length) % palette.length;

export function lightAt(phase) {
  const left = Math.floor(phase);
  const fraction = phase - left;
  const t = fraction * fraction * (3 - 2 * fraction);
  const a = palette[wrap(left)];
  const b = palette[wrap(left + 1)];
  const rgb = a.map((v, i) => Math.round(Math.sqrt(v * v * (1 - t) + b[i] * b[i] * t)));
  return '#' + rgb.map(c => c.toString(16).padStart(2, '0')).join('');
}

export function applyLighting(phase) {
  const root = document.documentElement;
  const color = lightAt(phase);
  if (root.style.getPropertyValue('--accent') !== color) root.style.setProperty('--accent', color);
  root.style.setProperty('--light-x', `${50 + Math.sin(phase * Math.PI * 2) * 7}%`);
  return color;
}

