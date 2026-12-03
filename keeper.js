import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbz6qz3lzq61SHy7TmMYMdHf5NsSM-Kg3dCiaLy_H6ZkXrsCQCMrxGDWdNMXSU5DxzI0RQ/exec';
const STORAGE_KEY = 'mmk_keeper_session_v1';
const KEEPER_TOKEN = '7c91e4a2'; // Персональный ключ доступа Хозяйки кладбища (?k=7c91e4a2)

const GROUND_RADIUS = 23.5;
const MAX_SLOTS = 240;
const MAX_GHOSTS = 64;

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
    baseGrad.addColorStop(0, '#8a6948');
    baseGrad.addColorStop(0.45, '#a8845e');
    baseGrad.addColorStop(1, '#7c5d3f');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, size, size);

    const shades = ['#6e5034', '#876646', '#9e7b56', '#b8946c', '#c7a47c', '#78593b'];
    for (let i = 0; i < 650; i++) {
        const x = rand() * size;
        const drift = (rand() - 0.5) * 8;
        ctx.strokeStyle = shades[Math.floor(rand() * shades.length)];
        ctx.globalAlpha = 0.35 + rand() * 0.45;
        ctx.lineWidth = 0.8 + rand() * 1.4;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.quadraticCurveTo(x + drift, size * 0.5, x - drift * 0.5, size);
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

    // === МАЛЕНЬКАЯ ДЕВОЧКА С ЧЁЛКОЙ — ХОЗЯЙКА КЛАДБИЩА (детализированная процедурная модель) ===
    const girl = new THREE.Group();
    girl.position.set(0, 0.65, 0.22);

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf6dcd0, roughness: 0.62 });
    const suitGreyMat = new THREE.MeshStandardMaterial({ color: 0x5d6673, roughness: 0.68, metalness: 0.05 });
    const suitDarkGreyMat = new THREE.MeshStandardMaterial({ color: 0x424954, roughness: 0.72 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
    const sneakerSoleMat = new THREE.MeshStandardMaterial({ color: 0xdbe3ec, roughness: 0.62 });
    const laceMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.7 });
    const hairTex = createHairStrandTexture();
    const hairMat = new THREE.MeshStandardMaterial({
        map: hairTex,
        color: 0xd9c2a6,
        roughness: 0.48,
        metalness: 0.08
    });
    const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const eyeIrisMat = new THREE.MeshBasicMaterial({ color: 0x6b7c8c });
    const eyePupilMat = new THREE.MeshBasicMaterial({ color: 0x14100d });
    const lashMat = new THREE.MeshBasicMaterial({ color: 0x2b1e16 });
    const blushMat = new THREE.MeshBasicMaterial({ color: 0xf28b9c, transparent: true, opacity: 0.36 });

    // 1. Сидячая часть брюк с плавными бёдрами (без острых углов коробки)
    const hipCurve = [
        new THREE.Vector2(0.001, 0.0),
        new THREE.Vector2(0.15,  0.02),
        new THREE.Vector2(0.175, 0.07),
        new THREE.Vector2(0.16,  0.13),
        new THREE.Vector2(0.001, 0.14)
    ];
    const pelvis = new THREE.Mesh(new THREE.LatheGeometry(hipCurve, 20), suitGreyMat);
    pelvis.scale.set(1.08, 1.0, 0.92);
    pelvis.position.set(0, 0.0, 0.05);
    pelvis.castShadow = true;
    girl.add(pelvis);

    [-0.095, 0.095].forEach(tx => {
        const thighProfile = [
            new THREE.Vector2(0.001, 0.0),
            new THREE.Vector2(0.074, 0.03),
            new THREE.Vector2(0.068, 0.16),
            new THREE.Vector2(0.062, 0.27),
            new THREE.Vector2(0.001, 0.29)
        ];
        const thigh = new THREE.Mesh(new THREE.LatheGeometry(thighProfile, 16), suitGreyMat);
        thigh.rotation.x = Math.PI / 2;
        thigh.position.set(tx, 0.072, 0.04);
        thigh.castShadow = true;
        girl.add(thigh);
    });

    // 2. Дышащий торс в сером приталенном пиджаке (LatheGeometry для плавного силуэта)
    const chestGroup = new THREE.Group();
    chestGroup.position.set(0, 0.12, -0.02);

    const torsoPts = [
        new THREE.Vector2(0.001, 0.0),
        new THREE.Vector2(0.165, 0.02),
        new THREE.Vector2(0.145, 0.14),
        new THREE.Vector2(0.155, 0.26),
        new THREE.Vector2(0.135, 0.34),
        new THREE.Vector2(0.058, 0.37),
        new THREE.Vector2(0.001, 0.38)
    ];
    const jacket = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 24), suitGreyMat);
    jacket.scale.set(1.12, 1.0, 0.82);
    jacket.castShadow = true;
    chestGroup.add(jacket);

    // Полы пиджака снизу
    [-0.075, 0.075].forEach(fx => {
        const flap = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.11, 0.04), suitDarkGreyMat);
        flap.position.set(fx, 0.05, 0.12);
        flap.rotation.x = -0.15;
        flap.rotation.z = fx > 0 ? 0.06 : -0.06;
        chestGroup.add(flap);
    });

    // Белая блузка/рубашка с V-вырезом и отложным воротничком
    const shirtV = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.22, 4), whiteMat);
    shirtV.rotation.x = Math.PI;
    shirtV.rotation.y = Math.PI / 4;
    shirtV.scale.set(1.0, 1.0, 0.35);
    shirtV.position.set(0, 0.26, 0.122);

    const lapelL = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.21, 0.024), suitDarkGreyMat);
    lapelL.position.set(-0.048, 0.25, 0.128);
    lapelL.rotation.z = -0.22;
    lapelL.rotation.y = -0.18;
    const lapelR = lapelL.clone();
    lapelR.position.x = 0.048;
    lapelR.rotation.z = 0.22;
    lapelR.rotation.y = 0.18;

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.018, 10, 18), whiteMat);
    collar.rotation.x = Math.PI / 2 + 0.2;
    collar.position.set(0, 0.365, 0.005);

    // Аккуратные пуговицы на пиджаке
    [0.14, 0.09].forEach(by => {
        const btnMesh = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), goldMat);
        btnMesh.position.set(0, by, 0.136);
        chestGroup.add(btnMesh);
    });

    // Изящная шея
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.054, 0.11, 14), skinMat);
    neck.position.set(0, 0.40, 0.0);
    chestGroup.add(shirtV, lapelL, lapelR, collar, neck);

    // 3. Плавные изогнутые рукава пиджака и кисти рук (TubeGeometry)
    [-1, 1].forEach(side => {
        const armCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(side * 0.165, 0.32, -0.01),
            new THREE.Vector3(side * 0.215, 0.21,  0.04),
            new THREE.Vector3(side * 0.195, 0.11,  0.14)
        ]);
        const sleeveGeo = new THREE.TubeGeometry(armCurve, 14, 0.044, 12, false);
        const sleeve = new THREE.Mesh(sleeveGeo, suitGreyMat);
        sleeve.castShadow = true;

        const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 12), suitGreyMat);
        shoulderCap.position.set(side * 0.162, 0.32, -0.01);

        const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.022, 12), whiteMat);
        cuff.position.set(side * 0.195, 0.11, 0.14);
        cuff.rotation.x = 0.72;

        const palm = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 12), skinMat);
        palm.scale.set(0.85, 0.75, 1.25);
        palm.position.set(side * 0.19, 0.085, 0.175);

        chestGroup.add(sleeve, shoulderCap, cuff, palm);
    });
    girl.add(chestGroup);

    // 4. Брючины от колена вниз и детализированные белые кроссовки
    const leftLegPivot = new THREE.Group();
    leftLegPivot.position.set(-0.095, 0.072, 0.30);
    const rightLegPivot = new THREE.Group();
    rightLegPivot.position.set(0.095, 0.072, 0.30);

    [leftLegPivot, rightLegPivot].forEach(lp => {
        const knee = new THREE.Mesh(new THREE.SphereGeometry(0.059, 12, 12), suitGreyMat);
        knee.position.set(0, 0, 0);

        const calfProfile = [
            new THREE.Vector2(0.001, -0.31),
            new THREE.Vector2(0.050, -0.30),
            new THREE.Vector2(0.056, -0.15),
            new THREE.Vector2(0.060,  0.0),
            new THREE.Vector2(0.001,  0.01)
        ];
        const trouserLeg = new THREE.Mesh(new THREE.LatheGeometry(calfProfile, 16), suitGreyMat);
        trouserLeg.position.set(0, 0, 0.01);
        trouserLeg.rotation.x = -0.06;
        trouserLeg.castShadow = true;

        // Белый кроссовок: обтекаемый верх, мысок, язычок, шнурки и подошва
        const sneakerGroup = new THREE.Group();
        sneakerGroup.position.set(0, -0.325, 0.065);

        const upper = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.062, 0.14), whiteMat);
        upper.castShadow = true;

        const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.048, 14, 10), whiteMat);
        toeCap.scale.set(1.0, 0.62, 1.22);
        toeCap.position.set(0, -0.006, 0.068);
        toeCap.castShadow = true;

        const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.045, 0.025), whiteMat);
        tongue.position.set(0, 0.032, 0.022);
        tongue.rotation.x = -0.35;

        const sole = new THREE.Mesh(new THREE.BoxGeometry(0.104, 0.022, 0.195), sneakerSoleMat);
        sole.position.set(0, -0.034, 0.025);

        sneakerGroup.add(upper, toeCap, tongue, sole);

        [0.028, 0.048, 0.068].forEach(lz => {
            const lace = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.008, 0.01), laceMat);
            lace.position.set(0, 0.031, lz);
            sneakerGroup.add(lace);
        });

        lp.add(knee, trouserLeg, sneakerGroup);
    });
    girl.add(leftLegPivot, rightLegPivot);

    // 5. Голова, мимика и живые русые пряди волос (TubeGeometry)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.66, -0.01);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.205, 28, 24), skinMat);
    head.scale.set(0.98, 1.03, 0.96);
    head.castShadow = true;
    headGroup.add(head);

    // Базовый объём русых волос (внутренняя шапочка, чтобы не просвечивала кожа)
    const hairInnerCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.214, 24, 20, 0, Math.PI * 2, 0, Math.PI * 0.66),
        hairMat
    );
    hairInnerCap.rotation.x = -0.24;
    hairInnerCap.position.set(0, 0.012, -0.016);
    headGroup.add(hairInnerCap);

    // Объёмные изогнутые локоны по затылку и бокам (каре с мягким подкручиванием внутрь)
    const totalStrands = 26;
    for (let s = 0; s < totalStrands; s++) {
        const t = s / (totalStrands - 1);
        // От правого виска через затылок к левому виску
        const az = THREE.MathUtils.lerp(Math.PI * 0.36, Math.PI * 1.64, t);
        const sideFactor = Math.abs(Math.sin(az));
        const lenDrop = 0.25 + sideFactor * 0.06 + Math.sin(s * 2.3) * 0.02;

        const rTop = 0.035;
        const rMid = 0.228;
        const rBot = 0.212;

        const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(Math.sin(az) * rTop, 0.212, Math.cos(az) * rTop - 0.01),
            new THREE.Vector3(Math.sin(az) * (rMid * 0.75), 0.155, Math.cos(az) * (rMid * 0.75) - 0.01),
            new THREE.Vector3(Math.sin(az) * rMid, 0.01, Math.cos(az) * rMid - 0.015),
            new THREE.Vector3(Math.sin(az) * rBot, -lenDrop, Math.cos(az) * rBot - 0.005)
        ]);
        const radius = 0.024 + (s % 3) * 0.004;
        const strandGeo = new THREE.TubeGeometry(curve, 14, radius, 8, false);
        const strandMesh = new THREE.Mesh(strandGeo, hairMat);
        strandMesh.castShadow = true;
        headGroup.add(strandMesh);
    }

    // Многослойная естественная русая чёлка из 13 тонких изогнутых прядок
    const bangsCount = 13;
    for (let b = 0; b < bangsCount; b++) {
        const u = (b / (bangsCount - 1)) * 2 - 1; // от -1 до +1
        const az = u * 0.88;
        const tipY = 0.042 + Math.abs(u) * 0.018 + Math.sin(b * 2.7) * 0.012;
        const bangCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(Math.sin(az) * 0.04, 0.21, Math.cos(az) * 0.04 + 0.02),
            new THREE.Vector3(Math.sin(az) * 0.175, 0.155, Math.cos(az) * 0.175 + 0.022),
            new THREE.Vector3(Math.sin(az) * 0.206, tipY, Math.cos(az) * 0.206 + 0.014)
        ]);
        const bangGeo = new THREE.TubeGeometry(bangCurve, 10, 0.017 + (b % 2) * 0.004, 7, false);
        const bangMesh = new THREE.Mesh(bangGeo, hairMat);
        bangMesh.castShadow = true;
        headGroup.add(bangMesh);
    }

    // Большие выразительные глаза с радужкой, зрачком, двойным бликом, ресничками и веками для моргания
    const scleraGeo = new THREE.SphereGeometry(0.043, 16, 16);
    const irisGeo = new THREE.SphereGeometry(0.032, 16, 16);
    const pupilGeo = new THREE.SphereGeometry(0.018, 12, 12);
    const glintBigGeo = new THREE.SphereGeometry(0.0095, 8, 8);
    const glintSmallGeo = new THREE.SphereGeometry(0.005, 8, 8);
    const eyelidGeo = new THREE.SphereGeometry(0.0455, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55);

    const eyelids = [];
    [-1, 1].forEach(side => {
        const ex = side * 0.072;
        const eyeHolder = new THREE.Group();
        eyeHolder.position.set(ex, -0.014, 0.184);

        const sclera = new THREE.Mesh(scleraGeo, eyeWhiteMat);
        sclera.scale.set(1.02, 1.14, 0.72);

        const iris = new THREE.Mesh(irisGeo, eyeIrisMat);
        iris.scale.set(1.0, 1.12, 0.75);
        iris.position.set(-side * 0.002, -0.002, 0.012);

        const pupil = new THREE.Mesh(pupilGeo, eyePupilMat);
        pupil.scale.set(1.0, 1.1, 0.75);
        pupil.position.set(-side * 0.002, -0.002, 0.024);

        const glint1 = new THREE.Mesh(glintBigGeo, eyeWhiteMat);
        glint1.position.set(-0.011, 0.011, 0.032);

        const glint2 = new THREE.Mesh(glintSmallGeo, eyeWhiteMat);
        glint2.position.set(0.010, -0.009, 0.032);

        // Верхняя ресничная дуга
        const lash = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.0045, 6, 14, Math.PI * 0.85), lashMat);
        lash.rotation.z = Math.PI * 0.075;
        lash.position.set(0, 0.004, 0.016);

        // Подвижное веко для моргания
        const eyelid = new THREE.Mesh(eyelidGeo, skinMat);
        eyelid.scale.set(1.04, 1.15, 0.78);
        eyelid.rotation.x = -Math.PI * 0.52; // в открытом состоянии поднято вверх
        eyelids.push(eyelid);

        eyeHolder.add(sclera, iris, pupil, glint1, glint2, lash, eyelid);
        headGroup.add(eyeHolder);

        // Аккуратная русая бровка
        const brow = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.009, 0.012), lashMat);
        brow.position.set(ex, 0.044, 0.188);
        brow.rotation.z = -side * 0.1;
        brow.rotation.y = side * 0.32;
        headGroup.add(brow);
    });

    // Аккуратный маленький носик и лёгкая улыбка
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 10), skinMat);
    nose.scale.set(0.95, 0.8, 1.15);
    nose.position.set(0, -0.042, 0.203);

    const smile = new THREE.Mesh(
        new THREE.TorusGeometry(0.024, 0.004, 6, 12, Math.PI * 0.72),
        new THREE.MeshBasicMaterial({ color: 0xc96b6b })
    );
    smile.rotation.z = Math.PI * 1.14;
    smile.position.set(0, -0.072, 0.193);

    const cheekGeo = new THREE.CircleGeometry(0.028, 14);
    const cheekL = new THREE.Mesh(cheekGeo, blushMat);
    cheekL.position.set(-0.112, -0.054, 0.174);
    cheekL.rotation.y = -0.48;
    const cheekR = new THREE.Mesh(cheekGeo, blushMat);
    cheekR.position.set(0.112, -0.054, 0.174);
    cheekR.rotation.y = 0.48;

    // Золотая корона Хозяйки кладбища на макушке
    const crownGroup = new THREE.Group();
    crownGroup.position.set(0, 0.222, 0.005);
    const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.072, 0.042, 14), goldMat);
    crownGroup.add(crownBase);
    for (let c = 0; c < 5; c++) {
        const ca = (c / 5) * Math.PI * 2;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.052, 6), goldMat);
        spike.position.set(Math.cos(ca) * 0.072, 0.042, Math.sin(ca) * 0.072);
        crownGroup.add(spike);
    }

    headGroup.add(nose, smile, cheekL, cheekR, crownGroup);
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
    return { headGroup, chestGroup, leftLegPivot, rightLegPivot, eyelids };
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
    keeperRig.headGroup.rotation.y = Math.sin(tick * 0.85) * 0.15;
    keeperRig.headGroup.rotation.z = Math.sin(tick * 1.1) * 0.04;

    // Периодическое естественное моргание веками каждые ~4 секунды
    const blinkCycle = (tick * 0.32) % 1.0;
    const blinkAmount = blinkCycle > 0.94 ? Math.sin(((blinkCycle - 0.94) / 0.06) * Math.PI) : 0;
    const lidRotX = THREE.MathUtils.lerp(-Math.PI * 0.52, 0.05, blinkAmount);
    keeperRig.eyelids.forEach(lid => { lid.rotation.x = lidRotX; });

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