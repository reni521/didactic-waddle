import { lightAt } from './lighting.js';
import * as THREE from '../assets/vendor/three.module.min.js';
import { flavors, createLabel } from './flavors.js';

const TAU = Math.PI * 2;
const step = TAU / flavors.length;

function studioMap() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024; canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 0, 512);
  gradient.addColorStop(0, '#d6dbe0');
  gradient.addColorStop(.4, '#61666a');
  gradient.addColorStop(.65, '#24272a');
  gradient.addColorStop(1, '#73787c');
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, 1024, 512);
  for (const [x, w] of [[45, 80], [280, 20], [420, 115], [765, 60], [911, 12]]) {
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x, 58, w, 355);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.mapping = THREE.EquirectangularReflectionMapping;
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

function createCan(flavor, metal, darkMetal) {
  const can = new THREE.Group();
  const texture = new THREE.CanvasTexture(createLabel(flavor));
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const paint = new THREE.MeshStandardMaterial({ map: texture, metalness: .43, roughness: .26, envMapIntensity: .84 });
  const profile = [
    [.405, -1.29], [.443, -1.275], [.465, -1.227], [.497, -1.17],
    [.51, -1.09], [.51, 1.055], [.505, 1.105], [.49, 1.15],
    [.452, 1.205], [.431, 1.245], [.43, 1.275]
  ];
  const bodyGeo = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 96);
  const uv = bodyGeo.attributes.uv;
  const positions = bodyGeo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setY(i, (positions.getY(i) + 1.29) / 2.565);
  const body = new THREE.Mesh(bodyGeo, paint);
  body.rotation.y = Math.PI;
  can.add(body);

  function part(geometry, material, y, x = 0, z = 0) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z); can.add(mesh); return mesh;
  }
  function ring(radius, tube, y, material = metal) {
    const mesh = part(new THREE.TorusGeometry(radius, tube, 10, 80), material, y);
    mesh.rotation.x = Math.PI / 2; return mesh;
  }
  ring(.432, .022, 1.278);
  ring(.408, .018, -1.282);
  ring(.365, .009, 1.264, darkMetal);
  ring(.384, .008, 1.266);
  part(new THREE.CylinderGeometry(.427, .427, .021, 80), metal, 1.252);
  part(new THREE.CylinderGeometry(.409, .409, .016, 80), darkMetal, -1.283);
  const opening = part(new THREE.CylinderGeometry(.115, .115, .005, 40), darkMetal, 1.265, 0, .185);
  opening.scale.z = 1.28;
  const tab = ring(.087, .026, 1.287);
  tab.scale.y = 1.44; tab.position.z = -.082;
  part(new THREE.CylinderGeometry(.037, .04, .025, 24), metal, 1.282, 0, .024);
  return can;
}

function shadowMap() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  g.addColorStop(0, 'rgba(0,0,0,.95)'); g.addColorStop(.45, 'rgba(0,0,0,.65)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

export function createScene(host, { canvas, gl },rotation) {
  const renderer = new THREE.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.domElement.setAttribute('aria-hidden', 'true');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(33, 1, .1, 60);
  scene.environment = studioMap();
  const metal = new THREE.MeshStandardMaterial({ color: 0xe7ebeb, metalness: .91, roughness: .23 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x55595a, metalness: .8, roughness: .32 });
  const cans = flavors.map(f => createCan(f, metal, darkMetal));
  const shadow = shadowMap();
  const shadows = cans.map(() => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 1.55), new THREE.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false }));
    mesh.rotation.x = -Math.PI / 2; scene.add(mesh); return mesh;
  });
  cans.forEach(can => scene.add(can));
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9ca6ad, 1.35));
  const key = new THREE.DirectionalLight(0xfffaf3, 2.4);
  key.position.set(-4, 5, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 3.1);
  rim.position.set(4, 2, -3); scene.add(rim);
  const accent = new THREE.PointLight(0xa4ed32, 12, 12, 2);
  accent.position.set(1.7, .45, 1.3); scene.add(accent);
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let phase = 0, aspect = 1, radius = 3.2;

  function draw(value = phase) {
    phase = value;
    accent.color.set(lightAt(value));
    rim.color.set(0xffffff).lerp(accent.color, .48);
    cans.forEach((can, i) => {
      const a = (i - value) * step;
      const depth = Math.cos(a);
      const front = (depth + 1) / 2;
      const focus = Math.pow(Math.max(0,depth),5);
      const scale = .57 + .13 * front + .37 * focus;
      can.position.set(Math.sin(a) * radius, -1.3 + 1.3 * scale, depth * 2.75);
      const tilt=-focus*Math.PI*8/180-.075*Math.sin(a);
      can.rotation.set(0,rotation.get(i)-Math.sin(a)*.32,tilt,'ZYX');
      can.scale.setScalar(scale);
      const paint=can.children[0].material;
      paint.color.setScalar(.22 + .26 * front + .52 * focus);
      paint.envMapIntensity=.32+.65*focus;
      paint.emissive.copy(accent.color);
      paint.emissiveIntensity=.018*focus;
      shadows[i].position.set(can.position.x+Math.sin(can.rotation.z)*1.3*scale, -1.31, can.position.z);
      shadows[i].scale.setScalar(scale);
    });
    renderer.render(scene, camera);
  }

  let lastWidth = 0, lastHeight = 0;
  function resize(render = true) {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height || (width === lastWidth && height === lastHeight)) return;
    lastWidth = width; lastHeight = height;
    aspect = width / height;
    radius = Math.max(1.68, Math.min(4.5, aspect * 1.86));
    camera.aspect = aspect;
    camera.position.set(0, 1.55, 9.05 + Math.max(0, 1 - aspect) * 2.1);
    camera.lookAt(0, .13, 2.5);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    if (render) draw();
  }
  function pick(x, y) {
    const rect = host.getBoundingClientRect();
    pointer.set((x - rect.left) / rect.width * 2 - 1, 1 - (y - rect.top) / rect.height * 2);
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(cans, true)[0];
    return hit ? cans.indexOf(hit.object.parent) : -1;
  }
  resize(false);
  const observer = new ResizeObserver(() => resize());
  observer.observe(host);
  function dispose() {
    observer.disconnect();
    const materials = new Set();
    const textures = new Set();
    scene.traverse(object => {
      object.geometry?.dispose();
      if (object.material) materials.add(object.material);
    });
    for (const material of materials) {
      if (material.map) textures.add(material.map);
      material.dispose();
    }
    textures.forEach(texture => texture.dispose());
    scene.environment?.dispose();
    renderer.dispose();
    canvas.remove();
  }
  return { draw, pick, dispose };
}
