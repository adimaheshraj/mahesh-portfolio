/* ===================================================================
   Mahesh Raj Adimulam — Three.js background
   A calm, low-contrast "network" of drifting nodes joined by thin lines,
   in the site's blue accent. Gentle mouse parallax and scroll drift.
   =================================================================== */
import * as THREE from 'three';

const canvas = document.getElementById('bg-canvas');
const vw = () => canvas.clientWidth || window.innerWidth;
const vh = () => canvas.clientHeight || window.innerHeight;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = window.matchMedia('(max-width: 768px)').matches;

let renderer;
try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
} catch (e) {
    canvas.remove();
    throw e;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(vw(), vh(), false);
renderer.setClearColor(0x000000, 0);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, vw() / vh(), 0.1, 100);
camera.position.z = 22;

/* ---------- Nodes ---------- */
const COUNT = isMobile ? 70 : 140;
const BOUNDS = { x: 26, y: 16, z: 8 };
const MAX_DIST = isMobile ? 5.2 : 4.6;

const positions = new Float32Array(COUNT * 3);
const velocities = [];
for (let i = 0; i < COUNT; i++) {
    positions[i * 3] = (Math.random() - 0.5) * BOUNDS.x * 2;
    positions[i * 3 + 1] = (Math.random() - 0.5) * BOUNDS.y * 2;
    positions[i * 3 + 2] = (Math.random() - 0.5) * BOUNDS.z * 2;
    velocities.push(new THREE.Vector3((Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.3));
}

const dotTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(0.35, 'rgba(255,255,255,0.6)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
})();

const pointGeo = new THREE.BufferGeometry();
pointGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const points = new THREE.Points(pointGeo, new THREE.PointsMaterial({
    color: 0x60a5fa, size: 0.32, map: dotTex, transparent: true, opacity: 0.75, depthWrite: false,
}));

/* ---------- Connecting lines ---------- */
const maxSegments = COUNT * 8;
const linePos = new Float32Array(maxSegments * 6);
const lineCol = new Float32Array(maxSegments * 6);
const lineGeo = new THREE.BufferGeometry();
lineGeo.setAttribute('position', new THREE.BufferAttribute(linePos, 3).setUsage(THREE.DynamicDrawUsage));
lineGeo.setAttribute('color', new THREE.BufferAttribute(lineCol, 3).setUsage(THREE.DynamicDrawUsage));
const lines = new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({
    vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending,
}));

const group = new THREE.Group();
group.add(points, lines);
scene.add(group);

const base = new THREE.Color(0x3b82f6);
function updateLines() {
    let n = 0;
    const md2 = MAX_DIST * MAX_DIST;
    for (let i = 0; i < COUNT && n < maxSegments; i++) {
        const ax = positions[i * 3], ay = positions[i * 3 + 1], az = positions[i * 3 + 2];
        for (let j = i + 1; j < COUNT && n < maxSegments; j++) {
            const dx = ax - positions[j * 3], dy = ay - positions[j * 3 + 1], dz = az - positions[j * 3 + 2];
            const d2 = dx * dx + dy * dy + dz * dz;
            if (d2 > md2) continue;
            const a = (1 - Math.sqrt(d2) / MAX_DIST) * 0.45;
            const o = n * 6;
            linePos[o] = ax; linePos[o + 1] = ay; linePos[o + 2] = az;
            linePos[o + 3] = positions[j * 3]; linePos[o + 4] = positions[j * 3 + 1]; linePos[o + 5] = positions[j * 3 + 2];
            for (let k = 0; k < 2; k++) {
                lineCol[o + k * 3] = base.r * a; lineCol[o + k * 3 + 1] = base.g * a; lineCol[o + k * 3 + 2] = base.b * a;
            }
            n++;
        }
    }
    lineGeo.setDrawRange(0, n * 2);
    lineGeo.attributes.position.needsUpdate = true;
    lineGeo.attributes.color.needsUpdate = true;
}

/* ---------- Interaction ---------- */
const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
window.addEventListener('pointermove', (e) => {
    mouse.tx = (e.clientX / vw()) * 2 - 1;
    mouse.ty = -(e.clientY / vh()) * 2 + 1;
}, { passive: true });

window.addEventListener('resize', () => {
    camera.aspect = vw() / vh();
    camera.updateProjectionMatrix();
    renderer.setSize(vw(), vh(), false);
});

/* ---------- Loop ---------- */
const clock = new THREE.Clock();
let running = true;
document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running) { clock.getDelta(); requestAnimationFrame(tick); }
});

function tick() {
    if (!running) return;
    const dt = Math.min(clock.getDelta(), 0.05) * (reduceMotion ? 0.2 : 1);

    for (let i = 0; i < COUNT; i++) {
        const v = velocities[i];
        positions[i * 3] += v.x * dt;
        positions[i * 3 + 1] += v.y * dt;
        positions[i * 3 + 2] += v.z * dt;
        if (Math.abs(positions[i * 3]) > BOUNDS.x) v.x *= -1;
        if (Math.abs(positions[i * 3 + 1]) > BOUNDS.y) v.y *= -1;
        if (Math.abs(positions[i * 3 + 2]) > BOUNDS.z) v.z *= -1;
    }
    pointGeo.attributes.position.needsUpdate = true;
    updateLines();

    mouse.x += (mouse.tx - mouse.x) * 0.04;
    mouse.y += (mouse.ty - mouse.y) * 0.04;
    const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = window.scrollY / docH;
    group.rotation.y = mouse.x * 0.12 + progress * 0.5;
    group.rotation.x = -mouse.y * 0.08;
    group.position.y = progress * 6;

    renderer.render(scene, camera);
    requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
