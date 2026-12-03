import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbz6qz3lzq61SHy7TmMYMdHf5NsSM-Kg3dCiaLy_H6ZkXrsCQCMrxGDWdNMXSU5DxzI0RQ/exec';
const STORAGE_KEY = 'mmk_keeper_session_v1';
const KEEPER_TOKEN = '7c91e4a2'; // Персональный ключ доступа Хозяйки кладбища (?k=7c91e4a2)

const GROUND_RADIUS = 23.5;
const MAX_SLOTS = 240;
const MAX_GHOSTS = 64;
const MAX_TREES = 28;
const MAX_BUSHES = 36;
const MAX_BIRDS = 12;
const MAX_CLOUDS = 18;

const SEED_MANAGERS = [
    { id: 'Абрамова Юлия', name: 'Абрамова Юлия', monumentsFact: 7, monumentsPlan: 7, avgCheckStone: 69473, fencesFact: 0, impFact: 0, rankPlace: 8, uncalledCount: 1 },
    { id: 'Алевская Наталья', name: 'Алевская Наталья', monumentsFact: 2, monumentsPlan: 7, avgCheckStone: 240772, fencesFact: 1, impFact: 0, rankPlace: 5, uncalledCount: 2 },
    { id: 'Воробьева Дарья', name: 'Воробьева Дарья', monumentsFact: 3, monumentsPlan: 7, avgCheckStone: 116390, fencesFact: 1, impFact: 0, rankPlace: 6, uncalledCount: 0 },
    { id: 'Златомрезова Ирина', name: 'Златомрезова Ирина', monumentsFact: 2, monumentsPlan: 7, avgCheckStone: 42350, fencesFact: 1, impFact: 0, rankPlace: 13, uncalledCount: 3 },
    { id: 'Зотова Вера', name: 'Зотова Вера', monumentsFact: 3, monumentsPlan: 7, avgCheckStone: 89051, fencesFact: 3, impFact: 3, rankPlace: 11, uncalledCount: 1 },
    { id: 'Кадошникова Полина', name: 'Кадошникова Полина', monumentsFact: 7, monumentsPlan: 7, avgCheckStone: 69560, fencesFact: 2, impFact: 2, rankPlace: 2, uncalledCount: 0 },
    { id: 'Кащенко Анастасия', name: 'Кащенко Анастасия', monumentsFact: 4, monumentsPlan: 7, avgCheckStone: 116335, fencesFact: 0, impFact: 1, rankPlace: 9, uncalledCount: 2 },
    { id: 'Корябина Надежда', name: 'Корябина Надежда', monumentsFact: 0, monumentsPlan: 7, avgCheckStone: 0, fencesFact: 0, impFact: 1, rankPlace: 14, uncalledCount: 4 },
    { id: 'Микаилова Елена', name: 'Микаилова Елена', monumentsFact: 7, monumentsPlan: 7, avgCheckStone: 43131, fencesFact: 0, impFact: 2, rankPlace: 7, uncalledCount: 2 },
    { id: 'Неклюдова Людмила', name: 'Неклюдова Людмила', monumentsFact: 7, monumentsPlan: 7, avgCheckStone: 62260, fencesFact: 1, impFact: 6, rankPlace: 3, uncalledCount: 0 },
    { id: 'Носкова Анжелика', name: 'Носкова Анжелика', monumentsFact: 3, monumentsPlan: 7, avgCheckStone: 56453, fencesFact: 0, impFact: 0, rankPlace: 12, uncalledCount: 1 },
    { id: 'Сафронова Елизавета', name: 'Сафронова Елизавета', monumentsFact: 0, monumentsPlan: 7, avgCheckStone: 0, fencesFact: 0, impFact: 1, rankPlace: 17, uncalledCount: 3 },
    { id: 'Травкина Анна', name: 'Травкина Анна', monumentsFact: 3, monumentsPlan: 7, avgCheckStone: 58140, fencesFact: 0, impFact: 2, rankPlace: 10, uncalledCount: 1 },
    { id: 'Черняева Владлена', name: 'Черняева Владлена', monumentsFact: 0, monumentsPlan: 7, avgCheckStone: 0, fencesFact: 0, impFact: 0, rankPlace: 16, uncalledCount: 2 },
    { id: 'Черняева Мария', name: 'Черняева Мария', monumentsFact: 9, monumentsPlan: 7, avgCheckStone: 86963, fencesFact: 3, impFact: 2, rankPlace: 1, uncalledCount: 0 },
    { id: 'Чеснокова Ирина', name: 'Чеснокова Ирина', monumentsFact: 0, monumentsPlan: 7, avgCheckStone: 0, fencesFact: 0, impFact: 1, rankPlace: 15, uncalledCount: 2 },
    { id: 'Юскина Алсу', name: 'Юскина Алсу', monumentsFact: 4, monumentsPlan: 7, avgCheckStone: 166102, fencesFact: 1, impFact: 4, rankPlace: 4, uncalledCount: 1 }
];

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
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') tryUnlock(); });
}

function hashSeed(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

function mulberry32(seed) {
    let a = seed >>> 0;
    return function() {
        a |= 0; a = a + 0x6D2B79F5 | 0;
        let t = Math.imul(a ^ a >>> 15, 1 | a);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
}

// === ТЕКСТУРЫ ===
function createGroundEdgeFadeTexture() {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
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
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    const rand = mulberry32(424242);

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

    for (let i = 0; i < 8500; i++) {
        const x = rand() * size;
        const y = rand() * size;
        const len = 3 + rand() * 7;
        const ang = (rand() - 0.5) * 1.15;
        const palette = ['#3d5e1d', '#4f7826', '#649131', '#7aa63c', '#314a17'];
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
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, size, size);
    const rand = mulberry32(withFlowers ? 70707 : 60606);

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

// Текстура шелковистых русых волос с тонкими прядями и естественным переливом
function createHairStrandTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    const rand = mulberry32(918273);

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

// Аккуратная текстура лица по фото: крупные серые глаза, аккуратные брови и лёгкая полуулыбка
function createKeeperFaceTexture(isBlinking = false) {
    const w = 512;
    const h = 256;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');

    // Ровный тёплый тон кожи
    ctx.fillStyle = '#f2d4c4';
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const eyeY = h * 0.53;
    const eyeOffX = 27;

    // Лёгкий естественный румянец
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

    // Увеличенные выразительные серые глаза и аккуратные русые брови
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

    // Спокойная тёплая полуулыбка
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

// Мягкая текстура облака для объёмных облачных гряд
function createCloudPuffTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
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
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 110;
sunLight.shadow.bias = -0.0005;
const dCam = 26;
sunLight.shadow.camera.left = -dCam;
sunLight.shadow.camera.right = dCam;
sunLight.shadow.camera.top = dCam;
sunLight.shadow.camera.bottom = -dCam;
scene.add(sunLight);

// Тёплый подсвет у трона Хозяйки
const throneGlowLight = new THREE.PointLight(0xffb74d, 1.35, 9.5);
throneGlowLight.position.set(0, 2.8, 1.4);
scene.add(throneGlowLight);

// Градиентное небо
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

// Остров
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

    // Ступенчатый круглый каменный подиум в центре
    const step1 = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.9, 0.16, 32), darkStoneMat);
    step1.position.y = 0.06;
    step1.receiveShadow = true;
    step1.castShadow = true;

    const step2 = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.3, 0.16, 32), trimStoneMat);
    step2.position.y = 0.22;
    step2.receiveShadow = true;
    step2.castShadow = true;

    // Бордовая ковровая дорожка вперёд от подиума
    const carpet = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.03, 3.6), velvetMat);
    carpet.position.set(0, 0.01, 2.6);
    carpet.receiveShadow = true;

    const carpetTrimL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.035, 3.6), goldMat);
    carpetTrimL.position.set(-0.56, 0.012, 2.6);
    const carpetTrimR = carpetTrimL.clone();
    carpetTrimR.position.x = 0.56;

    shrine.add(step1, step2, carpet, carpetTrimL, carpetTrimR);

    // Королевский трон на втором ярусе подиума (y = 0.30)
    const throne = new THREE.Group();
    throne.position.set(0, 0.30, -0.2);

    // Основание и сиденье трона
    const throneBase = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.52, 1.15), darkStoneMat);
    throneBase.position.set(0, 0.26, 0);
    throneBase.castShadow = true;
    throneBase.receiveShadow = true;

    const cushion = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.14, 0.92), velvetMat);
    cushion.position.set(0, 0.56, 0.04);
    cushion.castShadow = true;

    // Высокая готическая спинка трона
    const backSlab = new THREE.Mesh(new THREE.BoxGeometry(1.28, 2.15, 0.22), darkStoneMat);
    backSlab.position.set(0, 1.32, -0.45);
    backSlab.castShadow = true;

    const backVelvet = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.65, 0.06), velvetMat);
    backVelvet.position.set(0, 1.32, -0.33);

    // Остроконечный королевский фронтон спинки + золотой шпиль
    const gable = new THREE.Mesh(new THREE.ConeGeometry(0.76, 0.72, 4), trimStoneMat);
    gable.position.set(0, 2.72, -0.45);
    gable.rotation.y = Math.PI / 4;
    gable.castShadow = true;

    const spire = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), goldMat);
    spire.position.set(0, 3.12, -0.45);

    // Подлокотники и боковые колонны с золотыми навершиями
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
    // Верх подушки трона находится на y = 0.30 + 0.63 = 0.93, ставим фигурку на y = 0.985, чтобы сидела строго поверх подушки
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

    // 1. Сидячая часть брюк ровно на поверхности бархатной подушки
    const hipCurve = [
        new THREE.Vector2(0.001, 0.0),
        new THREE.Vector2(0.15,  0.015),
        new THREE.Vector2(0.17,  0.07),
        new THREE.Vector2(0.155, 0.13),
        new THREE.Vector2(0.001, 0.14)
    ];
    const pelvis = new THREE.Mesh(new THREE.LatheGeometry(hipCurve, 20), suitGreyMat);
    pelvis.scale.set(1.06, 1.0, 0.92);
    pelvis.position.set(0, 0.0, 0.04);
    pelvis.castShadow = true;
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
        thigh.castShadow = true;
        girl.add(thigh);
    });

    // 2. Дышащий торс в сером приталенном пиджаке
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
    jacket.castShadow = true;
    chestGroup.add(jacket);

    // Аккуратная белая вставка рубашки в вырезе пиджака (прилегает к груди, не торчит)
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

    // Пуговицы на пиджаке
    [0.14, 0.09].forEach(by => {
        const btnMesh = new THREE.Mesh(new THREE.SphereGeometry(0.010, 8, 8), goldMat);
        btnMesh.position.set(0, by, 0.126);
        chestGroup.add(btnMesh);
    });

    // Шея
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.052, 0.11, 14), skinMat);
    neck.position.set(0, 0.40, 0.0);
    chestGroup.add(shirtFront, lapelL, lapelR, collar, neck);

    // 3. Плавные изогнутые рукава пиджака и кисти рук
    [-1, 1].forEach(side => {
        const armCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(side * 0.16, 0.32, -0.01),
            new THREE.Vector3(side * 0.21, 0.21,  0.04),
            new THREE.Vector3(side * 0.19, 0.11,  0.14)
        ]);
        const sleeveGeo = new THREE.TubeGeometry(armCurve, 14, 0.042, 12, false);
        const sleeve = new THREE.Mesh(sleeveGeo, suitGreyMat);
        sleeve.castShadow = true;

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

    // 4. Брючины от колена вниз (свободно свисают перед троном) и белые кроссовки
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
            new THREE.Vector2(0.058,  0.0),
            new THREE.Vector2(0.001,  0.01)
        ];
        const trouserLeg = new THREE.Mesh(new THREE.LatheGeometry(calfProfile, 16), suitGreyMat);
        trouserLeg.position.set(0, 0, 0.01);
        trouserLeg.rotation.x = -0.05;
        trouserLeg.castShadow = true;

        const sneakerGroup = new THREE.Group();
        sneakerGroup.position.set(0, -0.325, 0.065);

        const upper = new THREE.Mesh(new THREE.BoxGeometry(0.094, 0.060, 0.135), whiteMat);
        upper.castShadow = true;

        const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.047, 14, 10), whiteMat);
        toeCap.scale.set(1.0, 0.62, 1.22);
        toeCap.position.set(0, -0.006, 0.065);
        toeCap.castShadow = true;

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

    // 5. Голова с текстурированным лицом и русой причёской с боковой прядью и чёлкой
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.66, -0.01);
    // 5. Более изящная голова с текстурированным лицом и единой плавной причёской
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.66, -0.01);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.195, 32, 24), faceMat);
    head.rotation.y = -Math.PI / 2;
    head.scale.set(0.88, 1.05, 0.94);
    head.castShadow = true;
    headGroup.add(head);

    // Аккуратный носик
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.010, 10, 10), skinMat);
    nose.scale.set(0.85, 0.72, 1.05);
    nose.position.set(0, -0.036, 0.181);
    headGroup.add(nose);

    // Цельный плавный объём каре с мягким контуром (без толстых прядей и лент поверх лица)
    const bobPts = [
        new THREE.Vector2(0.001,  0.225),
        new THREE.Vector2(0.125,  0.206),
        new THREE.Vector2(0.192,  0.132),
        new THREE.Vector2(0.204,  0.020),
        new THREE.Vector2(0.198, -0.105),
        new THREE.Vector2(0.178, -0.205),
        new THREE.Vector2(0.148, -0.238)
    ];
    const bobHairGeo = new THREE.LatheGeometry(bobPts, 32, Math.PI * 0.45, Math.PI * 1.10);
    const bobHair = new THREE.Mesh(bobHairGeo, hairMat);
    bobHair.scale.set(0.90, 1.0, 0.96);
    bobHair.position.set(0, 0.005, -0.016);
    bobHair.castShadow = true;
    headGroup.add(bobHair);

    // Верхняя макушка волос с лёгким косым пробором
    const hairCrownCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.201, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.44),
        hairMat
    );
    hairCrownCap.scale.set(0.89, 1.02, 0.95);
    hairCrownCap.position.set(0, 0.012, -0.008);
    hairCrownCap.rotation.z = -0.05;
    headGroup.add(hairCrownCap);

    // Аккуратная мягкая косая чёлка, прилегающая к лбу
    const bangsPts = [
        new THREE.Vector2(0.186,  0.165),
        new THREE.Vector2(0.195,  0.120),
        new THREE.Vector2(0.192,  0.082),
        new THREE.Vector2(0.182,  0.068)
    ];
    const bangsGeo = new THREE.LatheGeometry(bangsPts, 24, -Math.PI * 0.24, Math.PI * 0.50);
    const bangs = new THREE.Mesh(bangsGeo, hairMat);
    bangs.scale.set(0.89, 1.0, 0.95);
    bangs.position.set(0.008, 0.015, 0.004);
    bangs.rotation.z = -0.08;
    bangs.castShadow = true;
    headGroup.add(bangs);

    // Золотая корона Хозяйки кладбища на макушке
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

    // 4 каменных фонаря по углам площадки трона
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

// === СЛОТЫ ДЛЯ ВСЕХ ПАМЯТНИКОВ И СООРУЖЕНИЙ ОТДЕЛА ===
const slotsGroup = new THREE.Group();
scene.add(slotsGroup);

const tileGeo = new THREE.BoxGeometry(1.42, 0.05, 2.25);
const steleGeo = new THREE.BoxGeometry(0.82, 1.48, 0.18);
const pedGeo = new THREE.BoxGeometry(1.0, 0.2, 0.38);

const pedMat = new THREE.MeshStandardMaterial({ color: 0x455a64, roughness: 0.62, metalness: 0.18 });
const steleMat = new THREE.MeshStandardMaterial({ color: 0x90a4ae, roughness: 0.55, metalness: 0.2 });
const curbMat = new THREE.MeshStandardMaterial({ color: 0x78909c, roughness: 0.65 });
const soilMat = new THREE.MeshStandardMaterial({ color: 0x3e3531, roughness: 0.92 });
const tileMat = new THREE.MeshStandardMaterial({ color: 0x78909c, roughness: 0.72 });
const fenceMat = new THREE.MeshStandardMaterial({ color: 0x263238, metalness: 0.7, roughness: 0.38 });

function buildSlotObject() {
    const cell = new THREE.Group();

    const tile = new THREE.Mesh(tileGeo, tileMat);
    tile.position.y = -0.01;
    tile.receiveShadow = true;
    tile.visible = false;
    cell.add(tile);

    const mon = new THREE.Group();
    const ped = new THREE.Mesh(pedGeo, pedMat);
    ped.position.set(0, 0.1, -0.35);
    ped.castShadow = true;
    ped.receiveShadow = true;

    const stele = new THREE.Mesh(steleGeo, steleMat);
    stele.position.set(0, 0.2 + 0.74, -0.35);
    stele.castShadow = true;
    stele.receiveShadow = true;

    // Цветник перед стелой
    const fb = new THREE.Group();
    const bL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.14, 1.05), curbMat);
    bL.position.set(-0.42, 0.07, 0.34);
    const bR = bL.clone();
    bR.position.x = 0.42;
    const bF = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.14, 0.09), curbMat);
    bF.position.set(0, 0.07, 0.82);
    const soil = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.07, 0.96), soilMat);
    soil.position.set(0, 0.035, 0.34);
    fb.add(bL, bR, bF, soil);

    mon.add(ped, stele, fb);
    cell.add(mon);

    // Оградка
    const fence = new THREE.Group();
    const w = 1.44, d = 2.26, h = 0.56;
    const r1 = new THREE.Mesh(new THREE.BoxGeometry(w, 0.045, 0.045), fenceMat);
    r1.position.set(0, h, -d / 2);
    const r2 = r1.clone(); r2.position.z = d / 2;
    const r3 = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, d), fenceMat);
    r3.position.set(-w / 2, h, 0);
    const r4 = r3.clone(); r4.position.x = w / 2;
    fence.add(r1, r2, r3, r4);
    [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]].forEach(([px, pz]) => {
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, 0.05), fenceMat);
        p.position.set(px, h / 2, pz);
        fence.add(p);
    });
    fence.visible = false;
    cell.add(fence);

    cell.visible = false;
    slotsGroup.add(cell);
    return { cell, mon, stele, ped, tile, fence };
}

const slotPool = [];
for (let i = 0; i < MAX_SLOTS; i++) {
    slotPool.push(buildSlotObject());
}

// Генерация координат по всему острову с исключением центральной зоны трона (r >= 4.8) и ковровой дорожки
function generateDepartmentCoords(count) {
    const rand = mulberry32(20261203);
    const pts = [];
    const maxR = GROUND_RADIUS * 0.86;
    for (let i = 0; i < count; i++) {
        let best = { x: 6, z: 0 };
        for (let attempt = 0; attempt < 110; attempt++) {
            const ang = rand() * Math.PI * 2;
            const r = 4.9 + Math.sqrt(rand()) * (maxR - 4.9);
            const x = Math.cos(ang) * r;
            const z = Math.sin(ang) * r;

            // Не перекрываем ковровую дорожку спереди от трона
            if (z > 0.5 && z < 5.0 && Math.abs(x) < 1.35) continue;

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

// === ДЕКОРАТИВНЫЕ ДЕРЕВЬЯ И КУСТЫ (РАНДОМНО КАЖДЫЙ МЕСЯЦ) ===
const natureGroup = new THREE.Group();
scene.add(natureGroup);

const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3525, roughness: 0.92 });
const crownGreenMat = new THREE.MeshStandardMaterial({ color: 0x4d7c2b, roughness: 0.88 });
const crownOliveMat = new THREE.MeshStandardMaterial({ color: 0x678f37, roughness: 0.88 });
const bushGreenMat = new THREE.MeshStandardMaterial({ color: 0x5c8d32, roughness: 0.9 });

function createTreeObject(variantIndex) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 1.05, 8), trunkMat);
    trunk.position.y = 0.52;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    g.add(trunk);

    const mat = variantIndex % 2 === 0 ? crownGreenMat : crownOliveMat;
    if (variantIndex % 3 === 0) {
        // Коническая туя / ель
        const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.55, 10), mat);
        c1.position.y = 1.45;
        c1.castShadow = true;
        const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.52, 1.35, 10), mat);
        c2.position.y = 2.15;
        c2.castShadow = true;
        g.add(c1, c2);
    } else {
        // Лиственная крона из сглаженных сфер
        const mainCrown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 1), mat);
        mainCrown.scale.set(1.05, 0.92, 1.05);
        mainCrown.position.y = 1.58;
        mainCrown.castShadow = true;
        const sideCrown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.56, 1), mat);
        sideCrown.position.set(0.35, 1.38, 0.2);
        sideCrown.castShadow = true;
        g.add(mainCrown, sideCrown);
    }
    return g;
}

function createBushObject() {
    const g = new THREE.Group();
    const b1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.44, 1), bushGreenMat);
    b1.scale.set(1.15, 0.72, 1.05);
    b1.position.y = 0.26;
    b1.castShadow = true;
    b1.receiveShadow = true;

    const b2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.31, 1), bushGreenMat);
    b2.scale.set(1.05, 0.68, 1.0);
    b2.position.set(0.26, 0.2, 0.14);
    b2.castShadow = true;

    g.add(b1, b2);
    return g;
}

const treePool = [];
for (let i = 0; i < MAX_TREES; i++) {
    const mesh = createTreeObject(i);
    mesh.visible = false;
    natureGroup.add(mesh);
    treePool.push(mesh);
}

const bushPool = [];
for (let i = 0; i < MAX_BUSHES; i++) {
    const mesh = createBushObject();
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
    const rand = mulberry32(hashSeed('keeper_month_' + (sheetLabel || 'Ноябрь')));

    const isSafeSpot = (x, z, minObjDist, minCenterDist) => {
        if (Math.hypot(x, z) < minCenterDist) return false;
        // Оставляем свободной ковровую дорожку и обзор перед троном
        if (z > 0.2 && z < 6.2 && Math.abs(x) < 1.8) return false;
        if (Math.hypot(x, z) > GROUND_RADIUS * 0.9) return false;
        for (let i = 0; i < activeSlotCount; i++) {
            const pt = activeSlotCoords[i];
            if (Math.hypot(x - pt.x, z - pt.z) < minObjDist) return false;
        }
        return true;
    };

    const placedProps = [];

    // 1. Деревья (12..24 шт. в зависимости от месяца)
    const activeTrees = 12 + Math.floor(rand() * (MAX_TREES - 11));
    for (let i = 0; i < MAX_TREES; i++) {
        const tr = treePool[i];
        if (i < activeTrees) {
            let chosen = null;
            for (let attempt = 0; attempt < 90; attempt++) {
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

    // 2. Кусты (16..34 шт. в зависимости от месяца)
    const activeBushes = 16 + Math.floor(rand() * (MAX_BUSHES - 15));
    for (let i = 0; i < MAX_BUSHES; i++) {
        const bs = bushPool[i];
        if (i < activeBushes) {
            let chosen = null;
            for (let attempt = 0; attempt < 80; attempt++) {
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

    // 3. Птицы (5..12 шт., активнее появляются при нормальном/высоком выполнении плана)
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

    // 4. Облака (8..18 шт. высоко над участком)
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
const tuftGeo = new THREE.PlaneGeometry(0.65, 0.4);
tuftGeo.translate(0, 0.18, 0);
const tuftMat = new THREE.MeshStandardMaterial({
    map: createGrassTuftCardTexture(true),
    alphaTest: 0.35,
    side: THREE.DoubleSide,
    roughness: 0.9
});
const grassCount = 750;
const grassA = new THREE.InstancedMesh(tuftGeo, tuftMat, grassCount);
const grassB = new THREE.InstancedMesh(tuftGeo, tuftMat, grassCount);
{
    const rand = mulberry32(551199);
    const dummy = new THREE.Object3D();
    let placed = 0;
    for (let attempt = 0; attempt < 2600 && placed < grassCount; attempt++) {
        const ang = rand() * Math.PI * 2;
        const r = 3.2 + Math.sqrt(rand()) * (GROUND_RADIUS * 0.9 - 3.2);
        const x = Math.cos(ang) * r;
        const z = Math.sin(ang) * r;
        if (z > 0.4 && z < 4.7 && Math.abs(x) < 0.85) continue;

        const rotY = rand() * Math.PI * 2;
        const sc = 0.65 + rand() * 0.75;
        dummy.position.set(x, -0.04, z);
        dummy.rotation.set(0, rotY, 0);
        dummy.scale.set(sc, sc, sc);
        dummy.updateMatrix();
        grassA.setMatrixAt(placed, dummy.matrix);

        dummy.rotation.set(0, rotY + Math.PI / 2, 0);
        dummy.updateMatrix();
        grassB.setMatrixAt(placed, dummy.matrix);
        placed++;
    }
    grassA.count = placed;
    grassB.count = placed;
    grassA.instanceMatrix.needsUpdate = true;
    grassB.instanceMatrix.needsUpdate = true;
    scene.add(grassA, grassB);
}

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
        new THREE.Vector2(0.11,  0.74),
        new THREE.Vector2(0.19,  0.67),
        new THREE.Vector2(0.23,  0.56),
        new THREE.Vector2(0.22,  0.43),
        new THREE.Vector2(0.25,  0.28),
        new THREE.Vector2(0.30,  0.14),
        new THREE.Vector2(0.34,  0.04)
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

    // Собираем индивидуальные карточки объектов всех менеджеров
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

    const visibleItems = Math.min(MAX_SLOTS, items.length);
    for (let i = 0; i < MAX_SLOTS; i++) {
        const sl = slotPool[i];
        if (i < visibleItems) {
            const it = items[i];
            const pt = deptCoords[i];
            sl.cell.visible = true;
            sl.cell.position.set(pt.x, 0, pt.z);
            sl.mon.visible = it.hasMon;
            sl.fence.visible = it.hasFence;
            sl.tile.visible = it.hasImp;

            if (it.hasMon) {
                sl.stele.scale.set(it.scaleFactor, it.scaleFactor, it.scaleFactor);
                sl.stele.position.y = 0.2 + (1.48 * it.scaleFactor) / 2;
                sl.ped.scale.set(it.scaleFactor, 1, it.scaleFactor);
            }
        } else {
            sl.cell.visible = false;
        }
    }

    // Призраки всех непрозвоненных душ отдела
    const rand = mulberry32(998877);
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

    // Обновление HUD-карточки и атмосферы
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
}

// === ИНТЕРФЕЙС И ЗАГРУЗКА МЕСЯЦЕВ ===
const toastEl = document.getElementById('toast');
function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.style.display = 'block';
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(() => { toastEl.style.display = 'none'; }, 3000);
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
    if (active && availableSheets.includes(active)) sheetSelect.value = active;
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

document.getElementById('hide-all-btn').addEventListener('click', () => document.body.classList.add('hud-hidden'));
document.getElementById('restore-ui-btn').addEventListener('click', () => document.body.classList.remove('hud-hidden'));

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

    // Лёгкое живое движение Хозяйки кладбища на троне (покачивание ногами, дыхание, моргание и повороты головы)
    keeperRig.leftLegPivot.rotation.x = Math.sin(tick * 2.2) * 0.15;
    keeperRig.rightLegPivot.rotation.x = Math.sin(tick * 2.2 + Math.PI) * 0.15;
    keeperRig.chestGroup.position.y = 0.12 + Math.sin(tick * 2.6) * 0.006;
    // Периодическое естественное моргание каждые ~4 секунды
    const blinkCycle = (tick * 0.32) % 1.0;
    const isBlinking = blinkCycle > 0.955;
    const targetFaceTex = isBlinking ? keeperRig.faceBlinkTex : keeperRig.faceOpenTex;
    if (keeperRig.faceMat.map !== targetFaceTex) {
        keeperRig.faceMat.map = targetFaceTex;
        keeperRig.faceMat.needsUpdate = true;
    }

    // Полёт стайки птиц в небе над владениями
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

    // Плавный дрейф облаков высоко над сценой
    cloudPool.forEach(cp => {
        if (!cp.active) return;
        const cx = cp.baseX + Math.sin(tick * cp.driftSpeed + cp.phase) * cp.driftAmp;
        const cz = cp.baseZ + Math.cos(tick * cp.driftSpeed * 0.7 + cp.phase) * (cp.driftAmp * 0.6);
        cp.sprite.position.set(cx, cp.baseY, cz);
        cp.mat.opacity = cp.baseOpacity * (0.88 + Math.sin(tick * 1.3 + cp.phase) * 0.12);
    });

    // Полёт призраков непрозвоненных душ всего отдела в пределах острова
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