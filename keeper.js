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

    // === МАЛЕНЬКАЯ ДЕВОЧКА С ЧЁЛКОЙ — САМА ХОЗЯЙКА КЛАДБИЩА (в сером брючном костюмчике и белых кроссовках) ===
    const girl = new THREE.Group();
    girl.position.set(0, 0.65, 0.22);

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf7dfd4, roughness: 0.65 });
    const suitGreyMat = new THREE.MeshStandardMaterial({ color: 0x5c6470, roughness: 0.72, metalness: 0.06 });
    const suitDarkGreyMat = new THREE.MeshStandardMaterial({ color: 0x434a54, roughness: 0.75 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
    const sneakerSoleMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x9e7b56, roughness: 0.66 });
    const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const eyeGirlMat = new THREE.MeshBasicMaterial({ color: 0x2b2118 });
    const blushMat = new THREE.MeshBasicMaterial({ color: 0xf48fb1, transparent: true, opacity: 0.45 });

    // Сидячая часть серых брючек на подушке трона (бёдра)
    const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.13, 0.30), suitGreyMat);
    pelvis.position.set(0, 0.07, 0.06);
    pelvis.castShadow = true;

    [-0.095, 0.095].forEach(tx => {
        const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.062, 0.28, 12), suitGreyMat);
        thigh.rotation.x = Math.PI / 2;
        thigh.position.set(tx, 0.07, 0.16);
        thigh.castShadow = true;
        girl.add(thigh);
    });

    // Серый пиджачок-жакет
    const jacket = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.175, 0.36, 14), suitGreyMat);
    jacket.position.set(0, 0.29, -0.02);
    jacket.castShadow = true;

    // Белая рубашка/топ под пиджаком (V-вырез спереди) и воротничок
    const shirtFront = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.24, 0.04), whiteMat);
    shirtFront.position.set(0, 0.34, 0.105);

    const lapelL = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.22, 0.03), suitDarkGreyMat);
    lapelL.position.set(-0.055, 0.35, 0.115);
    lapelL.rotation.z = -0.18;
    const lapelR = lapelL.clone();
    lapelR.position.x = 0.055;
    lapelR.rotation.z = 0.18;

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.024, 8, 16), whiteMat);
    collar.rotation.x = Math.PI / 2 + 0.15;
    collar.position.set(0, 0.47, -0.01);

    // Рукава серого пиджака и кисти рук
    [-0.20, 0.20].forEach(ax => {
        const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), suitGreyMat);
        shoulder.position.set(ax, 0.41, -0.02);

        const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.046, 0.24, 10), suitGreyMat);
        sleeve.position.set(ax * 1.12, 0.28, 0.06);
        sleeve.rotation.x = -0.62;
        sleeve.rotation.z = ax > 0 ? -0.22 : 0.22;
        sleeve.castShadow = true;

        const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.047, 0.025, 10), whiteMat);
        cuff.position.set(ax * 1.18, 0.18, 0.13);
        cuff.rotation.x = -0.62;

        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), skinMat);
        hand.position.set(ax * 1.20, 0.15, 0.16);

        girl.add(shoulder, sleeve, cuff, hand);
    });

    // Брючины от колена вниз и белые кроссовки на ногах (чётко перед краем подушки трона)
    const leftLegPivot = new THREE.Group();
    leftLegPivot.position.set(-0.095, 0.07, 0.30);
    const rightLegPivot = new THREE.Group();
    rightLegPivot.position.set(0.095, 0.07, 0.30);

    [leftLegPivot, rightLegPivot].forEach(lp => {
        const trouserLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.054, 0.32, 12), suitGreyMat);
        trouserLeg.position.set(0, -0.15, 0.02);
        trouserLeg.rotation.x = -0.08;
        trouserLeg.castShadow = true;

        // Белый кроссовок (верх, носок и рельефная подошва)
        const sneakerBody = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.068, 0.18), whiteMat);
        sneakerBody.position.set(0, -0.32, 0.07);
        sneakerBody.castShadow = true;

        const sneakerToe = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), whiteMat);
        sneakerToe.scale.set(1.0, 0.65, 1.1);
        sneakerToe.position.set(0, -0.325, 0.15);

        const sneakerSole = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.022, 0.20), sneakerSoleMat);
        sneakerSole.position.set(0, -0.355, 0.08);

        lp.add(trouserLeg, sneakerBody, sneakerToe, sneakerSole);
    });
    girl.add(pelvis, jacket, shirtFront, lapelL, lapelR, collar, leftLegPivot, rightLegPivot);

    // Голова и выразительная русая причёска с прямой густой чёлкой
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.68, -0.01);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.215, 22, 20), skinMat);
    head.castShadow = true;
    headGroup.add(head);

    // Основная шапка русых волос (каре, закрывающее затылок и бока)
    const hairBack = new THREE.Mesh(
        new THREE.SphereGeometry(0.232, 22, 20, 0, Math.PI * 2, 0, Math.PI * 0.68),
        hairMat
    );
    hairBack.rotation.x = -0.22;
    hairBack.position.set(0, 0.015, -0.02);
    headGroup.add(hairBack);

    // Боковые пряди каре
    [-0.188, 0.188].forEach(hx => {
        const sideLock = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.07, 0.33, 10), hairMat);
        sideLock.position.set(hx, -0.06, 0.02);
        sideLock.rotation.z = hx > 0 ? -0.12 : 0.12;
        headGroup.add(sideLock);
    });

    // Густая прямая чёлка на лбу
    const bangsMain = new THREE.Mesh(
        new THREE.CylinderGeometry(0.215, 0.222, 0.105, 18, 1, false, -Math.PI * 0.38, Math.PI * 0.76),
        hairMat
    );
    bangsMain.position.set(0, 0.095, 0.018);
    bangsMain.rotation.x = 0.08;
    headGroup.add(bangsMain);

    // Отдельные прядки чёлки для живого силуэта
    for (let b = -3; b <= 3; b++) {
        const strand = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.088, 0.035), hairMat);
        const ang = b * 0.19;
        strand.position.set(Math.sin(ang) * 0.198, 0.076, Math.cos(ang) * 0.198);
        strand.rotation.y = ang;
        strand.rotation.x = -0.12;
        headGroup.add(strand);
    }

    // Большие выразительные глаза с бликами и лёгкий румянец
    const scleraGeo = new THREE.SphereGeometry(0.044, 14, 14);
    const irisGeo = new THREE.SphereGeometry(0.033, 14, 14);
    const glintGeo = new THREE.SphereGeometry(0.011, 8, 8);

    [-0.074, 0.074].forEach(ex => {
        const sclera = new THREE.Mesh(scleraGeo, eyeWhiteMat);
        sclera.scale.set(1.0, 1.12, 0.75);
        sclera.position.set(ex, -0.012, 0.192);

        const iris = new THREE.Mesh(irisGeo, eyeGirlMat);
        iris.scale.set(1.0, 1.12, 0.8);
        iris.position.set(ex * 0.98, -0.014, 0.205);

        const glint = new THREE.Mesh(glintGeo, eyeWhiteMat);
        glint.position.set(ex - 0.011, 0.001, 0.226);

        headGroup.add(sclera, iris, glint);
    });

    const cheekGeo = new THREE.CircleGeometry(0.03, 12);
    const cheekL = new THREE.Mesh(cheekGeo, blushMat);
    cheekL.position.set(-0.115, -0.055, 0.184);
    cheekL.rotation.y = -0.48;
    const cheekR = new THREE.Mesh(cheekGeo, blushMat);
    cheekR.position.set(0.115, -0.055, 0.184);
    cheekR.rotation.y = 0.48;

    // Маленькая золотая корона Хозяйки кладбища на макушке
    const crownGroup = new THREE.Group();
    crownGroup.position.set(0, 0.225, 0.01);
    const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.045, 12), goldMat);
    crownGroup.add(crownBase);
    for (let c = 0; c < 5; c++) {
        const ca = (c / 5) * Math.PI * 2;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.055, 6), goldMat);
        spike.position.set(Math.cos(ca) * 0.075, 0.045, Math.sin(ca) * 0.075);
        crownGroup.add(spike);
    }

    headGroup.add(eyeL, eyeR, cheekL, cheekR, crownGroup);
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
    return { headGroup, leftLegPivot, rightLegPivot };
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

    // Лёгкое живое движение Хозяйки кладбища на троне (покачивание ногами и головой)
    keeperRig.leftLegPivot.rotation.x = Math.sin(tick * 2.2) * 0.16;
    keeperRig.rightLegPivot.rotation.x = Math.sin(tick * 2.2 + Math.PI) * 0.16;
    keeperRig.headGroup.rotation.y = Math.sin(tick * 0.9) * 0.14;
    keeperRig.headGroup.rotation.z = Math.sin(tick * 1.1) * 0.04;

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