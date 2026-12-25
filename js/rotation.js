export const TAU = Math.PI * 2;
export const tiltAngle = 8 * Math.PI / 180;
export function normalize(angle) {
  const wrapped=((angle%TAU)+TAU)%TAU;
  return wrapped<1e-10 || TAU-wrapped<1e-10 ? 0 : wrapped;
}

export function createRotation(count) {
  const angles = new Float64Array(count);
  return {
    get(index) { return angles[index] || 0; },
    set(index, angle) { angles[index] = normalize(angle); },
    reset(index) { angles[index] = 0; },
    degrees(index) { return Math.round(angles[index] * 180 / Math.PI) % 360; }
  };
}
