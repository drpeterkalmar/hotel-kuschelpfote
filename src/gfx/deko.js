// n2 „Grafik verschönern“ (?deko=0 = alter Look): Eye Candy, das fast nur die Grafikkarte kostet.
//   Schmetterlinge (1 Draw-Call, Flugbahn + Flügelschlag im Vertex-Shader), Schwebe-Teilchen (Pollen / Sternenstaub, 1 Draw-Call),
//   Wolkenschatten auf dem Boden (Shader-Patch), Sternschnuppe (Mond). Pro Bild nur ein Zeit-Uniform – keine Schleifen über Objekte.
//   Auto-Drosselung: setLow(true) blendet die Teilchen aus (Bildrate am Handy zu niedrig oder „weniger Bewegung“ eingestellt).
import * as THREE from 'three';
import { seeded } from './env_common.js';

export const DEKO_T = { value: 0 };          // gemeinsame Zeit für alle Deko-Shader
export const DEKO_WIND = { value: 1 };       // Wind-Stärke (0 = still, bei Drosselung/weniger Bewegung)

function butterflyTex() {
  const S = 128, cv = document.createElement('canvas'); cv.width = S; cv.height = S; const k = cv.getContext('2d');
  // ein Flügelpaar (weiß, eingefärbt per Instanz), Körper dunkel in der Mitte
  k.fillStyle = '#fff';
  for (const sx of [-1, 1]) {
    k.beginPath(); k.ellipse(64 + sx * 30, 46, 30, 34, sx * 0.5, 0, 7); k.fill();
    k.beginPath(); k.ellipse(64 + sx * 24, 90, 20, 24, -sx * 0.4, 0, 7); k.fill();
  }
  k.fillStyle = 'rgba(255,255,255,0.0)';
  k.globalCompositeOperation = 'source-atop'; k.fillStyle = 'rgba(255,240,250,0.9)';
  for (const sx of [-1, 1]) { k.beginPath(); k.arc(64 + sx * 34, 40, 9, 0, 7); k.fill(); }
  k.globalCompositeOperation = 'source-over'; k.fillStyle = '#5a3d4a'; k.fillRect(61, 30, 6, 70);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// Schmetterlinge auf Ellipsenbahnen um Mittelpunkte (Blumen rund ums Hotel)
export function makeButterflies(centers, { size = 0.95, seed = 3 } = {}) {
  const r = seeded(seed), n = centers.length;
  const base = new THREE.PlaneGeometry(1, 1); base.rotateX(-Math.PI / 2);
  const g = new THREE.InstancedBufferGeometry(); g.index = base.index; g.setAttribute('position', base.getAttribute('position')); g.setAttribute('uv', base.getAttribute('uv'));
  const c = new Float32Array(n * 3), p = new Float32Array(n * 4), col = new Float32Array(n * 3);
  const cols = ['#ffb3c7', '#ffd86b', '#b9a7ff', '#8fd6ff', '#ffffff', '#ff9f7a'].map((h) => new THREE.Color(h));
  centers.forEach((q, i) => {
    c.set([q[0], q[1] || 0, q[2]], i * 3);
    p.set([1.2 + r() * 2.2, 0.35 + r() * 0.35, r() * 6.28, r() < 0.5 ? -1 : 1], i * 4);   // Radius, Tempo, Phase, Drehsinn
    const cc = cols[i % cols.length]; col.set([cc.r, cc.g, cc.b], i * 3);
  });
  g.setAttribute('aC', new THREE.InstancedBufferAttribute(c, 3)); g.setAttribute('aP', new THREE.InstancedBufferAttribute(p, 4)); g.setAttribute('aCol', new THREE.InstancedBufferAttribute(col, 3));
  g.instanceCount = n;
  const m = new THREE.ShaderMaterial({
    uniforms: { t: DEKO_T, map: { value: butterflyTex() }, size: { value: size } },
    vertexShader: `attribute vec3 aC; attribute vec4 aP; attribute vec3 aCol; uniform float t; uniform float size; varying vec2 vUv; varying vec3 vCol;
      void main(){
        float a = t * aP.y * aP.w + aP.z;
        vec3 c = aC + vec3(cos(a) * aP.x, 1.1 + 0.45 * sin(t * aP.y * 2.7 + aP.z * 3.0) + 0.25 * sin(t * 1.3 + aP.z), sin(a) * aP.x * 0.7);
        vec3 d = vec3(-sin(a) * aP.w, 0.0, cos(a) * 0.7 * aP.w);              // Flugrichtung
        float yaw = atan(d.x, d.z);
        vec3 q = position * size;
        float flap = sin(t * 15.0 + aP.z * 7.0) * 0.95;
        float s = sign(q.x); q = vec3(cos(flap) * q.x, abs(q.x) * sin(flap) * 1.0, q.z);
        float cy = cos(yaw), sy = sin(yaw);
        q = vec3(q.x * cy + q.z * sy, q.y, -q.x * sy + q.z * cy);
        vUv = uv; vCol = aCol;
        gl_Position = projectionMatrix * viewMatrix * vec4(c + q, 1.0); }`,
    fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying vec3 vCol;
      void main(){ vec4 tx = texture2D(map, vUv); if (tx.a < 0.5) discard; vec3 col = pow(tx.rgb, vec3(2.2)) * vCol * 1.15; gl_FragColor = vec4(col, 1.0); }`,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 3;
  return mesh;
}

// Schwebe-Teilchen über einem Bereich (x0,z0,x1,z1), leuchtend, langsam steigend, funkelnd
export function makeMotes(box, { n = 120, color = '#ffe9a8', size = 5, hMax = 5, seed = 9, rise = 0.18 } = {}) {
  const r = seeded(seed), pos = new Float32Array(n * 3), ph = new Float32Array(n);
  for (let i = 0; i < n; i++) { pos.set([box[0] + r() * (box[2] - box[0]), r() * hMax, box[1] + r() * (box[3] - box[1])], i * 3); ph[i] = r() * 6.28; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aPh', new THREE.BufferAttribute(ph, 1));
  const m = new THREE.ShaderMaterial({
    uniforms: { t: DEKO_T, col: { value: new THREE.Color(color) }, px: { value: size }, hMax: { value: hMax }, rise: { value: rise } },
    vertexShader: `attribute float aPh; uniform float t; uniform float px; uniform float hMax; uniform float rise; varying float vA;
      void main(){ vec3 p = position; p.y = mod(p.y + t * rise * (0.6 + 0.4 * sin(aPh)), hMax);
        p.x += sin(t * 0.5 + aPh * 3.0) * 0.6; p.z += cos(t * 0.4 + aPh * 2.0) * 0.6;
        vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
        vA = (0.55 + 0.45 * sin(t * 2.2 + aPh * 5.0)) * smoothstep(0.0, 0.6, p.y) * smoothstep(hMax, hMax - 1.2, p.y);
        gl_PointSize = min(px * 3.0, px * (0.7 + 0.5 * sin(aPh * 7.0)) * 46.0 / max(8.0, -mv.z)); }`,
    fragmentShader: `uniform vec3 col; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(col * 1.4, vA * smoothstep(0.5, 0.05, d)); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 11;
  return pts;
}

// Wolkenschatten: wandernde weiche Flecken auf einem Lambert-Boden (nur Fragment-Rechnung, keine Textur)
export function addCloudShadows(mat, { strength = 0.22, scale = 0.035, speed = 0.55 } = {}) {
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    prev && prev.call(mat, sh, r);
    sh.uniforms.uT = DEKO_T;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vWxz;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWxz = (modelMatrix * vec4(transformed, 1.0)).xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform float uT; varying vec2 vWxz;
float dh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float dn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(dh(i), dh(i + vec2(1, 0)), f.x), mix(dh(i + vec2(0, 1)), dh(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <opaque_fragment>', `{ vec2 q = vWxz * ${scale.toFixed(4)} + vec2(uT * ${(speed * 0.045).toFixed(4)}, uT * ${(speed * 0.018).toFixed(4)});
  float cl = dn(q) * 0.65 + dn(q * 2.1 + 3.7) * 0.35; cl = smoothstep(0.52, 0.72, cl);
  outgoingLight *= 1.0 - ${strength.toFixed(3)} * cl; }
#include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'wolkenschatten';
  mat.needsUpdate = true;
}

// Sternschnuppe: ein Leuchtstreifen, der alle paar Sekunden über den Himmel zieht (Mond)
export function makeShootingStar() {
  const g = new THREE.PlaneGeometry(1, 1);
  const m = new THREE.ShaderMaterial({
    uniforms: { k: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float k; varying vec2 vUv; void main(){ float a = pow(vUv.x, 3.0) * (1.0 - abs(vUv.y - 0.5) * 2.0) * sin(k * 3.14159); gl_FragColor = vec4(vec3(1.0, 0.96, 0.85) * 2.0, a); }',
    transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = -8; mesh.visible = false;
  const r = seeded(17); let t = 2; const from = new THREE.Vector3(), dir = new THREE.Vector3(), head = new THREE.Vector3();
  const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4();
  mesh.userData.update = (dt, cam) => {
    t -= dt;
    if (t < 0 && !mesh.visible) {
      mesh.visible = true; mesh.userData.k = 0;
      const a = r() * Math.PI * 2; from.set(Math.cos(a) * 170, 80 + r() * 60, Math.sin(a) * 170 - 40);
      dir.set(-Math.sin(a) * (r() < 0.5 ? 1 : -1), -0.3, Math.cos(a)).normalize();
    }
    if (!mesh.visible) return;
    mesh.userData.k += dt / 0.9; const k = mesh.userData.k;
    if (k >= 1) { mesh.visible = false; t = 3 + r() * 5; return; }
    m.uniforms.k.value = k;
    head.copy(from).addScaledVector(dir, k * 90);
    Z.subVectors(cam.position, head).normalize(); X.copy(dir).addScaledVector(Z, -dir.dot(Z)).normalize(); Y.crossVectors(Z, X);
    mesh.quaternion.setFromRotationMatrix(M.makeBasis(X, Y, Z));
    mesh.position.copy(head).addScaledVector(X, -13); mesh.scale.set(26, 0.8, 1);
  };
  return mesh;
}
