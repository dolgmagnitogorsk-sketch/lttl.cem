import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbz6qz3lzq61SHy7TmMYMdHf5NsSM-Kg3dCiaLy_H6ZkXrsCQCMrxGDWdNMXSU5DxzI0RQ/exec';
const STORAGE_KEY = 'mmk_keeper_session_v1';
const KEEPER_TOKEN = '7c91e4a2';
const AUDIO_SRC = './Beneath_the_Ancient_Oaks.mp3';

const GROUND_RADIUS = 23.5;
const MAX_SLOTS = 240;
const MAX_GHOSTS = 64;
const MAX_TREES = 28;
const MAX_BUSHES = 36;
const MAX_BIRDS = 12;
const MAX_CLOUDS = 18;

const SEED_ROWS = [
    ['Абрамова Юлия', 7, 7, 69473, 0, 0, 8, 1],
    ['Алевская Наталья', 2, 7, 240772, 1, 0, 5, 2],
    ['Воробьева Дарья', 3, 7, 116390, 1, 0, 6, 0],
    ['Златомрезова Ирина', 2, 7, 42350, 1, 0, 13, 3],
    ['Зотова Вера', 3, 7, 89051, 3, 3, 11, 1],
    ['Кадошникова Полина', 7, 7, 69560, 2, 2, 2, 0],
    ['Кащенко Анастасия', 4, 7, 116335, 0, 1, 9, 2],
    ['Корябина Надежда', 0, 7, 0, 0, 1, 14, 4],
    ['Микаилова Елена', 7, 7, 43131, 0, 2, 7, 2],
    ['Неклюдова Людмила', 7, 7, 62260, 1, 6, 3, 0],
    ['Носкова Анжелика', 3, 7, 56453, 0, 0, 12, 1],
    ['Сафронова Елизавета', 0, 7, 0, 0, 1, 17, 3],
    ['Травкина Анна', 3, 7, 58140, 0, 2, 10, 1],
    ['Черняева Владлена', 0, 7, 0, 0, 0, 16, 2],
    ['Черняева Мария', 9, 7, 86963, 3, 2, 1, 0],
    ['Чеснокова Ирина', 0, 7, 0, 0, 1, 15, 2],
    ['Юскина Алсу', 4, 7, 166102, 1, 4, 4, 1]
];

const SEED_MANAGERS = SEED_ROWS.map((r) => ({
    id: r[0],
    name: r[0],
    monumentsFact: r[1],
    monumentsPlan: r[2],
    avgCheckStone: r[3],
    fencesFact: r[4],
    impFact: r[5],
    rankPlace: r[6],
    uncalledCount: r[7]
}));

// === ПРОВЕРКА ДОСТУПА ХОЗЯЙКИ ===
function checkKeeperAccess() {
    const params = new URLSearchParams(window.location.search);
    const kParam = (params.get('k') || params.get('keeper') || '').trim();
    if (kParam === KEEPER_TOKEN) {
        sessionStorage.setItem(STORAGE_KEY, 'ok');
        return true;
    }
    return sessionStorage.getItem(STORAGE_KEY) === 'ok';
}

const lockOverlay = document.getElementById('lock-overlay');
if (!checkKeeperAccess()) {
    lockOverlay.style.display = 'flex';
    const inp = document.getElementById('keeper-key-input');
    const btn = document.getElementById('keeper-key-submit');
    const tryUnlock = () => {
        if (inp.value.trim() === KEEPER_TOKEN) {
            sessionStorage.setItem(STORAGE_KEY, 'ok');
            lockOverlay.style.display = 'none';
        } else {
            inp.style.borderColor = '#ef4444';
            inp.value = '';
            inp.placeholder = 'Неверный ключ...';
        }
    };
    btn.addEventListener('click', tryUnlock);
    inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') tryUnlock();
    });
}

// Надёжный арифметический генератор случайных чисел без побитовых сдвигов
function hashSeed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
        h = (h * 31 + str.charCodeAt(i)) % 2147483647;
    }
    return (h % 2147483646) + 1;
}

function createRng(seed) {
    let s = Math.abs(Math.floor(Number(seed) || 1)) % 2147483646;
    if (s <= 0) s = 1;
    return function () {
        s = (s * 48271) % 2147483647;
        return (s - 1) / 2147483646;
    };
}

// === ТЕКСТУРЫ ===
function createGroundEdgeFadeTexture() {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, half * 0.55, half, half, half);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.82, 'rgba(255, 255, 255, 0.9)');
    grad.addColorStop(0.95, 'rgba(255, 255, 255, 0.3)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(c);
}

function createNaturalGroundTexture() {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const rand = createRng(424242);

    ctx.fillStyle = '#4e6b2b';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 140; i++) {
        const x = rand() * size;
        const y = rand() * size;
        const r = 18 + rand() * 56;
        const g = ctx.createRadialGradient(x, y, 2, x, y, r);
        g.addColorStop(0, rand() > 0.45 ? 'rgba(130, 175, 70, 0.28)' : 'rgba(42, 62, 22, 0.32)');
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    }

    const palette = ['#3d5e1d', '#4f7826', '#649131', '#7aa63c', '#314a17'];
    for (let i = 0; i < 8500; i++) {
        const x = rand() * size;
        const y = rand() * size;
        const len = 3 + rand() * 7;
        const ang = (rand() - 0.5) * 1.15;
        ctx.strokeStyle = palette[Math.floor(rand() * palette.length)];
        ctx.lineWidth = 0.8 + rand() * 0.9;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.sin(ang) * len, y - Math.cos(ang) * len);
        ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(12, 12);
    return tex;
}

function createGrassTuftCardTexture(withFlowers = false) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, size, size);
    const rand = createRng(withFlowers ? 70707 : 60606);

    for (let i = 0; i < 22; i++) {
        const t = i / 21;
        const baseX = size * (0.22 + t * 0.56) + (rand() - 0.5) * 6;
        const baseY = size * 0.98;
        const tipX = baseX + (t - 0.5) * 60 + (rand() - 0.5) * 16;
        const tipY = size * (0.15 + Math.abs(t - 0.5) * 0.4 + rand() * 0.16);
        const ctrlX = (baseX + tipX) * 0.5 + (t - 0.5) * 14;
        const ctrlY = (baseY + tipY) * 0.48;

        const grad = ctx.createLinearGradient(baseX, baseY, tipX, tipY);
        grad.addColorStop(0, '#365e18');
        grad.addColorStop(0.6, '#5c912b');
        grad.addColorStop(1, '#8ec24c');

        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.3 + rand() * 1.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(baseX, baseY);
        ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
        ctx.stroke();

        if (withFlowers && i % 5 === 2) {
            ctx.fillStyle = rand() > 0.45 ? '#fffdf0' : '#ffd54f';
            ctx.beginPath();
            ctx.arc(tipX, tipY, 3.0, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function createFoliageClusterTexture(mode = 'leaf') {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, size, size);
    const rand = createRng(mode === 'pine' ? 881122 : (mode === 'bush' ? 445566 : 223344));
    const cx = size / 2;
    const cy = size / 2;

    if (mode === 'pine') {
        const colors = ['#1e3f20', '#275229', '#316333', '#3c753d'];
        for (let i = 0; i < 65; i++) {
            const ang = rand() * Math.PI * 2;
            const dist = rand() * 34;
            const bx = cx + Math.cos(ang) * dist;
            const by = cy + Math.sin(ang) * dist;
            const len = 10 + rand() * 14;
            const nAng = ang + (rand() - 0.5) * 0.7;
            ctx.strokeStyle = colors[Math.floor(rand() * colors.length)];
            ctx.lineWidth = 2.2;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.lineTo(bx + Math.cos(nAng) * len, by + Math.sin(nAng) * len);
            ctx.stroke();
        }
    } else {
        const colors = mode === 'bush'
            ? ['#2f5e1e', '#3e7828', '#529435', '#68ab44', '#264d18']
            : ['#2b541b', '#3b6e25', '#4d8731', '#609e3d', '#224215'];
        for (let i = 0; i < 42; i++) {
            const ang = rand() * Math.PI * 2;
            const dist = Math.sqrt(rand()) * 36;
            const lx = cx + Math.cos(ang) * dist;
            const ly = cy + Math.sin(ang) * dist;
            const rot = rand() * Math.PI * 2;
            const rx = 6 + rand() * 5;
            const ry = 3.5 + rand() * 3;
            ctx.save();
            ctx.translate(lx, ly);
            ctx.rotate(rot);
            ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
            ctx.beginPath();
            ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function createHairStrandTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const rand = createRng(918273);

    const baseGrad = ctx.createLinearGradient(0, 0, 0, size);
    baseGrad.addColorStop(0, '#b59978');
    baseGrad.addColorStop(0.45, '#d4bc9c');
    baseGrad.addColorStop(1, '#9f8363');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, size, size);

    const shades = ['#967a5a', '#b59876', '#cbb08e', '#dec5a4', '#ead5b7', '#a38767'];
    for (let i = 0; i < 750; i++) {
        const x = rand() * size;
        const drift = (rand() - 0.5) * 6;
        ctx.strokeStyle = shades[Math.floor(rand() * shades.length)];
        ctx.globalAlpha = 0.28 + rand() * 0.4;
        ctx.lineWidth = 0.7 + rand() * 1.1;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.quadraticCurveTo(x + drift, size * 0.5, x - drift * 0.4, size);
        ctx.stroke();
    }
    ctx.globalAlpha = 1.0;

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 1);
    return tex;
}

function createKeeperFaceTexture(isBlinking = false) {
    const w = 512;
    const h = 256;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#f2d4c4';
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const eyeY = h * 0.53;
    const eyeOffX = 27;

    [-1, 1].forEach(side => {
        const bx = cx + side * 40;
        const by = eyeY + 18;
        const g = ctx.createRadialGradient(bx, by, 2, bx, by, 11);
        g.addColorStop(0, 'rgba(225, 138, 142, 0.24)');
        g.addColorStop(1, 'rgba(225, 138, 142, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bx, by, 11, 0, Math.PI * 2);
        ctx.fill();
    });

    [-1, 1].forEach(side => {
        const ex = cx + side * eyeOffX;

        ctx.strokeStyle = '#7a6045';
        ctx.lineWidth = 2.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ex - side * 13, eyeY - 19);
        ctx.quadraticCurveTo(ex, eyeY - 23, ex + side * 13, eyeY - 17);
        ctx.stroke();

        if (isBlinking) {
            ctx.strokeStyle = '#4a382b';
            ctx.lineWidth = 3.2;
            ctx.beginPath();
            ctx.moveTo(ex - 13, eyeY + 2);
            ctx.quadraticCurveTo(ex, eyeY + 6, ex + 13, eyeY + 2);
            ctx.stroke();
        } else {
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.ellipse(ex, eyeY, 14.2, 11.5, 0, 0, Math.PI * 2);
            ctx.fill();

            const irisGrad = ctx.createRadialGradient(ex, eyeY - 1, 2.5, ex, eyeY, 9.8);
            irisGrad.addColorStop(0, '#9cb0bf');
            irisGrad.addColorStop(0.68, '#667785');
            irisGrad.addColorStop(1, '#43515c');
            ctx.fillStyle = irisGrad;
            ctx.beginPath();
            ctx.arc(ex, eyeY + 0.5, 9.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#1b2026';
            ctx.beginPath();
            ctx.arc(ex, eyeY + 0.5, 4.6, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(ex - 3.2, eyeY - 2.8, 2.7, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(ex + 2.8, eyeY + 2.5, 1.2, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = '#3b2d22';
            ctx.lineWidth = 3.0;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.ellipse(ex, eyeY + 0.5, 14.4, 11.5, 0, Math.PI * 1.12, Math.PI * 1.88);
            ctx.stroke();
        }
    });

    ctx.strokeStyle = '#b96b6b';
    ctx.lineWidth = 2.3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 9, eyeY + 26);
    ctx.quadraticCurveTo(cx + 1, eyeY + 30.5, cx + 10, eyeY + 25);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function createCloudPuffTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, size, size);
    const half = size / 2;
    const blobs = [
        { x: half, y: half * 1.02, r: half * 0.9, a: 0.65 },
        { x: half * 0.72, y: half * 1.08, r: half * 0.72, a: 0.55 },
        { x: half * 1.28, y: half * 1.06, r: half * 0.72, a: 0.55 },
        { x: half * 0.95, y: half * 0.78, r: half * 0.68, a: 0.52 },
        { x: half * 1.15, y: half * 0.82, r: half * 0.64, a: 0.50 }
    ];
    blobs.forEach(b => {
        const g = ctx.createRadialGradient(b.x, b.y, b.r * 0.08, b.x, b.y, b.r);
        g.addColorStop(0, `rgba(255, 255, 255, ${b.a})`);
        g.addColorStop(0.55, `rgba(255, 255, 255, ${b.a * 0.58})`);
        g.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
    });
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

// === СЦЕНА И КАМЕРА ===
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 400);
const OVERVIEW_POS = new THREE.Vector3(0, 16.5, 31.0);
const OVERVIEW_TARGET = new THREE.Vector3(0, 1.2, 0.0);
const THRONE_CAM_POS = new THREE.Vector3(0, 3.6, 6.2);
const THRONE_CAM_TARGET = new THREE.Vector3(0, 1.65, 0.0);

camera.position.copy(OVERVIEW_POS);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.target.copy(OVERVIEW_TARGET);
controls.maxPolarAngle = Math.PI / 2.12;
controls.minDistance = 4.2;
controls.maxDistance = 58;

const ambientLight = new THREE.AmbientLight(0xd8cce0, 0.52);
scene.add(ambientLight);

const hemiLight = new THREE.HemisphereLight(0x9bd7ff, 0x365420, 0.48);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff1d6, 1.65);
sunLight.position.set(16, 24, 14);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 110;
sunLight.shadow.bias = -0.0005;
const dCam = 26;
sunLight.shadow.camera.left = -dCam;
sunLight.shadow.camera.right = dCam;
sunLight.shadow.camera.top = dCam;
sunLight.shadow.camera.bottom = -dCam;
scene.add(sunLight);

const throneGlowLight = new THREE.PointLight(0xffb74d, 1.35, 9.5);
throneGlowLight.position.set(0, 2.8, 1.4);
scene.add(throneGlowLight);

const skyGradientUniforms = {
    topColor: { value: new THREE.Color(0x4a6b94) },
    horizonColor: { value: new THREE.Color(0x7ca3cc) },
    bottomColor: { value: new THREE.Color(0x161b26) }
};
const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(300, 32, 24),
    new THREE.ShaderMaterial({
        uniforms: skyGradientUniforms,
        vertexShader: `
            varying vec3 vWorldPos;
            void main() {
                vec4 wp = modelMatrix * vec4(position, 1.0);
                vWorldPos = wp.xyz;
                gl_Position = projectionMatrix * viewMatrix * wp;
            }
        `,
        fragmentShader: `
            uniform vec3 topColor;
            uniform vec3 horizonColor;
            uniform vec3 bottomColor;
            varying vec3 vWorldPos;
            void main() {
                float h = normalize(vWorldPos).y;
                vec3 col = h >= 0.0
                    ? mix(horizonColor, topColor, pow(clamp(h, 0.0, 1.0), 0.65))
                    : mix(horizonColor, bottomColor, smoothstep(0.0, -0.5, h));
                gl_FragColor = vec4(col, 1.0);
            }
        `,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false
    })
);
scene.add(skyDome);
scene.fog = new THREE.Fog(0x7ca3cc, 38, 105);

const groundMat = new THREE.MeshStandardMaterial({
    map: createNaturalGroundTexture(),
    color: new THREE.Color(0xbad98c),
    alphaMap: createGroundEdgeFadeTexture(),
    transparent: true,
    roughness: 0.94,
    metalness: 0.02
});
const ground = new THREE.Mesh(new THREE.CircleGeometry(GROUND_RADIUS, 84), groundMat);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.04;
ground.receiveShadow = true;
scene.add(ground);

// === ЦЕНТРАЛЬНЫЙ ПОДИУМ, КОРОЛЕВСКИЙ ТРОН И ХОЗЯЙКА КЛАДБИЩА ===
function buildRoyalThroneAndKeeper() {
    const shrine = new THREE.Group();
    shrine.position.set(0, 0, 0);

    const darkStoneMat = new THREE.MeshStandardMaterial({ color: 0x262930, roughness: 0.55, metalness: 0.25 });
    const trimStoneMat = new THREE.MeshStandardMaterial({ color: 0x3b404a, roughness: 0.48, metalness: 0.3 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.32, metalness: 0.78 });
    const velvetMat = new THREE.MeshStandardMaterial({ color: 0x6b1426, roughness: 0.75, metalness: 0.05 });

    const step1 = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.9, 0.16, 32), darkStoneMat);
    step1.position.y = 0.06;
    step1.receiveShadow = true;
    step1.castShadow = true;

    const step2 = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.3, 0.16, 32), trimStoneMat);
    step2.position.y = 0.22;
    step2.receiveShadow = true;
    step2.castShadow = true;

    const carpet = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.03, 3.6), velvetMat);
    carpet.position.set(0, 0.01, 2.6);
    carpet.receiveShadow = true;

    const carpetTrimL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.035, 3.6), goldMat);
    carpetTrimL.position.set(-0.56, 0.012, 2.6);
    const carpetTrimR = carpetTrimL.clone();
    carpetTrimR.position.x = 0.56;

    shrine.add(step1, step2, carpet, carpetTrimL, carpetTrimR);

    const throne = new THREE.Group();
    throne.position.set(0, 0.30, -0.2);

    const throneBase = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.52, 1.15), darkStoneMat);
    throneBase.position.set(0, 0.26, 0);
    throneBase.castShadow = true;
    throneBase.receiveShadow = true;

    const cushion = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.14, 0.92), velvetMat);
    cushion.position.set(0, 0.56, 0.04);
    cushion.castShadow = true;

    const backSlab = new THREE.Mesh(new THREE.BoxGeometry(1.28, 2.15, 0.22), darkStoneMat);
    backSlab.position.set(0, 1.32, -0.45);
    backSlab.castShadow = true;

    const backVelvet = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.65, 0.06), velvetMat);
    backVelvet.position.set(0, 1.32, -0.33);

    const gable = new THREE.Mesh(new THREE.ConeGeometry(0.76, 0.72, 4), trimStoneMat);
    gable.position.set(0, 2.72, -0.45);
    gable.rotation.y = Math.PI / 4;
    gable.castShadow = true;

    const spire = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), goldMat);
    spire.position.set(0, 3.12, -0.45);

    [-0.64, 0.64].forEach(sx => {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.78, 1.05), trimStoneMat);
        arm.position.set(sx, 0.42, 0.04);
        arm.castShadow = true;

        const armCap = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 1.1), goldMat);
        armCap.position.set(sx, 0.83, 0.04);

        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.45, 10), trimStoneMat);
        pillar.position.set(sx, 1.24, -0.44);
        pillar.castShadow = true;

        const finial = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), goldMat);
        finial.position.set(sx, 2.54, -0.44);

        throne.add(arm, armCap, pillar, finial);
    });

    throne.add(throneBase, cushion, backSlab, backVelvet, gable, spire);
    shrine.add(throne);

    // === МАЛЕНЬКАЯ ДЕВОЧКА С ЧЁЛКОЙ — ХОЗЯЙКА КЛАДБИЩА ===
    const girl = new THREE.Group();
    girl.position.set(0, 0.985, 0.16);
    girl.scale.set(1.12, 1.12, 1.12);

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf2d4c4, roughness: 0.62 });
    const suitGreyMat = new THREE.MeshStandardMaterial({ color: 0x5d6673, roughness: 0.68, metalness: 0.05 });
    const suitDarkGreyMat = new THREE.MeshStandardMaterial({ color: 0x424954, roughness: 0.72 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
    const sneakerSoleMat = new THREE.MeshStandardMaterial({ color: 0xdbe3ec, roughness: 0.62 });
    const laceMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.7 });
    const hairTex = createHairStrandTexture();
    const hairMat = new THREE.MeshStandardMaterial({
        map: hairTex,
        color: 0xebd8be,
        roughness: 0.52,
        metalness: 0.05,
        side: THREE.DoubleSide
    });
    const faceOpenTex = createKeeperFaceTexture(false);
    const faceBlinkTex = createKeeperFaceTexture(true);
    const faceMat = new THREE.MeshStandardMaterial({
        map: faceOpenTex,
        roughness: 0.62
    });

    const hipCurve = [
        new THREE.Vector2(0.001, 0.0),
        new THREE.Vector2(0.15, 0.015),
        new THREE.Vector2(0.17, 0.07),
        new THREE.Vector2(0.155, 0.13),
        new THREE.Vector2(0.001, 0.14)
    ];
    const pelvis = new THREE.Mesh(new THREE.LatheGeometry(hipCurve, 20), suitGreyMat);
    pelvis.scale.set(1.06, 1.0, 0.92);
    pelvis.position.set(0, 0.0, 0.04);
    girl.add(pelvis);

    [-0.092, 0.092].forEach(tx => {
        const thighProfile = [
            new THREE.Vector2(0.001, 0.0),
            new THREE.Vector2(0.070, 0.03),
            new THREE.Vector2(0.065, 0.16),
            new THREE.Vector2(0.058, 0.27),
            new THREE.Vector2(0.001, 0.29)
        ];
        const thigh = new THREE.Mesh(new THREE.LatheGeometry(thighProfile, 16), suitGreyMat);
        thigh.rotation.x = Math.PI / 2;
        thigh.position.set(tx, 0.068, 0.03);
        girl.add(thigh);
    });

    const chestGroup = new THREE.Group();
    chestGroup.position.set(0, 0.12, -0.02);

    const torsoPts = [
        new THREE.Vector2(0.001, 0.0),
        new THREE.Vector2(0.155, 0.02),
        new THREE.Vector2(0.140, 0.14),
        new THREE.Vector2(0.150, 0.26),
        new THREE.Vector2(0.132, 0.34),
        new THREE.Vector2(0.056, 0.37),
        new THREE.Vector2(0.001, 0.38)
    ];
    const jacket = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 24), suitGreyMat);
    jacket.scale.set(1.12, 1.0, 0.82);
    chestGroup.add(jacket);

    const shirtFront = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.015, 0.18, 12),
        whiteMat
    );
    shirtFront.scale.set(1.1, 1.0, 0.35);
    shirtFront.position.set(0, 0.27, 0.115);

    const lapelL = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.19, 0.018), suitDarkGreyMat);
    lapelL.position.set(-0.044, 0.26, 0.122);
    lapelL.rotation.z = -0.22;
    lapelL.rotation.y = -0.18;
    const lapelR = lapelL.clone();
    lapelR.position.x = 0.044;
    lapelR.rotation.z = 0.22;
    lapelR.rotation.y = 0.18;

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.016, 10, 18), whiteMat);
    collar.rotation.x = Math.PI / 2 + 0.2;
    collar.position.set(0, 0.365, 0.005);

    [0.14, 0.09].forEach(by => {
        const btnMesh = new THREE.Mesh(new THREE.SphereGeometry(0.010, 8, 8), goldMat);
        btnMesh.position.set(0, by, 0.126);
        chestGroup.add(btnMesh);
    });

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.052, 0.11, 14), skinMat);
    neck.position.set(0, 0.40, 0.0);
    chestGroup.add(shirtFront, lapelL, lapelR, collar, neck);

    [-1, 1].forEach(side => {
        const armCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(side * 0.16, 0.32, -0.01),
            new THREE.Vector3(side * 0.21, 0.21, 0.04),
            new THREE.Vector3(side * 0.19, 0.11, 0.14)
        ]);
        const sleeveGeo = new THREE.TubeGeometry(armCurve, 14, 0.042, 12, false);
        const sleeve = new THREE.Mesh(sleeveGeo, suitGreyMat);

        const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.050, 12, 12), suitGreyMat);
        shoulderCap.position.set(side * 0.158, 0.32, -0.01);

        const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.040, 0.020, 12), whiteMat);
        cuff.position.set(side * 0.19, 0.11, 0.14);
        cuff.rotation.x = 0.72;

        const palm = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 12), skinMat);
        palm.scale.set(0.85, 0.75, 1.25);
        palm.position.set(side * 0.186, 0.088, 0.172);

        chestGroup.add(sleeve, shoulderCap, cuff, palm);
    });
    girl.add(chestGroup);

    const leftLegPivot = new THREE.Group();
    leftLegPivot.position.set(-0.092, 0.068, 0.29);
    const rightLegPivot = new THREE.Group();
    rightLegPivot.position.set(0.092, 0.068, 0.29);

    [leftLegPivot, rightLegPivot].forEach(lp => {
        const knee = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 12), suitGreyMat);
        knee.position.set(0, 0, 0);

        const calfProfile = [
            new THREE.Vector2(0.001, -0.31),
            new THREE.Vector2(0.048, -0.30),
            new THREE.Vector2(0.054, -0.15),
            new THREE.Vector2(0.058, 0.0),
            new THREE.Vector2(0.001, 0.01)
        ];
        const trouserLeg = new THREE.Mesh(new THREE.LatheGeometry(calfProfile, 16), suitGreyMat);
        trouserLeg.position.set(0, 0, 0.01);
        trouserLeg.rotation.x = -0.05;

        const sneakerGroup = new THREE.Group();
        sneakerGroup.position.set(0, -0.325, 0.065);

        const upper = new THREE.Mesh(new THREE.BoxGeometry(0.094, 0.060, 0.135), whiteMat);

        const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.047, 14, 10), whiteMat);
        toeCap.scale.set(1.0, 0.62, 1.22);
        toeCap.position.set(0, -0.006, 0.065);

        const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.042, 0.024), whiteMat);
        tongue.position.set(0, 0.030, 0.020);
        tongue.rotation.x = -0.35;

        const sole = new THREE.Mesh(new THREE.BoxGeometry(0.102, 0.022, 0.19), sneakerSoleMat);
        sole.position.set(0, -0.033, 0.024);

        sneakerGroup.add(upper, toeCap, tongue, sole);

        [0.026, 0.046, 0.066].forEach(lz => {
            const lace = new THREE.Mesh(new THREE.BoxGeometry(0.050, 0.008, 0.01), laceMat);
            lace.position.set(0, 0.030, lz);
            sneakerGroup.add(lace);
        });

        lp.add(knee, trouserLeg, sneakerGroup);
    });
    girl.add(leftLegPivot, rightLegPivot);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.66, -0.01);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.195, 32, 24), faceMat);
    head.rotation.y = -Math.PI / 2;
    head.scale.set(0.88, 1.05, 0.94);
    headGroup.add(head);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.010, 10, 10), skinMat);
    nose.scale.set(0.85, 0.72, 1.05);
    nose.position.set(0, -0.036, 0.181);
    headGroup.add(nose);

    const bobPts = [
        new THREE.Vector2(0.001, 0.225),
        new THREE.Vector2(0.125, 0.206),
        new THREE.Vector2(0.192, 0.132),
        new THREE.Vector2(0.204, 0.020),
        new THREE.Vector2(0.198, -0.105),
        new THREE.Vector2(0.178, -0.205),
        new THREE.Vector2(0.148, -0.238)
    ];
    const bobHairGeo = new THREE.LatheGeometry(bobPts, 32, Math.PI * 0.45, Math.PI * 1.10);
    const bobHair = new THREE.Mesh(bobHairGeo, hairMat);
    bobHair.scale.set(0.90, 1.0, 0.96);
    bobHair.position.set(0, 0.005, -0.016);
    headGroup.add(bobHair);

    const hairCrownCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.201, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.44),
        hairMat
    );
    hairCrownCap.scale.set(0.89, 1.02, 0.95);
    hairCrownCap.position.set(0, 0.012, -0.008);
    hairCrownCap.rotation.z = -0.05;
    headGroup.add(hairCrownCap);

    const bangsPts = [
        new THREE.Vector2(0.186, 0.165),
        new THREE.Vector2(0.195, 0.120),
        new THREE.Vector2(0.192, 0.082),
        new THREE.Vector2(0.182, 0.068)
    ];
    const bangsGeo = new THREE.LatheGeometry(bangsPts, 24, -Math.PI * 0.24, Math.PI * 0.50);
    const bangs = new THREE.Mesh(bangsGeo, hairMat);
    bangs.scale.set(0.89, 1.0, 0.95);
    bangs.position.set(0.008, 0.015, 0.004);
    bangs.rotation.z = -0.08;
    headGroup.add(bangs);

    const crownGroup = new THREE.Group();
    crownGroup.position.set(0, 0.228, 0.005);
    const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.080, 0.070, 0.040, 14), goldMat);
    crownGroup.add(crownBase);
    for (let c = 0; c < 5; c++) {
        const ca = (c / 5) * Math.PI * 2;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.019, 0.050, 6), goldMat);
        spike.position.set(Math.cos(ca) * 0.070, 0.040, Math.sin(ca) * 0.070);
        crownGroup.add(spike);
    }

    headGroup.add(crownGroup);
    girl.add(headGroup);
    shrine.add(girl);

    [[-2.2, -1.8], [2.2, -1.8], [-2.2, 2.2], [2.2, 2.2]].forEach(([lx, lz]) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 1.9, 8), darkStoneMat);
        post.position.set(lx, 0.95, lz);
        post.castShadow = true;
        const orb = new THREE.Mesh(
            new THREE.SphereGeometry(0.14, 12, 12),
            new THREE.MeshBasicMaterial({ color: 0xffd54f })
        );
        orb.position.set(lx, 2.0, lz);
        shrine.add(post, orb);
    });

    scene.add(shrine);
    return { headGroup, chestGroup, leftLegPivot, rightLegPivot, faceMat, faceOpenTex, faceBlinkTex };
}

const keeperRig = buildRoyalThroneAndKeeper();

// === ОПТИМИЗИРОВАННЫЕ СЛОТЫ (INSTANCED MESH) ===
const slotsGroup = new THREE.Group();
scene.add(slotsGroup);

const tileGeo = new THREE.BoxGeometry(1.42, 0.05, 2.25);
tileGeo.translate(0, -0.01, 0);

const pedGeo = new THREE.BoxGeometry(1.0, 0.2, 0.38);
pedGeo.translate(0, 0.1, -0.35);

const steleGeo = new THREE.BoxGeometry(0.82, 1.48, 0.18);
steleGeo.translate(0, 0.74, 0);

const bL = new THREE.BoxGeometry(0.09, 0.14, 1.05).translate(-0.42, 0.07, 0.34);
const bR = new THREE.BoxGeometry(0.09, 0.14, 1.05).translate(0.42, 0.07, 0.34);
const bF = new THREE.BoxGeometry(0.75, 0.14, 0.09).translate(0, 0.07, 0.82);
const curbMergedGeo = mergeGeometries([bL, bR, bF]);
const soilGeo = new THREE.BoxGeometry(0.74, 0.07, 0.96).translate(0, 0.035, 0.34);

const w = 1.44, d = 2.26, h = 0.56;
const fenceParts = [
    new THREE.BoxGeometry(w, 0.045, 0.045).translate(0, h, -d / 2),
    new THREE.BoxGeometry(w, 0.045, 0.045).translate(0, h, d / 2),
    new THREE.BoxGeometry(0.045, 0.045, d).translate(-w / 2, h, 0),
    new THREE.BoxGeometry(0.045, 0.045, d).translate(w / 2, h, 0)
];
[[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]].forEach(([px, pz]) => {
    fenceParts.push(new THREE.BoxGeometry(0.05, h, 0.05).translate(px, h / 2, pz));
});
const fenceMergedGeo = mergeGeometries(fenceParts);

const pedMat = new THREE.MeshStandardMaterial({ color: 0x455a64, roughness: 0.62, metalness: 0.18 });
const steleMat = new THREE.MeshStandardMaterial({ color: 0x90a4ae, roughness: 0.55, metalness: 0.2 });
const curbMat = new THREE.MeshStandardMaterial({ color: 0x78909c, roughness: 0.65 });
const soilMat = new THREE.MeshStandardMaterial({ color: 0x3e3531, roughness: 0.92 });
const tileMat = new THREE.MeshStandardMaterial({ color: 0x78909c, roughness: 0.72 });
const fenceMat = new THREE.MeshStandardMaterial({ color: 0x263238, metalness: 0.7, roughness: 0.38 });

const instTile = new THREE.InstancedMesh(tileGeo, tileMat, MAX_SLOTS);
const instPed = new THREE.InstancedMesh(pedGeo, pedMat, MAX_SLOTS);
const instStele = new THREE.InstancedMesh(steleGeo, steleMat, MAX_SLOTS);
const instCurb = new THREE.InstancedMesh(curbMergedGeo, curbMat, MAX_SLOTS);
const instSoil = new THREE.InstancedMesh(soilGeo, soilMat, MAX_SLOTS);
const instFence = new THREE.InstancedMesh(fenceMergedGeo, fenceMat, MAX_SLOTS);

[instTile, instPed, instStele, instCurb, instSoil, instFence].forEach(im => {
    im.receiveShadow = true;
    if (im !== instTile && im !== instSoil) im.castShadow = true;
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    slotsGroup.add(im);
});

function isCarpetZone(x, z) {
    if (z <= 0.35) return false;
    if (z >= 4.9) return false;
    return Math.abs(x) < 1.25;
}

function generateDepartmentCoords(count) {
    const rand = createRng(20261203);
    const pts = [];
    const maxR = GROUND_RADIUS * 0.86;
    for (let i = 0; i < count; i++) {
        let best = { x: 6, z: 0 };
        for (let tr = 0; tr < 110; tr++) {
            const ang = rand() * Math.PI * 2;
            const r = 4.9 + Math.sqrt(rand()) * (maxR - 4.9);
            const x = Math.cos(ang) * r;
            const z = Math.sin(ang) * r;

            if (isCarpetZone(x, z)) continue;

            let ok = true;
            for (let j = 0; j < pts.length; j++) {
                if (Math.hypot(x - pts[j].x, z - pts[j].z) < 2.15) {
                    ok = false;
                    break;
                }
            }
            best = { x, z };
            if (ok) break;
        }
        pts.push(best);
    }
    return pts;
}

const deptCoords = generateDepartmentCoords(MAX_SLOTS);

// === ДЕКОРАТИВНЫЕ ДЕРЕВЬЯ И КУСТЫ ===
const natureGroup = new THREE.Group();
scene.add(natureGroup);

const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4e3624, roughness: 0.92 });
const leafClusterMat = new THREE.MeshStandardMaterial({
    map: createFoliageClusterTexture('leaf'),
    alphaTest: 0.38,
    side: THREE.DoubleSide,
    roughness: 0.85
});
const pineClusterMat = new THREE.MeshStandardMaterial({
    map: createFoliageClusterTexture('pine'),
    alphaTest: 0.38,
    side: THREE.DoubleSide,
    roughness: 0.88
});
const bushClusterMat = new THREE.MeshStandardMaterial({
    map: createFoliageClusterTexture('bush'),
    alphaTest: 0.38,
    side: THREE.DoubleSide,
    roughness: 0.88
});
const cardGeo = new THREE.PlaneGeometry(0.95, 0.95);

function createMergedTreeObject(variantIndex) {
    const g = new THREE.Group();
    const rand = createRng(314159 + variantIndex * 97);
    const trunkGeos = [];
    const foliageGeos = [];
    const m4 = new THREE.Matrix4();
    const euler = new THREE.Euler();
    const quat = new THREE.Quaternion();
    const pos = new THREE.Vector3();
    const scl = new THREE.Vector3();

    const pushFoliagePuff = (x, y, z, scale) => {
        for (let i = 0; i < 3; i++) {
            const pGeo = cardGeo.clone();
            pos.set(x, y, z);
            euler.set((rand() - 0.5) * 0.9, (i * Math.PI) / 3 + rand() * 0.4, (rand() - 0.5) * 0.7);
            quat.setFromEuler(euler);
            scl.setScalar(scale);
            m4.compose(pos, quat, scl);
            pGeo.applyMatrix4(m4);
            foliageGeos.push(pGeo);
        }
    };

    if (variantIndex % 3 === 0) {
        const trunk = new THREE.CylinderGeometry(0.05, 0.13, 2.3, 8).translate(0, 1.15, 0);
        trunkGeos.push(trunk);

        const tiers = [
            { y: 0.95, r: 0.52, sc: 1.05, cnt: 6 },
            { y: 1.45, r: 0.38, sc: 0.9, cnt: 5 },
            { y: 1.92, r: 0.24, sc: 0.75, cnt: 4 },
            { y: 2.32, r: 0.06, sc: 0.62, cnt: 2 }
        ];
        tiers.forEach(t => {
            for (let k = 0; k < t.cnt; k++) {
                const ang = (k / t.cnt) * Math.PI * 2 + rand() * 0.4;
                pushFoliagePuff(Math.cos(ang) * t.r, t.y, Math.sin(ang) * t.r, t.sc);
            }
        });
    } else {
        const trunk = new THREE.CylinderGeometry(0.07, 0.14, 1.35, 8).translate(0, 0.67, 0);
        trunkGeos.push(trunk);

        [0.2, 2.3, 4.4].forEach((bAng, idx) => {
            const br = new THREE.CylinderGeometry(0.03, 0.055, 0.72, 6);
            pos.set(Math.cos(bAng) * 0.22, 1.35 + idx * 0.08, Math.sin(bAng) * 0.22);
            euler.set(Math.sin(bAng) * 0.52, 0, -Math.cos(bAng) * 0.52);
            quat.setFromEuler(euler);
            m4.compose(pos, quat, new THREE.Vector3(1, 1, 1));
            br.applyMatrix4(m4);
            trunkGeos.push(br);

            pushFoliagePuff(Math.cos(bAng) * 0.48, 1.72 + idx * 0.1, Math.sin(bAng) * 0.48, 1.08);
        });
        pushFoliagePuff(0, 2.08, 0, 1.18);
        pushFoliagePuff(0.15, 1.85, -0.18, 0.95);
    }

    const trunkMesh = new THREE.Mesh(mergeGeometries(trunkGeos), trunkMat);
    trunkMesh.castShadow = true;
    trunkMesh.receiveShadow = true;

    const foliageMesh = new THREE.Mesh(
        mergeGeometries(foliageGeos),
        variantIndex % 3 === 0 ? pineClusterMat : leafClusterMat
    );
    foliageMesh.castShadow = true;

    g.add(trunkMesh, foliageMesh);
    return g;
}

function createMergedBushObject(variantIndex = 0) {
    const rand = createRng(771133 + variantIndex * 53);
    const geos = [];
    const m4 = new THREE.Matrix4();
    const euler = new THREE.Euler();
    const quat = new THREE.Quaternion();
    const pos = new THREE.Vector3();
    const scl = new THREE.Vector3();

    const puffs = [
        [0, 0.34, 0, 0.85],
        [0.28, 0.26, 0.16, 0.68],
        [-0.24, 0.25, -0.14, 0.65]
    ];
    puffs.forEach(([px, py, pz, sc]) => {
        for (let i = 0; i < 3; i++) {
            const pGeo = cardGeo.clone();
            pos.set(px, py, pz);
            euler.set((rand() - 0.5) * 0.9, (i * Math.PI) / 3 + rand() * 0.4, (rand() - 0.5) * 0.7);
            quat.setFromEuler(euler);
            scl.setScalar(sc);
            m4.compose(pos, quat, scl);
            pGeo.applyMatrix4(m4);
            geos.push(pGeo);
        }
    });

    const mesh = new THREE.Mesh(mergeGeometries(geos), bushClusterMat);
    mesh.castShadow = false;
    return mesh;
}

const treePool = [];
for (let i = 0; i < MAX_TREES; i++) {
    const mesh = createMergedTreeObject(i);
    mesh.visible = false;
    natureGroup.add(mesh);
    treePool.push(mesh);
}

const bushPool = [];
for (let i = 0; i < MAX_BUSHES; i++) {
    const mesh = createMergedBushObject(i);
    mesh.visible = false;
    natureGroup.add(mesh);
    bushPool.push(mesh);
}

// === СТАЙКА ПАРЯЩИХ ПТИЦ В НЕБЕ ===
const birdsGroup = new THREE.Group();
scene.add(birdsGroup);
const wingMat = new THREE.MeshBasicMaterial({ color: 0x1e293b, side: THREE.DoubleSide });
const wingGeo = new THREE.PlaneGeometry(0.36, 0.12);
wingGeo.translate(0.18, 0, 0);

const birdPool = [];
for (let i = 0; i < MAX_BIRDS; i++) {
    const bird = new THREE.Group();
    const wingL = new THREE.Mesh(wingGeo, wingMat);
    const wingR = new THREE.Mesh(wingGeo, wingMat);
    wingR.scale.x = -1;
    bird.add(wingL, wingR);
    bird.visible = false;
    birdsGroup.add(bird);
    birdPool.push({
        bird,
        wingL,
        wingR,
        active: false,
        radiusX: 9,
        radiusZ: 7,
        baseY: 9,
        speed: 0.25,
        angleOffset: i * 0.5,
        flapPhase: i * 0.9
    });
}

// === ОБЛАКА НАД ВЛАДЕНИЯМИ ===
const cloudsGroup = new THREE.Group();
scene.add(cloudsGroup);
const cloudTex = createCloudPuffTexture();
const cloudPool = [];
for (let i = 0; i < MAX_CLOUDS; i++) {
    const mat = new THREE.SpriteMaterial({
        map: cloudTex,
        color: 0xffffff,
        transparent: true,
        opacity: 0.65,
        depthWrite: false
    });
    const sprite = new THREE.Sprite(mat);
    sprite.visible = false;
    cloudsGroup.add(sprite);
    cloudPool.push({
        sprite,
        mat,
        active: false,
        baseX: 0,
        baseY: 10,
        baseZ: 0,
        driftAmp: 1.2,
        driftSpeed: 0.2,
        phase: i * 0.8,
        baseOpacity: 0.65
    });
}

function updateMonthlyNature(sheetLabel, activeSlotCoords, activeSlotCount, normP) {
    const rand = createRng(hashSeed('keeper_month_' + (sheetLabel || 'Ноябрь')));

    const isSafeSpot = (x, z, minObjDist, minCenterDist) => {
        if (Math.hypot(x, z) < minCenterDist) return false;
        if (isCarpetZone(x, z)) return false;
        if (Math.hypot(x, z) > GROUND_RADIUS * 0.9) return false;
        for (let i = 0; i < activeSlotCount; i++) {
            const pt = activeSlotCoords[i];
            if (Math.hypot(x - pt.x, z - pt.z) < minObjDist) return false;
        }
        return true;
    };

    const placedProps = [];

    const activeTrees = 14 + Math.floor(rand() * (MAX_TREES - 13));
    for (let i = 0; i < MAX_TREES; i++) {
        const tr = treePool[i];
        if (i < activeTrees) {
            let chosen = null;
            for (let trIdx = 0; trIdx < 90; trIdx++) {
                const ang = rand() * Math.PI * 2;
                const r = 6.2 + Math.sqrt(rand()) * (GROUND_RADIUS * 0.85 - 6.2);
                const x = Math.cos(ang) * r;
                const z = Math.sin(ang) * r;
                if (!isSafeSpot(x, z, 2.35, 6.0)) continue;
                if (placedProps.some(p => Math.hypot(x - p.x, z - p.z) < 2.2)) continue;
                chosen = { x, z };
                break;
            }
            if (chosen) {
                tr.visible = true;
                tr.position.set(chosen.x, -0.02, chosen.z);
                tr.rotation.y = rand() * Math.PI * 2;
                const sc = 0.78 + rand() * 0.42;
                tr.scale.set(sc, sc * (0.9 + rand() * 0.22), sc);
                placedProps.push(chosen);
            } else {
                tr.visible = false;
            }
        } else {
            tr.visible = false;
        }
    }

    const activeBushes = 18 + Math.floor(rand() * (MAX_BUSHES - 17));
    for (let i = 0; i < MAX_BUSHES; i++) {
        const bs = bushPool[i];
        if (i < activeBushes) {
            let chosen = null;
            for (let trIdx = 0; trIdx < 80; trIdx++) {
                const ang = rand() * Math.PI * 2;
                const r = 4.5 + Math.sqrt(rand()) * (GROUND_RADIUS * 0.88 - 4.5);
                const x = Math.cos(ang) * r;
                const z = Math.sin(ang) * r;
                if (!isSafeSpot(x, z, 1.55, 4.3)) continue;
                if (placedProps.some(p => Math.hypot(x - p.x, z - p.z) < 1.35)) continue;
                chosen = { x, z };
                break;
            }
            if (chosen) {
                bs.visible = true;
                bs.position.set(chosen.x, -0.02, chosen.z);
                bs.rotation.y = rand() * Math.PI * 2;
                const sc = 0.72 + rand() * 0.55;
                bs.scale.set(sc, sc, sc);
                placedProps.push(chosen);
            } else {
                bs.visible = false;
            }
        } else {
            bs.visible = false;
        }
    }

    const activeBirds = Math.min(MAX_BIRDS, 4 + Math.floor(rand() * 5) + Math.round(normP * 3));
    for (let i = 0; i < MAX_BIRDS; i++) {
        const bp = birdPool[i];
        if (i < activeBirds) {
            bp.active = true;
            bp.bird.visible = true;
            bp.radiusX = 7.5 + rand() * 9.5;
            bp.radiusZ = 6.5 + rand() * 8.5;
            bp.baseY = 8.2 + rand() * 3.8;
            bp.speed = (0.18 + rand() * 0.16) * (rand() > 0.5 ? 1 : -1);
            bp.angleOffset = rand() * Math.PI * 2;
            bp.flapPhase = rand() * Math.PI * 2;
        } else {
            bp.active = false;
            bp.bird.visible = false;
        }
    }

    const activeClouds = 8 + Math.floor(rand() * (MAX_CLOUDS - 7));
    const cloudTint = new THREE.Color(0x64748b).lerp(new THREE.Color(0xffffff), Math.max(0.35, normP));
    for (let i = 0; i < MAX_CLOUDS; i++) {
        const cp = cloudPool[i];
        if (i < activeClouds) {
            const ang = rand() * Math.PI * 2;
            const rad = 5.0 + rand() * 16.5;
            cp.active = true;
            cp.sprite.visible = true;
            cp.baseX = Math.cos(ang) * rad;
            cp.baseY = 9.5 + rand() * 4.5;
            cp.baseZ = Math.sin(ang) * rad - 2.0;
            cp.driftAmp = 0.8 + rand() * 1.4;
            cp.driftSpeed = 0.18 + rand() * 0.22;
            cp.phase = rand() * Math.PI * 2;
            cp.baseOpacity = 0.35 + rand() * 0.35;
            cp.mat.color.copy(cloudTint);
            const sx = 7.5 + rand() * 5.5;
            const sy = 2.8 + rand() * 1.6;
            cp.sprite.scale.set(sx, sy, 1);
        } else {
            cp.active = false;
            cp.sprite.visible = false;
        }
    }
}

// === ТРАВА ПО ВСЕМУ ОСТРОВУ ===
const tuftGeo = new THREE.PlaneGeometry(0.76, 0.48);
tuftGeo.translate(0, 0.22, 0);
const tuftTex = createGrassTuftCardTexture(true);
const tuftMat = new THREE.MeshStandardMaterial({
    map: tuftTex,
    alphaTest: 0.35,
    side: THREE.DoubleSide,
    roughness: 0.9
});
const grassCount = 2400;
const grassMeshA = new THREE.InstancedMesh(tuftGeo, tuftMat, grassCount);
const grassMeshB = new THREE.InstancedMesh(tuftGeo, tuftMat, grassCount);

function initIslandGrass() {
    const rand = createRng(551199);
    const dummy = new THREE.Object3D();
    let placed = 0;
    for (let attempt = 0; attempt < 7200 && placed < grassCount; attempt++) {
        const ang = rand() * Math.PI * 2;
        const r = 3.0 + Math.sqrt(rand()) * (GROUND_RADIUS * 0.92 - 3.0);
        const x = Math.cos(ang) * r;
        const z = Math.sin(ang) * r;
        if (z > 0.35 && z < 4.8 && Math.abs(x) < 0.85) continue;

        const rotY = rand() * Math.PI * 2;
        const sc = 0.72 + rand() * 0.82;
        dummy.position.set(x, -0.04, z);
        dummy.rotation.set(0, rotY, 0);
        dummy.scale.set(sc, sc, sc);
        dummy.updateMatrix();
        grassMeshA.setMatrixAt(placed, dummy.matrix);

        dummy.rotation.set(0, rotY + Math.PI / 2, 0);
        dummy.updateMatrix();
        grassMeshB.setMatrixAt(placed, dummy.matrix);
        placed++;
    }
    grassMeshA.count = placed;
    grassMeshB.count = placed;
    grassMeshA.instanceMatrix.needsUpdate = true;
    grassMeshB.instanceMatrix.needsUpdate = true;
    scene.add(grassMeshA, grassMeshB);
}
initIslandGrass();

// === МРАЧНЫЕ ПРИЗРАКИ НЕПРОЗВОНЕННЫХ ДУШ ВСЕГО ОТДЕЛА ===
const ghostsGroup = new THREE.Group();
scene.add(ghostsGroup);

function createGhostMesh() {
    const g = new THREE.Group();
    const ghostMat = new THREE.MeshStandardMaterial({
        color: 0x7c859e,
        emissive: 0x26294a,
        emissiveIntensity: 0.65,
        transparent: true,
        opacity: 0.76,
        roughness: 0.42,
        metalness: 0.08,
        side: THREE.DoubleSide,
        depthWrite: true
    });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x991b1b });
    const browMat = new THREE.MeshBasicMaterial({ color: 0x161824 });

    const pts = [
        new THREE.Vector2(0.001, 0.76),
        new THREE.Vector2(0.11, 0.74),
        new THREE.Vector2(0.19, 0.67),
        new THREE.Vector2(0.23, 0.56),
        new THREE.Vector2(0.22, 0.43),
        new THREE.Vector2(0.25, 0.28),
        new THREE.Vector2(0.30, 0.14),
        new THREE.Vector2(0.34, 0.04)
    ];
    const shroud = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), ghostMat);
    shroud.renderOrder = 1;
    g.add(shroud);

    for (let k = 0; k < 5; k++) {
        const ang = (k / 5) * Math.PI * 2;
        const wisp = new THREE.Mesh(new THREE.ConeGeometry(0.088, 0.15, 12), ghostMat);
        wisp.position.set(Math.cos(ang) * 0.26, 0.01, Math.sin(ang) * 0.26);
        wisp.rotation.x = Math.PI;
        wisp.renderOrder = 2;
        g.add(wisp);
    }

    const eyeGeo = new THREE.SphereGeometry(0.03, 8, 8);
    const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
    eyeL.position.set(-0.08, 0.53, 0.215);
    const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
    eyeR.position.set(0.08, 0.53, 0.215);

    const browGeo = new THREE.BoxGeometry(0.072, 0.017, 0.02);
    const browL = new THREE.Mesh(browGeo, browMat);
    browL.position.set(-0.08, 0.58, 0.218);
    browL.rotation.z = -0.28;
    const browR = new THREE.Mesh(browGeo, browMat);
    browR.position.set(0.08, 0.58, 0.218);
    browR.rotation.z = 0.28;

    g.add(eyeL, eyeR, browL, browR);
    return g;
}

const ghostPool = [];
for (let i = 0; i < MAX_GHOSTS; i++) {
    const mesh = createGhostMesh();
    mesh.visible = false;
    ghostsGroup.add(mesh);
    ghostPool.push({
        mesh,
        active: false,
        baseX: 0,
        baseY: 1.8,
        baseZ: 0,
        orbitR: 1.2,
        orbitSpeed: 0.4,
        phase: i * 0.7,
        bobAmp: 0.18
    });
}

// === ПРИМЕНЕНИЕ СВОДНЫХ ДАННЫХ ОТДЕЛА НА СЦЕНУ ===
function applyDepartmentToScene(managersList) {
    const activeMgrs = (managersList || []).filter(m => !m.isIdealDemo);

    let totalMonFact = 0;
    let totalMonPlan = 0;
    let totalFences = 0;
    let totalImp = 0;
    let totalUncalled = 0;
    let avgSum = 0;
    let avgCount = 0;

    const items = [];
    activeMgrs.forEach(m => {
        const monF = Math.max(0, Math.round(Number(m.monumentsFact) || 0));
        const monP = Math.max(1, Math.round(Number(m.monumentsPlan) || 7));
        const fnc = Math.max(0, Math.round(Number(m.fencesFact) || 0));
        const imp = Math.max(0, Math.round(Number(m.impFact) || 0));
        const unc = Math.max(0, Math.round(Number(m.uncalledCount) || 0));
        const avg = Math.max(0, Number(m.avgCheckStone) || 0);

        totalMonFact += monF;
        totalMonPlan += monP;
        totalFences += fnc;
        totalImp += imp;
        totalUncalled += unc;
        if (avg > 0) {
            avgSum += avg;
            avgCount++;
        }

        const scaleFactor = avg > 0
            ? Math.max(0.82, Math.min(1.32, 0.82 + (avg / 160000) * 0.46))
            : 1.0;

        const mgrSlots = Math.max(monF, fnc, imp);
        for (let k = 0; k < mgrSlots; k++) {
            items.push({
                hasMon: k < monF,
                hasFence: k < fnc,
                hasImp: k < imp,
                scaleFactor
            });
        }
    });

    const dummy = new THREE.Object3D();
    const zeroMatrix = new THREE.Matrix4().makeScale(0, 0, 0);
    const visibleItems = Math.min(MAX_SLOTS, items.length);

    for (let i = 0; i < MAX_SLOTS; i++) {
        if (i < visibleItems) {
            const it = items[i];
            const pt = deptCoords[i];

            if (it.hasImp) {
                dummy.position.set(pt.x, 0, pt.z);
                dummy.scale.set(1, 1, 1);
                dummy.updateMatrix();
                instTile.setMatrixAt(i, dummy.matrix);
            } else {
                instTile.setMatrixAt(i, zeroMatrix);
            }

            if (it.hasFence) {
                dummy.position.set(pt.x, 0, pt.z);
                dummy.scale.set(1, 1, 1);
                dummy.updateMatrix();
                instFence.setMatrixAt(i, dummy.matrix);
            } else {
                instFence.setMatrixAt(i, zeroMatrix);
            }

            if (it.hasMon) {
                dummy.position.set(pt.x, 0, pt.z);
                dummy.scale.set(it.scaleFactor, 1, it.scaleFactor);
                dummy.updateMatrix();
                instPed.setMatrixAt(i, dummy.matrix);

                dummy.position.set(pt.x, 0.2, pt.z - 0.35);
                dummy.scale.set(it.scaleFactor, it.scaleFactor, it.scaleFactor);
                dummy.updateMatrix();
                instStele.setMatrixAt(i, dummy.matrix);

                dummy.position.set(pt.x, 0, pt.z);
                dummy.scale.set(1, 1, 1);
                dummy.updateMatrix();
                instCurb.setMatrixAt(i, dummy.matrix);
                instSoil.setMatrixAt(i, dummy.matrix);
            } else {
                instPed.setMatrixAt(i, zeroMatrix);
                instStele.setMatrixAt(i, zeroMatrix);
                instCurb.setMatrixAt(i, zeroMatrix);
                instSoil.setMatrixAt(i, zeroMatrix);
            }
        } else {
            instTile.setMatrixAt(i, zeroMatrix);
            instFence.setMatrixAt(i, zeroMatrix);
            instPed.setMatrixAt(i, zeroMatrix);
            instStele.setMatrixAt(i, zeroMatrix);
            instCurb.setMatrixAt(i, zeroMatrix);
            instSoil.setMatrixAt(i, zeroMatrix);
        }
    }

    [instTile, instPed, instStele, instCurb, instSoil, instFence].forEach(im => {
        im.instanceMatrix.needsUpdate = true;
    });

    const rand = createRng(998877);
    const ghostCount = Math.min(MAX_GHOSTS, totalUncalled);
    for (let i = 0; i < MAX_GHOSTS; i++) {
        const gp = ghostPool[i];
        if (i < ghostCount) {
            const ang = rand() * Math.PI * 2;
            const rad = 4.2 + rand() * (GROUND_RADIUS * 0.68);
            gp.active = true;
            gp.mesh.visible = true;
            gp.baseX = Math.cos(ang) * rad;
            gp.baseZ = Math.sin(ang) * rad;
            gp.baseY = 1.55 + rand() * 1.65;
            gp.orbitR = 0.8 + rand() * 1.25;
            gp.orbitSpeed = (0.28 + rand() * 0.35) * (rand() > 0.5 ? 1 : -1);
            gp.phase = rand() * Math.PI * 2;
            gp.bobAmp = 0.16 + rand() * 0.14;
            const sc = 1.25 + rand() * 0.38;
            gp.mesh.scale.set(sc, sc, sc);
        } else {
            gp.active = false;
            gp.mesh.visible = false;
        }
    }

    const deptPct = totalMonPlan > 0 ? Math.round((totalMonFact / totalMonPlan) * 100) : 0;
    const normP = Math.max(0, Math.min(1, deptPct / 100));

    skyGradientUniforms.topColor.value.setHex(0x3a2c38).lerp(new THREE.Color(0x69a8e8), normP);
    skyGradientUniforms.horizonColor.value.setHex(0x5c4756).lerp(new THREE.Color(0x9bc7f5), normP);
    groundMat.color.setHex(0x6b5d54).lerp(new THREE.Color(0xdaf0b4), normP);

    document.getElementById('dept-plan-badge').textContent = `План отдела: ${deptPct}%`;
    document.getElementById('dept-ghosts-badge').textContent = `👻 Н/ПР отдела: ${totalUncalled}`;
    document.getElementById('st-dept-mon').textContent = `${totalMonFact} / ${totalMonPlan}`;
    document.getElementById('st-dept-avg').textContent = avgCount > 0
        ? Math.round(avgSum / avgCount).toLocaleString('ru-RU') + ' ₽'
        : '—';
    document.getElementById('st-dept-extras').textContent = `${totalFences} / ${totalImp}`;
    document.getElementById('st-dept-mgrs').textContent = String(activeMgrs.length);

    document.getElementById('w-pct').textContent = `${deptPct}%`;
    document.getElementById('w-sky').textContent = normP < 0.35 ? 'Сумерки' : (normP < 0.85 ? 'Яснеет' : 'Ясный день');
    document.getElementById('w-ghosts').textContent = `${totalUncalled} душ (в сцене: ${ghostCount})`;
    document.getElementById('w-objects').textContent = `${visibleItems} участков`;

    updateMonthlyNature(currentSheetName, deptCoords, visibleItems, normP);
    renderScheduleSection(activeMgrs);
}

// === СТАТУСЫ ИЗ ГРАФИКА СМЕН («КТО ГДЕ СЕГОДНЯ») ===
function renderScheduleSection(managersList, keeperStatusObj = null) {
    const keeperPill = document.getElementById('keeper-shift-pill');
    const scheduleSection = document.getElementById('schedule-section');
    const scheduleList = document.getElementById('schedule-list');
    if (!scheduleSection || !scheduleList) return;

    if (keeperPill) {
        const kText = keeperStatusObj && (keeperStatusObj.shiftText || keeperStatusObj.text || keeperStatusObj.label);
        if (kText) {
            keeperPill.textContent = `📍 ${kText}`;
            keeperPill.style.display = 'inline-flex';
        } else {
            keeperPill.style.display = 'none';
        }
    }

    const rowsWithShift = (managersList || []).filter(m => m && (m.shiftText || m.shiftCode));
    if (!rowsWithShift.length) {
        scheduleSection.style.display = 'none';
        return;
    }

    scheduleSection.style.display = 'block';
    scheduleList.innerHTML = '';

    rowsWithShift.forEach(m => {
        const row = document.createElement('div');
        row.className = 'sched-row';

        const nameSpan = document.createElement('span');
        nameSpan.className = 'sched-name';
        nameSpan.textContent = m.name || m.id || 'Менеджер';
        nameSpan.title = nameSpan.textContent;

        const tagSpan = document.createElement('span');
        const kind = (m.shiftKind || '').toLowerCase();
        const code = String(m.shiftCode || '').trim().toUpperCase();
        let tagClass = 'work';
        if (kind === 'direct' || kind === 'yellow') {
            tagClass = 'direct';
        } else if (kind === 'sick' || code === 'Б') {
            tagClass = 'sick';
        } else if (kind === 'off' || kind === 'vacation' || ['В', 'О'].includes(code)) {
            tagClass = 'off';
        }

        tagSpan.className = `sched-tag ${tagClass}`;
        tagSpan.textContent = m.shiftText || code || '—';

        row.appendChild(nameSpan);
        row.appendChild(tagSpan);
        scheduleList.appendChild(row);
    });
}

// === ИНТЕРФЕЙС И ЗАГРУЗКА МЕСЯЦЕВ ===
const toastEl = document.getElementById('toast');
function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.style.display = 'block';
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(() => {
        toastEl.style.display = 'none';
    }, 3000);
}

const sheetSelect = document.getElementById('sheet-select');
const prevMonthBtn = document.getElementById('prev-month-btn');
const nextMonthBtn = document.getElementById('next-month-btn');
const MONTH_ORDER = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
let availableSheets = ['Октябрь', 'Ноябрь', 'Декабрь'];
let currentSheetName = localStorage.getItem('mmk_keeper_sheet') || 'Ноябрь';

function sortSheets(list) {
    return [...list].sort((a, b) => {
        const ia = MONTH_ORDER.findIndex(m => a.toLowerCase().startsWith(m.toLowerCase()));
        const ib = MONTH_ORDER.findIndex(m => b.toLowerCase().startsWith(m.toLowerCase()));
        if (ia !== -1 && ib !== -1) return ia - ib;
        return a.localeCompare(b, 'ru');
    });
}

function syncSheetsUI(sheetsList, active) {
    const merged = new Set(sheetsList && sheetsList.length ? sheetsList : availableSheets);
    if (active) merged.add(active);
    availableSheets = sortSheets(Array.from(merged));
    sheetSelect.innerHTML = '';
    availableSheets.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s;
        opt.textContent = s;
        sheetSelect.appendChild(opt);
    });
    if (active && availableSheets.includes(active)) {
        sheetSelect.value = active;
    }
    const idx = availableSheets.indexOf(sheetSelect.value);
    prevMonthBtn.disabled = idx <= 0;
    nextMonthBtn.disabled = idx === -1 || idx >= availableSheets.length - 1;
}

async function loadDepartmentData(notify = true) {
    const targetSheet = sheetSelect.value || currentSheetName || 'Ноябрь';
    try {
        const sep = SCRIPT_URL.indexOf('?') === -1 ? '?' : '&';
        const url = `${SCRIPT_URL}${sep}api=rating&sheet=${encodeURIComponent(targetSheet)}&_t=${Date.now()}`;
        const r = await fetch(url, { method: 'GET', cache: 'no-store' });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const res = await r.json();
        if (res && res.ok && Array.isArray(res.managers) && res.managers.length) {
            if (res.sheet) currentSheetName = res.sheet;
            syncSheetsUI(res.sheets, currentSheetName);
            applyDepartmentToScene(res.managers);
            renderScheduleSection(res.managers, res.keeperStatus || null);
            if (notify) showToast('Обновлены владения за месяц: ' + currentSheetName);
        }
    } catch (e) {
        if (notify) showToast('Показаны кэшированные данные отдела');
    }
}

syncSheetsUI(availableSheets, currentSheetName);
sheetSelect.addEventListener('change', () => {
    currentSheetName = sheetSelect.value;
    localStorage.setItem('mmk_keeper_sheet', currentSheetName);
    syncSheetsUI(availableSheets, currentSheetName);
    loadDepartmentData(true);
});
prevMonthBtn.addEventListener('click', () => {
    const idx = availableSheets.indexOf(currentSheetName);
    if (idx > 0) {
        sheetSelect.value = availableSheets[idx - 1];
        sheetSelect.dispatchEvent(new Event('change'));
    }
});
nextMonthBtn.addEventListener('click', () => {
    const idx = availableSheets.indexOf(currentSheetName);
    if (idx !== -1 && idx < availableSheets.length - 1) {
        sheetSelect.value = availableSheets[idx + 1];
        sheetSelect.dispatchEvent(new Event('change'));
    }
});

document.getElementById('focus-throne-btn').addEventListener('click', () => {
    camera.position.copy(THRONE_CAM_POS);
    controls.target.copy(THRONE_CAM_TARGET);
});
document.getElementById('reset-cam-btn').addEventListener('click', () => {
    camera.position.copy(OVERVIEW_POS);
    controls.target.copy(OVERVIEW_TARGET);
});
document.getElementById('sync-btn').addEventListener('click', () => loadDepartmentData(true));

let switcherCollapsed = false;
document.getElementById('toggle-switcher-btn').addEventListener('click', (e) => {
    switcherCollapsed = !switcherCollapsed;
    document.getElementById('switcher-body').style.display = switcherCollapsed ? 'none' : 'flex';
    e.target.textContent = switcherCollapsed ? 'Меню ▼' : 'Свернуть ▲';
});

let cabCollapsed = false;
document.getElementById('toggle-cabinet-btn').addEventListener('click', (e) => {
    cabCollapsed = !cabCollapsed;
    document.getElementById('cabinet-body').style.display = cabCollapsed ? 'none' : 'block';
    e.target.textContent = cabCollapsed ? 'Открыть ▲' : 'Скрыть ▼';
});

let weatherCollapsed = false;
document.getElementById('toggle-weather-btn').addEventListener('click', (e) => {
    weatherCollapsed = !weatherCollapsed;
    document.getElementById('weather-body').style.display = weatherCollapsed ? 'none' : 'block';
    e.target.textContent = weatherCollapsed ? 'Открыть ▲' : 'Скрыть ▼';
});

let scheduleCollapsed = true;
const toggleScheduleBtn = document.getElementById('toggle-schedule-btn');
if (toggleScheduleBtn) {
    toggleScheduleBtn.addEventListener('click', () => {
        scheduleCollapsed = !scheduleCollapsed;
        const listEl = document.getElementById('schedule-list');
        const arrowEl = document.getElementById('schedule-arrow');
        if (listEl) listEl.style.display = scheduleCollapsed ? 'none' : 'flex';
        if (arrowEl) arrowEl.textContent = scheduleCollapsed ? '▼' : '▲';
    });
}

document.getElementById('hide-all-btn').addEventListener('click', () => document.body.classList.add('hud-hidden'));
document.getElementById('restore-ui-btn').addEventListener('click', () => document.body.classList.remove('hud-hidden'));

// === ФОНОВЫЙ ЗВУК ВЛАДЕНИЙ ХОЗЯЙКИ ===
const bgAudio = new Audio(AUDIO_SRC);
bgAudio.loop = true;
bgAudio.preload = 'auto';
bgAudio.volume = 0.25;

let isAudioPlaying = false;
let userMutedAudio = false;
const audioBtn = document.getElementById('btn-audio');

function syncAudioButton() {
    if (!audioBtn) return;
    audioBtn.textContent = isAudioPlaying ? '🔊 Звук' : '🔇 Звук';
    audioBtn.classList.toggle('active', isAudioPlaying);
}

async function startKeeperAudio(manual = false) {
    if (!manual && (isAudioPlaying || userMutedAudio)) return;
    try {
        if (manual) userMutedAudio = false;
        await bgAudio.play();
        isAudioPlaying = true;
        syncAudioButton();
    } catch (err) {
        isAudioPlaying = false;
        syncAudioButton();
        if (manual) {
            showToast('Не удалось воспроизвести Beneath_the_Ancient_Oaks.mp3');
        }
    }
}

async function toggleKeeperAudio() {
    if (isAudioPlaying) {
        bgAudio.pause();
        isAudioPlaying = false;
        userMutedAudio = true;
        syncAudioButton();
    } else {
        await startKeeperAudio(true);
    }
}

bgAudio.addEventListener('error', () => {
    isAudioPlaying = false;
    syncAudioButton();
    showToast('Файл Beneath_the_Ancient_Oaks.mp3 не найден рядом с keeper.html');
});

if (audioBtn) {
    audioBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleKeeperAudio();
    });
}

window.addEventListener('pointerdown', () => {
    startKeeperAudio(false);
}, { once: true });

syncAudioButton();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// === ЦИКЛ АНИМАЦИИ ===
let tick = 0;
function animate() {
    requestAnimationFrame(animate);
    tick += 0.01;

    keeperRig.leftLegPivot.rotation.x = Math.sin(tick * 2.2) * 0.15;
    keeperRig.rightLegPivot.rotation.x = Math.sin(tick * 2.2 + Math.PI) * 0.15;
    keeperRig.chestGroup.position.y = 0.12 + Math.sin(tick * 2.6) * 0.006;

    const blinkCycle = (tick * 0.32) % 1.0;
    const isBlinking = blinkCycle > 0.955;
    const targetFaceTex = isBlinking ? keeperRig.faceBlinkTex : keeperRig.faceOpenTex;
    if (keeperRig.faceMat.map !== targetFaceTex) {
        keeperRig.faceMat.map = targetFaceTex;
        keeperRig.faceMat.needsUpdate = true;
    }

    birdPool.forEach(bp => {
        if (!bp.active) return;
        const a = tick * bp.speed * 1.8 + bp.angleOffset;
        const bx = Math.cos(a) * bp.radiusX;
        const bz = Math.sin(a) * bp.radiusZ;
        const by = bp.baseY + Math.sin(a * 2.0 + bp.flapPhase) * 0.45;
        const dx = -Math.sin(a) * bp.radiusX;
        const dz = Math.cos(a) * bp.radiusZ;
        bp.bird.position.set(bx, by, bz);
        bp.bird.rotation.y = Math.atan2(dx, dz);
        const flap = Math.sin(tick * 10.0 + bp.flapPhase) * 0.45;
        bp.wingL.rotation.z = flap;
        bp.wingR.rotation.z = -flap;
    });

    cloudPool.forEach(cp => {
        if (!cp.active) return;
        const cx = cp.baseX + Math.sin(tick * cp.driftSpeed + cp.phase) * cp.driftAmp;
        const cz = cp.baseZ + Math.cos(tick * cp.driftSpeed * 0.7 + cp.phase) * (cp.driftAmp * 0.6);
        cp.sprite.position.set(cx, cp.baseY, cz);
        cp.mat.opacity = cp.baseOpacity * (0.88 + Math.sin(tick * 1.3 + cp.phase) * 0.12);
    });

    const maxR = GROUND_RADIUS - 1.4;
    ghostPool.forEach(gp => {
        if (!gp.active) return;
        const t = tick * gp.orbitSpeed * 1.5 + gp.phase;
        let gx = gp.baseX + Math.cos(t) * gp.orbitR;
        let gz = gp.baseZ + Math.sin(t) * gp.orbitR;
        const dist = Math.hypot(gx, gz);
        if (dist > maxR && dist > 0.0001) {
            gx *= maxR / dist;
            gz *= maxR / dist;
        }
        const gy = Math.max(0.9, gp.baseY + Math.sin(tick * 2.0 + gp.phase) * gp.bobAmp);
        gp.mesh.position.set(gx, gy, gz);
        gp.mesh.lookAt(camera.position.x, gy, camera.position.z);
    });

    controls.update();
    renderer.render(scene, camera);
}

applyDepartmentToScene(SEED_MANAGERS);
animate();
loadDepartmentData(true);
setInterval(() => {
    if (!document.hidden) loadDepartmentData(false);
}, 90000);
