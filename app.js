import * as THREE from 'three';
        import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

        const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbz6qz3lzq61SHy7TmMYMdHf5NsSM-Kg3dCiaLy_H6ZkXrsCQCMrxGDWdNMXSU5DxzI0RQ/exec';
        const PROFILE_STORAGE_KEY = 'rating_3d_game_profiles_v1';
        const MAX_SLOTS = 50;
        const GROUND_RADIUS = 15.5;

        const IDEAL_MANAGER = {
            id: 'Идеальный менеджер',
            name: 'Идеальный менеджер',
            nick: 'Витрина полного декора',
            avatar: '',
            monumentsFact: 7,
            monumentsPlan: 7,
            monumentRank: 1,
            avgCheckStone: 145000,
            fencesFact: 3,
            fencesPlan: 3,
            impFact: 4,
            impPlan: 15,
            totalAmount: 1015000,
            penalties: 0,
            rankPlace: 1,
            coins: 150,
            isIdealDemo: true
        };

        const SEED_MANAGERS = [
            { id: 'Абрамова Юлия', name: 'Абрамова Юлия', monumentsFact: 7, monumentsPlan: 7, monumentRank: 3, avgCheckStone: 69473, fencesFact: 0, fencesPlan: 3, impFact: 0, impPlan: 15, totalAmount: 486311, penalties: 1, rankPlace: 8, coins: 62 },
            { id: 'Алевская Наталья', name: 'Алевская Наталья', monumentsFact: 2, monumentsPlan: 7, monumentRank: 12, avgCheckStone: 240772, fencesFact: 1, fencesPlan: 3, impFact: 0, impPlan: 15, totalAmount: 523144, penalties: 0, rankPlace: 5, coins: 67 },
            { id: 'Воробьева Дарья', name: 'Воробьева Дарья', monumentsFact: 3, monumentsPlan: 7, monumentRank: 8, avgCheckStone: 116390, fencesFact: 1, fencesPlan: 3, impFact: 0, impPlan: 15, totalAmount: 383324, penalties: 5, rankPlace: 6, coins: 64 },
            { id: 'Златомрезова Ирина', name: 'Златомрезова Ирина', monumentsFact: 2, monumentsPlan: 7, monumentRank: 13, avgCheckStone: 42350, fencesFact: 1, fencesPlan: 3, impFact: 0, impPlan: 15, totalAmount: 127900, penalties: 5, rankPlace: 13, coins: 47 },
            { id: 'Зотова Вера', name: 'Зотова Вера', monumentsFact: 3, monumentsPlan: 7, monumentRank: 9, avgCheckStone: 89051, fencesFact: 3, fencesPlan: 3, impFact: 3, impPlan: 15, totalAmount: 496843, penalties: 18, rankPlace: 11, coins: 56 },
            { id: 'Кадошникова Полина', name: 'Кадошникова Полина', monumentsFact: 7, monumentsPlan: 7, monumentRank: 2, avgCheckStone: 69560, fencesFact: 2, fencesPlan: 3, impFact: 2, impPlan: 15, totalAmount: 736420, penalties: 0, rankPlace: 2, coins: 96 },
            { id: 'Кащенко Анастасия', name: 'Кащенко Анастасия', monumentsFact: 4, monumentsPlan: 7, monumentRank: 7, avgCheckStone: 116335, fencesFact: 0, fencesPlan: 3, impFact: 1, impPlan: 15, totalAmount: 497640, penalties: 2, rankPlace: 9, coins: 61 },
            { id: 'Корябина Надежда', name: 'Корябина Надежда', monumentsFact: 0, monumentsPlan: 7, monumentRank: 14, avgCheckStone: 0, fencesFact: 0, fencesPlan: 3, impFact: 1, impPlan: 15, totalAmount: 6000, penalties: 0, rankPlace: 14, coins: 43 },
            { id: 'Микаилова Елена', name: 'Микаилова Елена', monumentsFact: 7, monumentsPlan: 7, monumentRank: 5, avgCheckStone: 43131, fencesFact: 0, fencesPlan: 3, impFact: 2, impPlan: 15, totalAmount: 574222, penalties: 2, rankPlace: 7, coins: 63 },
            { id: 'Неклюдова Людмила', name: 'Неклюдова Людмила', monumentsFact: 7, monumentsPlan: 7, monumentRank: 4, avgCheckStone: 62260, fencesFact: 1, fencesPlan: 3, impFact: 6, impPlan: 15, totalAmount: 771570, penalties: 0, rankPlace: 3, coins: 91 },
            { id: 'Носкова Анжелика', name: 'Носкова Анжелика', monumentsFact: 3, monumentsPlan: 7, monumentRank: 11, avgCheckStone: 56453, fencesFact: 0, fencesPlan: 3, impFact: 0, impPlan: 15, totalAmount: 169359, penalties: 0, rankPlace: 12, coins: 51 },
            { id: 'Сафронова Елизавета', name: 'Сафронова Елизавета', monumentsFact: 0, monumentsPlan: 7, monumentRank: 15, avgCheckStone: 0, fencesFact: 0, fencesPlan: 3, impFact: 1, impPlan: 15, totalAmount: 1602, penalties: 4, rankPlace: 17, coins: 22 },
            { id: 'Травкина Анна', name: 'Травкина Анна', monumentsFact: 3, monumentsPlan: 7, monumentRank: 10, avgCheckStone: 58140, fencesFact: 0, fencesPlan: 3, impFact: 2, impPlan: 15, totalAmount: 268750, penalties: 3, rankPlace: 10, coins: 58 },
            { id: 'Черняева Владлена', name: 'Черняева Владлена', monumentsFact: 0, monumentsPlan: 7, monumentRank: 16, avgCheckStone: 0, fencesFact: 0, fencesPlan: 3, impFact: 0, impPlan: 15, totalAmount: 0, penalties: 0, rankPlace: 16, coins: 26 },
            { id: 'Черняева Мария', name: 'Черняева Мария', monumentsFact: 9, monumentsPlan: 7, monumentRank: 1, avgCheckStone: 86963, fencesFact: 3, fencesPlan: 3, impFact: 2, impPlan: 15, totalAmount: 817709, penalties: 2, rankPlace: 1, coins: 102 },
            { id: 'Чеснокова Ирина', name: 'Чеснокова Ирина', monumentsFact: 0, monumentsPlan: 7, monumentRank: 17, avgCheckStone: 0, fencesFact: 0, fencesPlan: 3, impFact: 1, impPlan: 15, totalAmount: 18755, penalties: 0, rankPlace: 15, coins: 34 },
            { id: 'Юскина Алсу', name: 'Юскина Алсу', monumentsFact: 4, monumentsPlan: 7, monumentRank: 6, avgCheckStone: 166102, fencesFact: 1, fencesPlan: 3, impFact: 4, impPlan: 15, totalAmount: 804808, penalties: 0, rankPlace: 4, coins: 83 }
        ];

        const hasGasBridge = () => Boolean(window.google && window.google.script && window.google.script.run);

        function loadLocalProfiles() {
            try { return JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY) || '{}'); }
            catch (e) { return {}; }
        }
        function saveLocalProfiles(profiles) {
            try { localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profiles)); }
            catch (e) { console.warn(e); }
        }

        function defaultAvatarDataUrl(label, isIdeal) {
            const c = document.createElement('canvas');
            c.width = 128; c.height = 128;
            const x = c.getContext('2d');
            if (isIdeal) {
                const gr = x.createLinearGradient(0, 0, 128, 128);
                gr.addColorStop(0, '#5d4037');
                gr.addColorStop(1, '#ffb300');
                x.fillStyle = gr;
                x.fillRect(0, 0, 128, 128);
                x.fillStyle = '#fff8e1';
                x.font = 'bold 58px sans-serif';
                x.textAlign = 'center';
                x.textBaseline = 'middle';
                x.fillText('★', 64, 68);
                return c.toDataURL('image/png');
            }
            x.fillStyle = '#263238'; x.fillRect(0, 0, 128, 128);
            x.fillStyle = '#80cbc4'; x.font = 'bold 48px sans-serif';
            x.textAlign = 'center'; x.textBaseline = 'middle';
            const initials = String(label || '?').split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase();
            x.fillText(initials || '?', 64, 66);
            return c.toDataURL('image/png');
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

        // === ПРОЦЕДУРНЫЕ ТЕКСТУРЫ ===
        function createDenseCloudPuffTexture() {
            const size = 256;
            const c = document.createElement('canvas');
            c.width = size; c.height = size;
            const ctx = c.getContext('2d');
            ctx.clearRect(0, 0, size, size);
            const half = size / 2;
            const blobs = [
                { x: half, y: half * 1.02, r: half * 0.92, a: 0.68 },
                { x: half * 0.74, y: half * 1.1, r: half * 0.72, a: 0.58 },
                { x: half * 1.28, y: half * 1.08, r: half * 0.74, a: 0.58 },
                { x: half * 0.92, y: half * 0.78, r: half * 0.7, a: 0.54 },
                { x: half * 1.14, y: half * 0.82, r: half * 0.66, a: 0.52 }
            ];
            blobs.forEach(b => {
                const g = ctx.createRadialGradient(b.x, b.y, b.r * 0.08, b.x, b.y, b.r);
                g.addColorStop(0, `rgba(255, 255, 255, ${b.a})`);
                g.addColorStop(0.5, `rgba(255, 255, 255, ${b.a * 0.65})`);
                g.addColorStop(0.8, `rgba(255, 255, 255, ${b.a * 0.22})`);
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

        function createGroundEdgeFadeTexture() {
            const size = 512;
            const c = document.createElement('canvas');
            c.width = size; c.height = size;
            const ctx = c.getContext('2d');
            const half = size / 2;
            const grad = ctx.createRadialGradient(half, half, half * 0.45, half, half, half);
            grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
            grad.addColorStop(0.78, 'rgba(255, 255, 255, 0.88)');
            grad.addColorStop(0.93, 'rgba(255, 255, 255, 0.3)');
            grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, size, size);
            return new THREE.CanvasTexture(c);
        }

        // Текстура живой земли/газона с фактурой почвы, травинок и полевых цветов
        function createNaturalGroundTexture() {
            const size = 512;
            const c = document.createElement('canvas');
            c.width = size; c.height = size;
            const ctx = c.getContext('2d');
            const rand = mulberry32(424242);

            ctx.fillStyle = '#5c7c32';
            ctx.fillRect(0, 0, size, size);

            for (let i = 0; i < 130; i++) {
                const x = rand() * size;
                const y = rand() * size;
                const r = 16 + rand() * 54;
                const g = ctx.createRadialGradient(x, y, 2, x, y, r);
                const light = rand() > 0.45;
                g.addColorStop(0, light ? 'rgba(148, 192, 82, 0.28)' : 'rgba(54, 78, 28, 0.3)');
                g.addColorStop(1, 'rgba(0, 0, 0, 0)');
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.arc(x, y, r, 0, Math.PI * 2);
                ctx.fill();
            }

            // Зернистость почвы и травинки
            for (let i = 0; i < 8200; i++) {
                const x = rand() * size;
                const y = rand() * size;
                const len = 3 + rand() * 7;
                const ang = (rand() - 0.5) * 1.15;
                const palette = ['#446920', '#58822b', '#6f9e36', '#85b342', '#99c452', '#3a571c'];
                ctx.strokeStyle = palette[Math.floor(rand() * palette.length)];
                ctx.lineWidth = 0.75 + rand() * 0.9;
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.lineTo(x + Math.sin(ang) * len, y - Math.cos(ang) * len);
                ctx.stroke();
            }

            // Мелкие полевые цветочки в траве (ромашки/одуванчики)
            for (let i = 0; i < 140; i++) {
                const x = rand() * size;
                const y = rand() * size;
                ctx.fillStyle = rand() > 0.4 ? 'rgba(255, 250, 225, 0.72)' : 'rgba(255, 218, 90, 0.68)';
                ctx.beginPath();
                ctx.arc(x, y, 1.1 + rand() * 1.1, 0, Math.PI * 2);
                ctx.fill();
            }

            const tex = new THREE.CanvasTexture(c);
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.RepeatWrapping;
            tex.repeat.set(8, 8);
            return tex;
        }

        // Текстура тротуарной плитки
        function createPavingTileTexture() {
            const size = 256;
            const c = document.createElement('canvas');
            c.width = size; c.height = size;
            const ctx = c.getContext('2d');
            const rand = mulberry32(10101);

            ctx.fillStyle = '#c8cdd0';
            ctx.fillRect(0, 0, size, size);

            const step = 32;
            for (let y = 0; y < size; y += step) {
                for (let x = 0; x < size; x += step) {
                    const shade = 198 + Math.floor((rand() - 0.5) * 24);
                    ctx.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 3})`;
                    ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
                    ctx.strokeStyle = 'rgba(90, 98, 104, 0.45)';
                    ctx.lineWidth = 1.4;
                    ctx.strokeRect(x + 0.5, y + 0.5, step - 1, step - 1);
                }
            }
            for (let i = 0; i < 1200; i++) {
                ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.16)' : 'rgba(60,65,70,0.12)';
                ctx.fillRect(rand() * size, rand() * size, 2, 2);
            }
            const tex = new THREE.CanvasTexture(c);
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.RepeatWrapping;
            tex.repeat.set(1.5, 2.2);
            return tex;
        }

        // Текстура белой мраморной крошки для цветника
        function createMarbleGravelTexture() {
            const size = 256;
            const c = document.createElement('canvas');
            c.width = size; c.height = size;
            const ctx = c.getContext('2d');
            const rand = mulberry32(77733);

            ctx.fillStyle = '#d7dbdd';
            ctx.fillRect(0, 0, size, size);

            for (let i = 0; i < 1800; i++) {
                const x = rand() * size;
                const y = rand() * size;
                const rx = 2 + rand() * 4.5;
                const ry = 1.5 + rand() * 3.5;
                const pal = ['#ffffff', '#f2f4f5', '#e0e4e7', '#cfd5d9', '#9ea7ad', '#7c858c'];
                ctx.fillStyle = pal[Math.floor(rand() * pal.length)];
                ctx.beginPath();
                ctx.ellipse(x, y, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
                ctx.fill();
            }
            const tex = new THREE.CanvasTexture(c);
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.RepeatWrapping;
            tex.repeat.set(2, 3);
            return tex;
        }

        // Текстура гравийной дорожки
        function createWalkwayGravelTexture() {
            const size = 256;
            const c = document.createElement('canvas');
            c.width = size; c.height = size;
            const ctx = c.getContext('2d');
            const rand = mulberry32(99112);

            ctx.fillStyle = '#a8a6a1';
            ctx.fillRect(0, 0, size, size);

            for (let i = 0; i < 2400; i++) {
                const x = rand() * size;
                const y = rand() * size;
                const r = 1.2 + rand() * 3.0;
                const pal = ['#d6d3cc', '#bfbcb4', '#9e9b93', '#827f77', '#e5e3dc', '#6b6862'];
                ctx.fillStyle = pal[Math.floor(rand() * pal.length)];
                ctx.beginPath();
                ctx.arc(x, y, r, 0, Math.PI * 2);
                ctx.fill();
            }
            const tex = new THREE.CanvasTexture(c);
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.RepeatWrapping;
            tex.repeat.set(1, 14);
            return tex;
        }

        // Текстура коры берёзы
        function createBirchBarkTexture() {
            const c = document.createElement('canvas');
            c.width = 128; c.height = 256;
            const ctx = c.getContext('2d');
            const rand = mulberry32(55123);

            ctx.fillStyle = '#ecebe6';
            ctx.fillRect(0, 0, 128, 256);

            const baseGrad = ctx.createLinearGradient(0, 210, 0, 256);
            baseGrad.addColorStop(0, 'rgba(55, 52, 48, 0)');
            baseGrad.addColorStop(1, 'rgba(42, 39, 36, 0.92)');
            ctx.fillStyle = baseGrad;
            ctx.fillRect(0, 200, 128, 56);

            for (let i = 0; i < 95; i++) {
                const y = rand() * 235;
                const x = rand() * 120;
                const w = 8 + rand() * 24;
                const h = 1.2 + rand() * 3.2;
                ctx.fillStyle = rand() > 0.25 ? '#262422' : '#57534e';
                ctx.fillRect(x, y, w, h);
            }
            const tex = new THREE.CanvasTexture(c);
            tex.colorSpace = THREE.SRGBColorSpace;
            return tex;
        }

        // Текстура хвои туи
        function createPineNeedleTexture() {
            const size = 256;
            const c = document.createElement('canvas');
            c.width = size; c.height = size;
            const ctx = c.getContext('2d');
            const rand = mulberry32(314159);

            ctx.fillStyle = '#264d19';
            ctx.fillRect(0, 0, size, size);

            for (let i = 0; i < 4800; i++) {
                const x = rand() * size;
                const y = rand() * size;
                const len = 4 + rand() * 8;
                const ang = (rand() - 0.5) * 1.4;
                const pal = ['#1a3810', '#275218', '#356b22', '#44822c', '#549636', '#1e4212'];
                ctx.strokeStyle = pal[Math.floor(rand() * pal.length)];
                ctx.lineWidth = 1.1 + rand() * 1.3;
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.lineTo(x + Math.sin(ang) * len, y - Math.cos(ang) * len);
                ctx.stroke();
            }
            const tex = new THREE.CanvasTexture(c);
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.RepeatWrapping;
            tex.repeat.set(3, 3);
            return tex;
        }

        // Текстура пучка травинок с полевыми цветочками и прозрачным альфа-каналом
        function createGrassTuftCardTexture(withFlowers = false) {
            const size = 128;
            const c = document.createElement('canvas');
            c.width = size; c.height = size;
            const ctx = c.getContext('2d');
            ctx.clearRect(0, 0, size, size);
            const rand = mulberry32(withFlowers ? 70707 : 60606);

            const blades = 24;
            for (let i = 0; i < blades; i++) {
                const t = i / (blades - 1);
                const baseX = size * (0.22 + t * 0.56) + (rand() - 0.5) * 6;
                const baseY = size * 0.98;
                const tipX = baseX + (t - 0.5) * 62 + (rand() - 0.5) * 16;
                const tipY = size * (0.14 + Math.abs(t - 0.5) * 0.42 + rand() * 0.16);
                const ctrlX = (baseX + tipX) * 0.5 + (t - 0.5) * 14;
                const ctrlY = (baseY + tipY) * 0.48;

                const grad = ctx.createLinearGradient(baseX, baseY, tipX, tipY);
                grad.addColorStop(0, '#3a6619');
                grad.addColorStop(0.55, '#649e2f');
                grad.addColorStop(1, '#98cc52');

                ctx.strokeStyle = grad;
                ctx.lineWidth = 2.3 + rand() * 1.7;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(baseX, baseY);
                ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
                ctx.stroke();

                if (withFlowers && i % 5 === 2) {
                    ctx.fillStyle = rand() > 0.45 ? '#fffdf0' : '#ffd54f';
                    ctx.beginPath();
                    ctx.arc(tipX, tipY, 3.2, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = '#f57f17';
                    ctx.beginPath();
                    ctx.arc(tipX, tipY, 1.3, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            const tex = new THREE.CanvasTexture(c);
            tex.colorSpace = THREE.SRGBColorSpace;
            return tex;
        }

        // Текстура ажурной ветки с листьями с альфа-каналом
        function createLeafClusterAlphaTexture() {
            const size = 256;
            const c = document.createElement('canvas');
            c.width = size; c.height = size;
            const ctx = c.getContext('2d');
            ctx.clearRect(0, 0, size, size);
            const rand = mulberry32(81818);

            ctx.strokeStyle = 'rgba(65, 52, 38, 0.75)';
            ctx.lineWidth = 2.2;
            for (let b = 0; b < 7; b++) {
                ctx.beginPath();
                ctx.moveTo(128, 214);
                ctx.quadraticCurveTo(
                    128 + (rand() - 0.5) * 90,
                    130,
                    56 + rand() * 144,
                    38 + rand() * 92
                );
                ctx.stroke();
            }

            const leafCols = ['#4d8228', '#609934', '#74ad40', '#87bf4c', '#3e6e1f', '#98cc58'];
            for (let i = 0; i < 165; i++) {
                const ang = rand() * Math.PI * 2;
                const dist = Math.pow(rand(), 0.62) * 104;
                const lx = 128 + Math.cos(ang) * dist;
                const ly = 124 + Math.sin(ang) * dist * 0.92;
                const rot = ang + (rand() - 0.5) * 1.1;
                const rx = 8 + rand() * 7;
                const ry = 4 + rand() * 3.5;

                ctx.save();
                ctx.translate(lx, ly);
                ctx.rotate(rot);
                ctx.fillStyle = leafCols[Math.floor(rand() * leafCols.length)];
                ctx.beginPath();
                ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }

            const tex = new THREE.CanvasTexture(c);
            tex.colorSpace = THREE.SRGBColorSpace;
            return tex;
        }

        function generateScatterCoords(seedStr, count, maxR, minDist) {
            const rand = mulberry32(hashSeed(seedStr));
            const pts = [];
            const usableR = maxR * 0.78;
            for (let i = 0; i < count; i++) {
                let best = { x: 0, z: 0 };
                for (let attempt = 0; attempt < 80; attempt++) {
                    const angle = rand() * Math.PI * 2;
                    const r = Math.sqrt(rand()) * usableR;
                    const x = Math.cos(angle) * r;
                    const z = Math.sin(angle) * r;
                    let ok = true;
                    for (let j = 0; j < pts.length; j++) {
                        const dx = x - pts[j].x;
                        const dz = z - pts[j].z;
                        if (Math.hypot(dx, dz) < minDist) {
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

        const IDEAL_PLOT_LAYOUT = [
            { x: -4.4, z: 3.4,  scale: 1.15, wideTile: true,  fence: true  },
            { x: 3.2,  z: -4.3, scale: 1.05, wideTile: true,  fence: true  },
            { x: 6.4,  z: -0.9, scale: 1.05, wideTile: true,  fence: true  },
            { x: -1.6, z: -5.8, scale: 1.02, wideTile: false, fence: false },
            { x: -6.7, z: -3.2, scale: 0.96, wideTile: false, fence: false },
            { x: -4.2, z: -4.5, scale: 0.98, wideTile: false, fence: false },
            { x: 1.7,  z: -2.0, scale: 1.00, wideTile: false, fence: false }
        ];

        function formatCoinsWord(n) {
            const abs = Math.abs(Math.round(n));
            const mod100 = abs % 100;
            const mod10 = abs % 10;
            if (mod100 >= 11 && mod100 <= 19) return abs + ' монет';
            if (mod10 === 1) return abs + ' монета';
            if (mod10 >= 2 && mod10 <= 4) return abs + ' монеты';
            return abs + ' монет';
        }


        // === РОЛЕВАЯ МОДЕЛЬ ДОСТУПА ПО ТОКЕНАМ (?u=... и ?admin=...) ===
        const MANAGER_TOKENS = {
            '82c787dc': 'Абрамова Юлия',
            '354a9f10': 'Алевская Наталья',
            '2e67aff3': 'Воробьева Дарья',
            'bc24b90b': 'Златомрезова Ирина',
            '68849223': 'Зотова Вера',
            '42e30924': 'Кадошникова Полина',
            '855fb9b5': 'Кащенко Анастасия',
            'd9ea57b8': 'Корябина Надежда',
            '9f7d8d19': 'Микаилова Елена',
            'a0080336': 'Неклюдова Людмила',
            'f2d37b1d': 'Носкова Анжелика',
            '6f75af30': 'Сафронова Елизавета',
            '71d8faaf': 'Травкина Анна',
            '139d41c4': 'Черняева Владлена',
            'de027331': 'Черняева Мария',
            '9847e8aa': 'Чеснокова Ирина',
            '9f4243b9': 'Юскина Алсу'
        };
        const ADMIN_TOKEN = 'f1374b9f';
        const SESSION_STORAGE_KEY = PROFILE_STORAGE_KEY + '_session_role_v1';

        function resolveSessionAuth() {
            const params = new URLSearchParams(window.location.search);
            const uParam = (params.get('u') || '').trim();
            const adminParam = (params.get('admin') || '').trim();

            if (adminParam) {
                if (adminParam === ADMIN_TOKEN) {
                    const sess = { role: 'admin', lockedManager: null, tokenStatus: 'admin_ok' };
                    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sess));
                    return sess;
                }
                const sess = { role: 'guest', lockedManager: null, tokenStatus: 'invalid_admin' };
                sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sess));
                return sess;
            }

            if (uParam) {
                const matchedName = MANAGER_TOKENS[uParam];
                if (matchedName) {
                    const sess = { role: 'manager', lockedManager: matchedName, tokenStatus: 'manager_ok' };
                    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sess));
                    return sess;
                }
                const sess = { role: 'guest', lockedManager: null, tokenStatus: 'invalid_manager' };
                sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sess));
                return sess;
            }

            try {
                const saved = JSON.parse(sessionStorage.getItem(SESSION_STORAGE_KEY) || 'null');
                if (saved && (saved.role === 'admin' || saved.role === 'manager' || saved.role === 'guest')) {
                    if (saved.role === 'manager' && !MANAGER_TOKENS[Object.keys(MANAGER_TOKENS).find(k => MANAGER_TOKENS[k] === saved.lockedManager)]) {
                        return { role: 'guest', lockedManager: null, tokenStatus: 'none' };
                    }
                    return saved;
                }
            } catch (e) { /* ignore */ }

            return { role: 'guest', lockedManager: null, tokenStatus: 'none' };
        }

        const sessionAuth = resolveSessionAuth();
        const currentRole = sessionAuth.role; // 'manager' | 'admin' | 'guest'
        const lockedManagerName = sessionAuth.lockedManager;

        let managers = [];
        let myManagerId = currentRole === 'manager'
            ? lockedManagerName
            : (currentRole === 'admin'
                ? (localStorage.getItem(PROFILE_STORAGE_KEY + '_me') || 'Черняева Мария')
                : '');
        let viewedManagerId = currentRole === 'manager'
            ? lockedManagerName
            : (localStorage.getItem(PROFILE_STORAGE_KEY + '_me') || 'Черняева Мария');

        function hydrateManagers(rawList) {
            const localProf = loadLocalProfiles();
            const hydrated = rawList.map(m => {
                const lp = localProf[m.name] || {};
                const effectivePlan = (m.monumentsPlan && m.monumentsPlan > 0) ? m.monumentsPlan : 7;
                const pickNum = (keys, fallback = 0) => {
                    for (const k of keys) {
                        if (m[k] !== undefined && m[k] !== null && m[k] !== '') {
                            const n = Number(m[k]);
                            if (!Number.isNaN(n)) return n;
                        }
                    }
                    return fallback;
                };
                const rawUncalled = pickNum(['uncalledCount', 'uncalled', 'Н/ПР', 'н/пр', 'notCalled'], 0);
                const monFactVal = pickNum(['monumentsFact', 'monuments_fact', 'камни', 'памятники'], 0);
                const monPlanVal = pickNum(['monumentsPlan', 'monuments_plan', 'план_камни', 'план'], effectivePlan);
                const fenceFactVal = pickNum(['fencesFact', 'fences_fact', 'ограды'], 0);
                const impFactVal = pickNum(['impFact', 'imp_fact', 'благоустройство', 'благоустр'], 0);
                const avgStoneVal = pickNum(['avgCheckStone', 'avg_check_stone', 'средний_чек_камень', 'ср_чек'], 0);
                const rankPlaceVal = pickNum(['rankPlace', 'rank_place', 'место'], 1);
                const coinsVal = pickNum(['coins', 'монеты', 'монет'], 0);
                const mName = String(m.name || m.managerName || m.id || '').trim();

                return {
                    ...m,
                    id: mName || m.id,
                    name: mName || m.name,
                    monumentsFact: monFactVal,
                    monumentsPlan: monPlanVal > 0 ? monPlanVal : 7,
                    fencesFact: fenceFactVal,
                    impFact: impFactVal,
                    avgCheckStone: avgStoneVal,
                    rankPlace: rankPlaceVal,
                    coins: coinsVal,
                    uncalledCount: Math.max(0, Math.round(rawUncalled)),
                    nick: lp.nick !== undefined ? lp.nick : (m.nick || ''),
                    avatar: lp.avatar || m.avatar || '',
                    isIdealDemo: Boolean(m.isIdealDemo)
                };
            });
            if (!hydrated.some(m => m.id === IDEAL_MANAGER.id)) {
                hydrated.push({ ...IDEAL_MANAGER });
            }
            managers = hydrated;
        }

        function calcStoneRatio(m) {
            const plan = m.monumentsPlan > 0 ? m.monumentsPlan : 7;
            const fact = Math.max(0, m.monumentsFact || 0);
            if (fact === 0) return 0;
            return fact / plan;
        }

        function calcOverplanMonuments(m) {
            const plan = m.monumentsPlan > 0 ? m.monumentsPlan : 7;
            const fact = Math.max(0, m.monumentsFact || 0);
            return Math.max(0, fact - plan);
        }

        function calcRankCloudFactor(m, totalCount) {
            if (m.isIdealDemo) return 0;
            const place = Math.max(1, m.rankPlace || totalCount || 1);
            const realCount = Math.max(2, totalCount - 1);
            return Math.max(0, Math.min(1, (place - 1) / (realCount - 1)));
        }

        // === ИНИЦИАЛИЗАЦИЯ СЦЕНЫ ===
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 350);
        const DEFAULT_POS = new THREE.Vector3(0, 10.2, 20.5);
        const DEFAULT_TARGET = new THREE.Vector3(0, 0.8, -0.4);
        camera.position.copy(DEFAULT_POS);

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
        controls.target.copy(DEFAULT_TARGET);
        controls.maxPolarAngle = Math.PI / 2.12;
        controls.minDistance = 6;
        controls.maxDistance = 42;

        const ambientLight = new THREE.AmbientLight(0xd8c8c8, 0.45);
        scene.add(ambientLight);

        const hemiLight = new THREE.HemisphereLight(0x9bd7ff, 0x3b5e22, 0.42);
        scene.add(hemiLight);

        const sunLight = new THREE.DirectionalLight(0xff5252, 1.3);
        sunLight.castShadow = true;
        sunLight.shadow.mapSize.set(2048, 2048);
        sunLight.shadow.camera.near = 1;
        sunLight.shadow.camera.far = 95;
        sunLight.shadow.bias = -0.0005;
        const dCam = 20;
        sunLight.shadow.camera.left = -dCam;
        sunLight.shadow.camera.right = dCam;
        sunLight.shadow.camera.top = dCam;
        sunLight.shadow.camera.bottom = -dCam;
        scene.add(sunLight);

        const sunDisc = new THREE.Mesh(
            new THREE.SphereGeometry(1.3, 24, 24),
            new THREE.MeshBasicMaterial({ color: 0xff3d00, fog: false })
        );
        scene.add(sunDisc);

        const edgeFadeTex = createGroundEdgeFadeTexture();
        const naturalGroundTex = createNaturalGroundTexture();
        const pavingTileTex = createPavingTileTexture();
        const marbleGravelTex = createMarbleGravelTexture();
        const walkwayGravelTex = createWalkwayGravelTexture();
        const birchBarkTex = createBirchBarkTexture();
        const pineNeedleTex = createPineNeedleTexture();
        const grassTuftTex = createGrassTuftCardTexture(false);
        const flowerTuftTex = createGrassTuftCardTexture(true);
        const leafClusterTex = createLeafClusterAlphaTexture();

        const groundMat = new THREE.MeshStandardMaterial({
            map: naturalGroundTex,
            color: new THREE.Color(0x524642),
            alphaMap: edgeFadeTex,
            transparent: true,
            roughness: 0.94,
            metalness: 0.02
        });
        const ground = new THREE.Mesh(new THREE.CircleGeometry(GROUND_RADIUS, 72), groundMat);
        ground.rotation.x = -Math.PI / 2;
        ground.position.set(0, -0.04, 0);
        ground.receiveShadow = true;
        scene.add(ground);

        // === ПРЕДРАССВЕТНЫЕ МЕРЦАЮЩИЕ ЗВЁЗДЫ (видны при 0..45% плана) ===
        const starCount = 260;
        const starPositions = new Float32Array(starCount * 3);
        const starPhases = new Float32Array(starCount);
        const starRand = mulberry32(20261129);
        for (let i = 0; i < starCount; i++) {
            const theta = starRand() * Math.PI * 2;
            const phi = THREE.MathUtils.degToRad(12 + starRand() * 68);
            const dist = 56 + starRand() * 14;
            starPositions[i * 3]     = Math.cos(theta) * Math.cos(phi) * dist;
            starPositions[i * 3 + 1] = Math.sin(phi) * dist + 2.0;
            starPositions[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * dist;
            starPhases[i] = starRand() * Math.PI * 2;
        }
        const starGeo = new THREE.BufferGeometry();
        starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
        const starMat = new THREE.PointsMaterial({
            color: 0xfff8e7,
            size: 0.55,
            transparent: true,
            opacity: 0.0,
            fog: false,
            depthWrite: false
        });
        const starsPoints = new THREE.Points(starGeo, starMat);
        scene.add(starsPoints);

        // === СТАЙКА ПАРЯЩИХ ПТИЦ В НЕБЕ (видны при >= 35% плана) ===
        const birdsGroup = new THREE.Group();
        scene.add(birdsGroup);
        const birdsList = [];
        const wingMat = new THREE.MeshBasicMaterial({ color: 0x263238, side: THREE.DoubleSide });
        const wingGeo = new THREE.PlaneGeometry(0.32, 0.11);
        wingGeo.translate(0.16, 0, 0);

        for (let b = 0; b < 7; b++) {
            const bird = new THREE.Group();
            const leftWing = new THREE.Mesh(wingGeo, wingMat);
            const rightWing = new THREE.Mesh(wingGeo, wingMat);
            rightWing.scale.x = -1;
            bird.add(leftWing, rightWing);
            birdsGroup.add(bird);

            birdsList.push({
                bird,
                leftWing,
                rightWing,
                radiusX: 7.5 + (b % 3) * 3.2,
                radiusZ: 5.5 + (b % 2) * 2.8,
                baseY: 7.4 + (b % 4) * 0.85,
                speed: 0.28 + (b % 3) * 0.04,
                angleOffset: b * 0.42,
                flapPhase: b * 1.1
            });
        }

        // === ОБЛАКА ===
        const cloudsGroup = new THREE.Group();
        scene.add(cloudsGroup);
        const puffTex = createDenseCloudPuffTexture();
        const cloudBanks = [];

        const bankCount = 20;
        for (let b = 0; b < bankCount; b++) {
            const bank = new THREE.Group();
            const layersSpec = [
                { ox: 0,     oy: 0.05,  oz: 0,     sx: 10.5, sy: 4.0, op: 0.78 },
                { ox: -2.4,  oy: -0.08, oz: 0.3,   sx: 7.8,  sy: 3.2, op: 0.68 },
                { ox: 2.5,   oy: -0.06, oz: -0.25, sx: 8.2,  sy: 3.3, op: 0.68 },
                { ox: -1.1,  oy: 0.38,  oz: -0.15, sx: 7.2,  sy: 3.0, op: 0.62 },
                { ox: 1.2,   oy: 0.34,  oz: 0.2,   sx: 6.8,  sy: 2.9, op: 0.6 },
                { ox: 0,     oy: -0.25, oz: 0.1,   sx: 9.2,  sy: 2.8, op: 0.56 }
            ];

            const sprites = layersSpec.map(ls => {
                const mat = new THREE.SpriteMaterial({
                    map: puffTex,
                    color: 0xffffff,
                    transparent: true,
                    opacity: 0,
                    depthWrite: false
                });
                const sp = new THREE.Sprite(mat);
                sp.position.set(ls.ox, ls.oy, ls.oz);
                sp.scale.set(ls.sx, ls.sy, 1);
                bank.add(sp);
                return { sprite: sp, mat, baseOpacity: ls.op };
            });

            cloudsGroup.add(bank);
            cloudBanks.push({
                bank,
                sprites,
                targetX: 0,
                targetY: 7.2,
                targetZ: 0,
                targetScale: 1,
                targetOpacityScale: 0,
                phase: b * 0.65
            });
        }

        function applyManagerCloudsLayout(m, rankCloudFactor) {
            if (m.isIdealDemo) {
                const idealClouds = [
                    { x: -7.5, y: 9.2, z: -11.5, sc: 1.05, op: 0.52 },
                    { x: 4.5,  y: 10.6, z: -13.0, sc: 1.25, op: 0.48 }
                ];
                for (let b = 0; b < bankCount; b++) {
                    const cb = cloudBanks[b];
                    if (b < idealClouds.length) {
                        cb.targetX = idealClouds[b].x;
                        cb.targetY = idealClouds[b].y;
                        cb.targetZ = idealClouds[b].z;
                        cb.targetScale = idealClouds[b].sc;
                        cb.targetOpacityScale = idealClouds[b].op;
                    } else {
                        cb.targetOpacityScale = 0;
                    }
                }
                return;
            }

            const rand = mulberry32(hashSeed('clouds_' + (m.name || 'default')));
            const activeBanks = Math.min(bankCount, 2 + Math.round(rankCloudFactor * (bankCount - 2)));

            for (let b = 0; b < bankCount; b++) {
                const cb = cloudBanks[b];
                const isActive = b < activeBanks;
                const angle = rand() * Math.PI * 2;
                const radius = 3.2 + rand() * 14.5;

                cb.targetX = Math.cos(angle) * radius * 1.25;
                cb.targetY = 6.2 + rand() * 3.8;
                cb.targetZ = Math.sin(angle) * radius * 0.95 - 1.8;

                const lightScale = 0.62 + rankCloudFactor * 0.65;
                cb.targetScale = lightScale * (0.85 + rand() * 0.45);
                cb.targetOpacityScale = isActive
                    ? (0.22 + rankCloudFactor * 0.78) * (0.75 + rand() * 0.35)
                    : 0.0;
                cb.phase = rand() * Math.PI * 2;
            }
        }

        // === ОБЩИЕ ГЕНЕРАТОРЫ РАСТИТЕЛЬНОСТИ ===
        const trunkMatDark = new THREE.MeshStandardMaterial({ color: 0x4a3525, roughness: 0.95 });
        const pineMats = [
            new THREE.MeshStandardMaterial({ map: pineNeedleTex, color: 0x9ec78b, roughness: 0.92 }),
            new THREE.MeshStandardMaterial({ map: pineNeedleTex, color: 0xb5d9a3, roughness: 0.9 }),
            new THREE.MeshStandardMaterial({ map: pineNeedleTex, color: 0x86b374, roughness: 0.93 })
        ];

        const leafCardGeo = new THREE.PlaneGeometry(1.0, 1.0);
        const birchLeafCardMat = new THREE.MeshStandardMaterial({
            map: leafClusterTex,
            color: 0xdff2c8,
            alphaTest: 0.36,
            side: THREE.DoubleSide,
            roughness: 0.86
        });
        const bushLeafCardMat = new THREE.MeshStandardMaterial({
            map: leafClusterTex,
            color: 0x8cc268,
            alphaTest: 0.38,
            side: THREE.DoubleSide,
            roughness: 0.9
        });
        const wildBushLeafMat = new THREE.MeshStandardMaterial({
            map: leafClusterTex,
            color: 0x7cb356,
            alphaTest: 0.38,
            side: THREE.DoubleSide,
            roughness: 0.9
        });

        function addFoliageStarCluster(parent, cx, cy, cz, size, mat, rand) {
            const angles = [0, Math.PI / 3, (2 * Math.PI) / 3];
            angles.forEach((baseAng, idx) => {
                const card = new THREE.Mesh(leafCardGeo, mat);
                card.position.set(cx, cy, cz);
                card.rotation.y = baseAng + (rand() - 0.5) * 0.35;
                card.rotation.x = (idx === 1 ? 0.28 : -0.22) + (rand() - 0.5) * 0.25;
                card.rotation.z = (rand() - 0.5) * 0.35;
                const sc = size * (0.9 + rand() * 0.25);
                card.scale.set(sc, sc * 0.92, sc);
                card.castShadow = true;
                card.receiveShadow = true;
                parent.add(card);
            });
        }

        function createOrganicConeGeo(radius, height, seed) {
            const rand = mulberry32(seed);
            const geo = new THREE.ConeGeometry(radius, height, 11, 4);
            const pos = geo.attributes.position;
            for (let i = 0; i < pos.count; i++) {
                const vx = pos.getX(i);
                const vy = pos.getY(i);
                const vz = pos.getZ(i);
                const distXZ = Math.hypot(vx, vz);
                if (distXZ > 0.02) {
                    const jitter = 0.82 + rand() * 0.34;
                    pos.setX(i, vx * jitter);
                    pos.setZ(i, vz * jitter);
                    pos.setY(i, vy + (rand() - 0.5) * 0.08);
                }
            }
            geo.computeVertexNormals();
            return geo;
        }

        function createThujaTree(x, z, heightScale = 1.0, seed = 1) {
            const rand = mulberry32(seed);
            const tree = new THREE.Group();
            tree.position.set(x, -0.02, z);

            const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.75 * heightScale, 7), trunkMatDark);
            trunk.position.y = 0.37 * heightScale;
            trunk.castShadow = true;
            tree.add(trunk);

            const tiers = 7;
            const totalH = 3.75 * heightScale;
            for (let i = 0; i < tiers; i++) {
                const t = i / (tiers - 1);
                const r = (0.76 * (1 - t * 0.68) + 0.14) * Math.pow(heightScale, 0.62);
                const tierH = (0.95 - t * 0.25) * heightScale;
                const y = 0.62 + t * (totalH - 0.7);
                const geo = createOrganicConeGeo(r, tierH, seed + i * 31);
                const mesh = new THREE.Mesh(geo, pineMats[i % pineMats.length]);
                mesh.position.set((rand() - 0.5) * 0.06, y, (rand() - 0.5) * 0.06);
                mesh.rotation.y = rand() * Math.PI * 2;
                mesh.castShadow = true;
                mesh.receiveShadow = true;
                tree.add(mesh);
            }
            return tree;
        }

        const birchBarkMat = new THREE.MeshStandardMaterial({ map: birchBarkTex, roughness: 0.85 });

        function createBirchTree(x, z, scale = 1.0, seed = 10) {
            const rand = mulberry32(seed);
            const tree = new THREE.Group();
            tree.position.set(x, -0.02, z);

            const trunkH = 4.7 * scale;
            const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.065 * scale, 0.18 * scale, trunkH, 9), birchBarkMat);
            trunk.position.y = trunkH / 2;
            trunk.rotation.z = (rand() - 0.5) * 0.05;
            trunk.castShadow = true;
            trunk.receiveShadow = true;
            tree.add(trunk);

            const branchSpecs = [
                { y: trunkH * 0.52, a: 0.3, tilt: 0.54, len: 1.9 * scale },
                { y: trunkH * 0.58, a: 2.1, tilt: 0.50, len: 1.8 * scale },
                { y: trunkH * 0.65, a: 3.8, tilt: 0.48, len: 1.65 * scale },
                { y: trunkH * 0.72, a: 5.2, tilt: 0.42, len: 1.45 * scale },
                { y: trunkH * 0.80, a: 1.2, tilt: 0.35, len: 1.25 * scale }
            ];
            branchSpecs.forEach(bs => {
                const br = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.025 * scale, 0.06 * scale, bs.len, 6),
                    birchBarkMat
                );
                br.position.set(
                    Math.cos(bs.a) * (bs.len * 0.36),
                    bs.y + bs.len * 0.3,
                    Math.sin(bs.a) * (bs.len * 0.36)
                );
                br.rotation.z = -Math.cos(bs.a) * bs.tilt;
                br.rotation.x = Math.sin(bs.a) * bs.tilt;
                br.castShadow = true;
                tree.add(br);

                const tipX = Math.cos(bs.a) * (bs.len * 0.72);
                const tipY = bs.y + bs.len * 0.56;
                const tipZ = Math.sin(bs.a) * (bs.len * 0.72);
                addFoliageStarCluster(tree, tipX, tipY, tipZ, 1.55 * scale, birchLeafCardMat, rand);
            });

            addFoliageStarCluster(tree, 0, trunkH * 0.94, 0, 1.75 * scale, birchLeafCardMat, rand);
            addFoliageStarCluster(tree, 0.35 * scale, trunkH * 0.86, -0.25 * scale, 1.45 * scale, birchLeafCardMat, rand);
            return tree;
        }

        // Небольшое реалистичное лиственное деревце (рябинка / клён / молодой дубок) для базовых участков
        function createSmallDeciduousTree(x, z, scale = 1.0, seed = 40) {
            const rand = mulberry32(seed);
            const tree = new THREE.Group();
            tree.position.set(x, -0.02, z);

            const trunkH = 2.65 * scale;
            const trunk = new THREE.Mesh(
                new THREE.CylinderGeometry(0.05 * scale, 0.13 * scale, trunkH, 8),
                trunkMatDark
            );
            trunk.position.y = trunkH / 2;
            trunk.rotation.z = (rand() - 0.5) * 0.08;
            trunk.rotation.x = (rand() - 0.5) * 0.06;
            trunk.castShadow = true;
            trunk.receiveShadow = true;
            tree.add(trunk);

            const branches = [
                { y: trunkH * 0.48, a: 0.4 + rand() * 0.4, tilt: 0.58, len: 1.25 * scale },
                { y: trunkH * 0.56, a: 2.3 + rand() * 0.4, tilt: 0.52, len: 1.20 * scale },
                { y: trunkH * 0.65, a: 4.1 + rand() * 0.4, tilt: 0.48, len: 1.12 * scale },
                { y: trunkH * 0.74, a: 5.5 + rand() * 0.4, tilt: 0.42, len: 0.98 * scale }
            ];
            branches.forEach(bs => {
                const br = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.02 * scale, 0.045 * scale, bs.len, 6),
                    trunkMatDark
                );
                br.position.set(
                    Math.cos(bs.a) * (bs.len * 0.35),
                    bs.y + bs.len * 0.3,
                    Math.sin(bs.a) * (bs.len * 0.35)
                );
                br.rotation.z = -Math.cos(bs.a) * bs.tilt;
                br.rotation.x = Math.sin(bs.a) * bs.tilt;
                br.castShadow = true;
                tree.add(br);

                const tipX = Math.cos(bs.a) * (bs.len * 0.70);
                const tipY = bs.y + bs.len * 0.55;
                const tipZ = Math.sin(bs.a) * (bs.len * 0.70);
                addFoliageStarCluster(tree, tipX, tipY, tipZ, 1.15 * scale, wildBushLeafMat, rand);
            });

            addFoliageStarCluster(tree, 0, trunkH * 0.92, 0, 1.32 * scale, wildBushLeafMat, rand);
            return tree;
        }

        function createBush(x, z, scale = 1.0, seed = 20, customMat = bushLeafCardMat) {
            const rand = mulberry32(seed);
            const bush = new THREE.Group();
            bush.position.set(x, -0.02, z);

            addFoliageStarCluster(bush, 0, 0.54 * scale, 0, 1.28 * scale, customMat, rand);
            addFoliageStarCluster(bush, -0.34 * scale, 0.42 * scale, 0.2 * scale, 0.98 * scale, customMat, rand);
            addFoliageStarCluster(bush, 0.36 * scale, 0.44 * scale, -0.16 * scale, 1.02 * scale, customMat, rand);
            return bush;
        }

        function createTrimmedHedge(x, z, length = 4.6, height = 1.15, depth = 0.88) {
            const hedge = new THREE.Group();
            hedge.position.set(x, -0.02, z);

            const core = new THREE.Mesh(
                new THREE.BoxGeometry(length, height, depth),
                new THREE.MeshStandardMaterial({ map: pineNeedleTex, color: 0x99c486, roughness: 0.92 })
            );
            core.position.y = height / 2;
            core.castShadow = true;
            core.receiveShadow = true;
            hedge.add(core);

            const rand = mulberry32(8831);
            for (let i = 0; i < 12; i++) {
                const px = -length * 0.45 + (i / 11) * (length * 0.9);
                const py = height * 0.72 + (rand() - 0.5) * 0.25;
                const pz = (rand() - 0.5) * depth * 0.7;
                addFoliageStarCluster(hedge, px, py, pz, 0.78, bushLeafCardMat, rand);
            }
            return hedge;
        }

        function createParkBench(x, z, rotY = 0) {
            const bench = new THREE.Group();
            bench.position.set(x, -0.02, z);
            bench.rotation.y = rotY;

            const woodMat = new THREE.MeshStandardMaterial({ color: 0x6d4c3d, roughness: 0.78 });
            const ironMat = new THREE.MeshStandardMaterial({ color: 0x222629, metalness: 0.7, roughness: 0.38 });

            for (let i = 0; i < 3; i++) {
                const slat = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.05, 0.14), woodMat);
                slat.position.set(0, 0.48, -0.15 + i * 0.16);
                slat.castShadow = true;
                slat.receiveShadow = true;
                bench.add(slat);
            }
            for (let i = 0; i < 3; i++) {
                const slat = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.12, 0.045), woodMat);
                slat.position.set(0, 0.66 + i * 0.15, -0.28 - i * 0.03);
                slat.rotation.x = -0.18;
                slat.castShadow = true;
                bench.add(slat);
            }
            [-0.74, 0.74].forEach(sx => {
                const legF = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.48, 0.06), ironMat);
                legF.position.set(sx, 0.24, 0.18);
                legF.castShadow = true;
                const legB = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.98, 0.06), ironMat);
                legB.position.set(sx, 0.49, -0.26);
                legB.rotation.x = -0.12;
                legB.castShadow = true;
                const arm = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.05, 0.52), ironMat);
                arm.position.set(sx, 0.66, -0.02);
                const armSupport = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.05), ironMat);
                armSupport.position.set(sx, 0.56, 0.18);
                bench.add(legF, legB, arm, armSupport);
            });
            return bench;
        }

        function createLamppost(x, z) {
            const lamp = new THREE.Group();
            lamp.position.set(x, -0.02, z);

            const ironMat = new THREE.MeshStandardMaterial({ color: 0x1c2023, metalness: 0.72, roughness: 0.35 });
            const glassMat = new THREE.MeshStandardMaterial({
                color: 0xfff8e1,
                emissive: 0xffd54f,
                emissiveIntensity: 0.65,
                roughness: 0.2
            });

            const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.45, 8), ironMat);
            base.position.y = 0.225;
            base.castShadow = true;

            const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.095, 3.1, 8), ironMat);
            pole.position.y = 0.45 + 1.55;
            pole.castShadow = true;

            const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.08, 0.12, 8), ironMat);
            collar.position.y = 3.55;

            const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.11, 0.38, 6), glassMat);
            glass.position.y = 3.78;

            const cap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.24, 6), ironMat);
            cap.position.y = 4.08;
            cap.castShadow = true;

            const finial = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), ironMat);
            finial.position.y = 4.22;

            lamp.add(base, pole, collar, glass, cap, finial);
            return lamp;
        }

        // === БАЗОВАЯ ПРИРОДА ДЛЯ ВСЕХ УЧАСТКОВ (кустики по периметру, трава с цветами + 2–3 деревца) ===
        const wildNatureGroup = new THREE.Group();
        scene.add(wildNatureGroup);

        const tuftGeo = new THREE.PlaneGeometry(0.68, 0.42);
        tuftGeo.translate(0, 0.19, 0);
        const wildTuftMat = new THREE.MeshStandardMaterial({
            map: grassTuftTex,
            color: 0xa6c478,
            alphaTest: 0.35,
            side: THREE.DoubleSide,
            roughness: 0.9
        });
        const wildFlowerTuftMat = new THREE.MeshStandardMaterial({
            map: flowerTuftTex,
            color: 0xffffff,
            alphaTest: 0.35,
            side: THREE.DoubleSide,
            roughness: 0.88
        });

        const WILD_GRASS_MAX = 420;
        const WILD_FLOWER_MAX = 160;
        const wildGrassA = new THREE.InstancedMesh(tuftGeo, wildTuftMat, WILD_GRASS_MAX);
        const wildGrassB = new THREE.InstancedMesh(tuftGeo, wildTuftMat, WILD_GRASS_MAX);
        const wildFlowerA = new THREE.InstancedMesh(tuftGeo, wildFlowerTuftMat, WILD_FLOWER_MAX);
        const wildFlowerB = new THREE.InstancedMesh(tuftGeo, wildFlowerTuftMat, WILD_FLOWER_MAX);
        wildNatureGroup.add(wildGrassA, wildGrassB, wildFlowerA, wildFlowerB);

        // Дикие полевые кустики по периметру острова (доступны всем участкам с 0%)
        const perimeterBushesGroup = new THREE.Group();
        wildNatureGroup.add(perimeterBushesGroup);
        function buildPerimeterWildBushes() {
            const rand = mulberry32(445566);
            const bushSpots = [
                { a: 195, r: 12.6, s: 0.85 },
                { a: 215, r: 12.9, s: 1.05 },
                { a: 238, r: 12.4, s: 0.78 },
                { a: 262, r: 13.0, s: 0.95 },
                { a: 288, r: 12.7, s: 0.88 },
                { a: 315, r: 12.5, s: 1.02 },
                { a: 342, r: 12.8, s: 0.80 },
                { a: 165, r: 12.8, s: 0.75 },
                { a: 18,  r: 12.9, s: 0.72 }
            ];
            bushSpots.forEach((bs, idx) => {
                const rad = THREE.MathUtils.degToRad(bs.a);
                const bx = Math.cos(rad) * bs.r;
                const bz = Math.sin(rad) * bs.r;
                perimeterBushesGroup.add(createBush(bx, bz, bs.s, 910 + idx * 19, wildBushLeafMat));
            });
        }
        buildPerimeterWildBushes();

        // Группа для 2–3 случайных небольших деревьев конкретного менеджера
        const managerWildTreesGroup = new THREE.Group();
        wildNatureGroup.add(managerWildTreesGroup);

        function updateWildNatureForManager(m, normP, activeMonCoords, activeMonCount) {
            // 1. Обновляем оттенок листвы диких кустов от сумеречного приглушённого к сочному дневному
            const dimLeaf = new THREE.Color(0x3a4d32);
            const lushLeaf = new THREE.Color(0x88bf5e);
            wildBushLeafMat.color.copy(dimLeaf).lerp(lushLeaf, normP);

            const dimGrass = new THREE.Color(0x4a5938);
            const lushGrass = new THREE.Color(0xb4d685);
            wildTuftMat.color.copy(dimGrass).lerp(lushGrass, normP);

            // 2. Расставляем кочки травы и полевых цветов в обход памятников (количество растёт с normP)
            const rand = mulberry32(hashSeed('wild_grass_' + (m.name || 'default')));
            const dummy = new THREE.Object3D();

            const targetGrass = Math.round(90 + normP * (WILD_GRASS_MAX - 90));
            const targetFlowers = normP < 0.25 ? 0 : Math.round(((normP - 0.25) / 0.75) * WILD_FLOWER_MAX);

            const isNearMonument = (x, z, minDist) => {
                for (let i = 0; i < activeMonCount; i++) {
                    const pt = activeMonCoords[i];
                    if (Math.hypot(x - pt.x, z - pt.z) < minDist) return true;
                }
                return false;
            };

            let gPlaced = 0;
            for (let attempt = 0; attempt < 1600 && gPlaced < targetGrass; attempt++) {
                const nearEdge = gPlaced < Math.round(targetGrass * 0.55);
                const ang = rand() * Math.PI * 2;
                const r = nearEdge
                    ? (GROUND_RADIUS * 0.70 + rand() * (GROUND_RADIUS * 0.24))
                    : (Math.sqrt(rand()) * GROUND_RADIUS * 0.85);
                const x = Math.cos(ang) * r;
                const z = Math.sin(ang) * r;

                if (isNearMonument(x, z, 1.55)) continue;

                const rotY = rand() * Math.PI * 2;
                const s = (0.52 + normP * 0.35) * (0.7 + rand() * 0.75);

                dummy.position.set(x, -0.04, z);
                dummy.rotation.set(0, rotY, 0);
                dummy.scale.set(s, s * (0.75 + rand() * 0.5), s);
                dummy.updateMatrix();
                wildGrassA.setMatrixAt(gPlaced, dummy.matrix);

                dummy.rotation.set(0, rotY + Math.PI / 2, 0);
                dummy.updateMatrix();
                wildGrassB.setMatrixAt(gPlaced, dummy.matrix);

                gPlaced++;
            }
            wildGrassA.count = gPlaced;
            wildGrassB.count = gPlaced;
            wildGrassA.instanceMatrix.needsUpdate = true;
            wildGrassB.instanceMatrix.needsUpdate = true;

            let fPlaced = 0;
            for (let attempt = 0; attempt < 900 && fPlaced < targetFlowers; attempt++) {
                const ang = rand() * Math.PI * 2;
                const r = Math.sqrt(rand()) * GROUND_RADIUS * 0.84;
                const x = Math.cos(ang) * r;
                const z = Math.sin(ang) * r;

                if (isNearMonument(x, z, 1.55)) continue;

                const rotY = rand() * Math.PI * 2;
                const s = 0.65 + rand() * 0.65;

                dummy.position.set(x, -0.04, z);
                dummy.rotation.set(0, rotY, 0);
                dummy.scale.set(s, s * 0.9, s);
                dummy.updateMatrix();
                wildFlowerA.setMatrixAt(fPlaced, dummy.matrix);

                dummy.rotation.set(0, rotY + Math.PI / 2, 0);
                dummy.updateMatrix();
                wildFlowerB.setMatrixAt(fPlaced, dummy.matrix);

                fPlaced++;
            }
            wildFlowerA.count = fPlaced;
            wildFlowerB.count = fPlaced;
            wildFlowerA.instanceMatrix.needsUpdate = true;
            wildFlowerB.instanceMatrix.needsUpdate = true;

            // 3. Генерируем 2–3 рандомных небольших реалистичных деревца для этого менеджера (вдали от памятников)
            while (managerWildTreesGroup.children.length > 0) {
                managerWildTreesGroup.remove(managerWildTreesGroup.children[0]);
            }

            const tRand = mulberry32(hashSeed('wild_trees_' + (m.name || 'default')));
            const treeCount = 2 + Math.floor(tRand() * 2); // 2 или 3 дерева
            const placedTrees = [];

            for (let t = 0; t < treeCount; t++) {
                let bestPos = null;
                for (let attempt = 0; attempt < 120; attempt++) {
                    // Размещаем преимущественно в средней и задней дуге, чтобы не перекрывать обзор спереди
                    const deg = 155 + tRand() * 230;
                    const ang = THREE.MathUtils.degToRad(deg);
                    const r = 7.2 + tRand() * 5.2;
                    const tx = Math.cos(ang) * r;
                    const tz = Math.sin(ang) * r;

                    if (isNearMonument(tx, tz, 2.7)) continue;
                    if (placedTrees.some(p => Math.hypot(tx - p.x, tz - p.z) < 3.6)) continue;

                    bestPos = { x: tx, z: tz };
                    break;
                }

                if (bestPos) {
                    placedTrees.push(bestPos);
                    const kind = tRand();
                    const sc = 0.66 + tRand() * 0.24; // небольшие аккуратные деревца
                    const seedVal = hashSeed((m.name || '') + '_tree_' + t);
                    let treeObj;
                    if (kind < 0.42) {
                        treeObj = createBirchTree(bestPos.x, bestPos.z, sc * 0.82, seedVal);
                    } else if (kind < 0.76) {
                        treeObj = createSmallDeciduousTree(bestPos.x, bestPos.z, sc, seedVal);
                    } else {
                        treeObj = createThujaTree(bestPos.x, bestPos.z, sc * 0.85, seedVal);
                    }
                    managerWildTreesGroup.add(treeObj);
                }
            }
        }

        // === ДЕКОР «ИДЕАЛЬНОГО УЧАСТКА» ===
        const idealDecorGroup = new THREE.Group();
        idealDecorGroup.visible = false;
        scene.add(idealDecorGroup);

        const walkwayExclusionPoints = [];

        function createCurvedWalkway(pointsArr, width) {
            const g = new THREE.Group();
            const curve = new THREE.CatmullRomCurve3(pointsArr);
            const steps = 54;
            const halfW = width / 2;
            const curbW = 0.11;

            const sampleCount = 120;
            for (let s = 0; s <= sampleCount; s++) {
                const pt = curve.getPoint(s / sampleCount);
                walkwayExclusionPoints.push({ x: pt.x, z: pt.z, r: halfW + curbW + 0.32 });
            }

            const buildRibbon = (innerOff, outerOff, yPos, mat, uvScale) => {
                const positions = [];
                const uvs = [];
                const indices = [];
                let distAcc = 0;
                let prevPt = curve.getPoint(0);

                for (let i = 0; i <= steps; i++) {
                    const t = i / steps;
                    const pt = curve.getPoint(t);
                    if (i > 0) distAcc += pt.distanceTo(prevPt);
                    prevPt = pt;

                    const tan = curve.getTangent(t).normalize();
                    const perp = new THREE.Vector3(-tan.z, 0, tan.x);

                    const pL = pt.clone().addScaledVector(perp, innerOff);
                    const pR = pt.clone().addScaledVector(perp, outerOff);
                    positions.push(pL.x, yPos, pL.z, pR.x, yPos, pR.z);
                    uvs.push(0, distAcc * uvScale, 1, distAcc * uvScale);

                    if (i < steps) {
                        const a = i * 2;
                        const b = a + 1;
                        const c = a + 2;
                        const d = a + 3;
                        indices.push(a, b, c, b, d, c);
                    }
                }
                const geo = new THREE.BufferGeometry();
                geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
                geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
                geo.setIndex(indices);
                geo.computeVertexNormals();
                const mesh = new THREE.Mesh(geo, mat);
                mesh.receiveShadow = true;
                return mesh;
            };

            const gravelMat = new THREE.MeshStandardMaterial({
                map: walkwayGravelTex,
                roughness: 0.92,
                metalness: 0.04
            });
            const curbMat = new THREE.MeshStandardMaterial({
                color: 0xd0d4d7,
                roughness: 0.78,
                metalness: 0.05
            });

            g.add(buildRibbon(-halfW, halfW, 0.012, gravelMat, 0.25));
            g.add(buildRibbon(-halfW - curbW, -halfW, 0.026, curbMat, 0.5));
            g.add(buildRibbon(halfW, halfW + curbW, 0.026, curbMat, 0.5));
            return g;
        }

        function isBlockedForGrass(x, z) {
            for (let i = 0; i < walkwayExclusionPoints.length; i++) {
                const wp = walkwayExclusionPoints[i];
                if (Math.hypot(x - wp.x, z - wp.z) < wp.r) return true;
            }
            for (let i = 0; i < IDEAL_PLOT_LAYOUT.length; i++) {
                const pl = IDEAL_PLOT_LAYOUT[i];
                const halfX = pl.wideTile ? 1.85 : 1.05;
                const halfZ = pl.wideTile ? 1.85 : 1.55;
                if (Math.abs(x - pl.x) < halfX && Math.abs(z - (pl.z + 0.08)) < halfZ) return true;
            }
            return false;
        }

        function buildIdealDecorScene() {
            const outerPts = [];
            for (let i = 0; i <= 14; i++) {
                const a = THREE.MathUtils.degToRad(168 + i * (212 / 14));
                const r = 9.8 + Math.sin(i * 0.4) * 0.25;
                outerPts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
            }
            idealDecorGroup.add(createCurvedWalkway(outerPts, 0.92));

            const diagPts = [
                new THREE.Vector3(-9.5, 0, -0.5),
                new THREE.Vector3(-4.5, 0, -0.1),
                new THREE.Vector3(0.5,  0, 1.0),
                new THREE.Vector3(5.6,  0, 2.5),
                new THREE.Vector3(10.0, 0, 3.8),
                new THREE.Vector3(13.8, 0, 5.1)
            ];
            idealDecorGroup.add(createCurvedWalkway(diagPts, 0.88));

            const thujaCoords = [
                { x: -12.6, z: 0.8,  h: 1.05 },
                { x: -11.9, z: -1.4, h: 1.22 },
                { x: -11.2, z: -3.6, h: 1.32 },
                { x: -10.3, z: -5.4, h: 1.02 },
                { x: -9.1,  z: -7.2, h: 1.28 },
                { x: -7.7,  z: -8.6, h: 1.08 },
                { x: -4.8,  z: -10.6,h: 1.18 },
                { x: 3.1,   z: -10.9,h: 0.92 },
                { x: 4.4,   z: -10.5,h: 1.02 },
                { x: 11.4,  z: -3.4, h: 1.24 },
                { x: 12.2,  z: 0.8,  h: 1.30 }
            ];
            thujaCoords.forEach((tc, idx) => {
                idealDecorGroup.add(createThujaTree(tc.x, tc.z, tc.h, 300 + idx * 17));
            });

            idealDecorGroup.add(createBirchTree(-6.5, -10.2, 1.05, 501));
            idealDecorGroup.add(createBirchTree(6.1,  -10.0, 1.15, 502));
            idealDecorGroup.add(createBirchTree(9.6,  -7.5,  1.02, 503));

            idealDecorGroup.add(createTrimmedHedge(-0.3, -11.2, 4.8, 1.18, 0.92));

            const bushCoords = [
                { x: -1.3,  z: -0.6, s: 1.05 },
                { x: -0.3,  z: -0.8, s: 0.82 },
                { x: -2.1,  z: -0.2, s: 0.76 },
                { x: -11.6, z: 3.1,  s: 1.12 },
                { x: 5.7,   z: -9.7, s: 0.92 },
                { x: 8.8,   z: -7.5, s: 0.95 },
                { x: 10.2,  z: -5.8, s: 0.88 }
            ];
            bushCoords.forEach((bc, idx) => {
                idealDecorGroup.add(createBush(bc.x, bc.z, bc.s, 700 + idx * 13));
            });

            idealDecorGroup.add(createParkBench(7.5, -8.7, -0.58));
            idealDecorGroup.add(createLamppost(-3.5, -10.9));
            idealDecorGroup.add(createLamppost(10.6, 4.8));

            const tuftMat = new THREE.MeshStandardMaterial({
                map: grassTuftTex,
                alphaTest: 0.35,
                side: THREE.DoubleSide,
                roughness: 0.9
            });

            const maxTufts = 950;
            const tuftsA = new THREE.InstancedMesh(tuftGeo, tuftMat, maxTufts);
            const tuftsB = new THREE.InstancedMesh(tuftGeo, tuftMat, maxTufts);
            const dummy = new THREE.Object3D();
            const rand = mulberry32(90909);
            let placed = 0;

            for (let attempt = 0; attempt < 3200 && placed < maxTufts; attempt++) {
                const nearEdge = placed < 520;
                const ang = rand() * Math.PI * 2;
                const r = nearEdge
                    ? (GROUND_RADIUS * 0.72 + rand() * (GROUND_RADIUS * 0.23))
                    : (Math.sqrt(rand()) * GROUND_RADIUS * 0.86);
                const x = Math.cos(ang) * r;
                const z = Math.sin(ang) * r;

                if (isBlockedForGrass(x, z)) continue;

                const rotY = rand() * Math.PI * 2;
                const s = 0.65 + rand() * 0.85;

                dummy.position.set(x, -0.04, z);
                dummy.rotation.set(0, rotY, 0);
                dummy.scale.set(s, s * (0.75 + rand() * 0.55), s);
                dummy.updateMatrix();
                tuftsA.setMatrixAt(placed, dummy.matrix);

                dummy.rotation.set(0, rotY + Math.PI / 2, 0);
                dummy.updateMatrix();
                tuftsB.setMatrixAt(placed, dummy.matrix);

                placed++;
            }
            tuftsA.count = placed;
            tuftsB.count = placed;
            tuftsA.instanceMatrix.needsUpdate = true;
            tuftsB.instanceMatrix.needsUpdate = true;
            idealDecorGroup.add(tuftsA, tuftsB);
        }
        buildIdealDecorScene();

        // === СЛОТЫ ПАМЯТНИКОВ ===
        const plotWorldGroup = new THREE.Group();
        scene.add(plotWorldGroup);

        const slots = [];
        const tileGeo = new THREE.BoxGeometry(1.52, 0.06, 2.48);
        const wideTileGeo = new THREE.BoxGeometry(3.15, 0.08, 3.05);
        const steleGeo = new THREE.BoxGeometry(0.86, 1.55, 0.2);
        const pedestalGeo = new THREE.BoxGeometry(1.06, 0.22, 0.42);

        const stdPedMat = new THREE.MeshStandardMaterial({ color: 0x546e7a, roughness: 0.65, metalness: 0.15 });
        const stdSteleMat = new THREE.MeshStandardMaterial({ color: 0x90a4ae, roughness: 0.58, metalness: 0.18 });
        const stdCurbMat = new THREE.MeshStandardMaterial({ color: 0x78909c, roughness: 0.65, metalness: 0.12 });
        const stdSoilMat = new THREE.MeshStandardMaterial({ color: 0x3e3531, roughness: 0.92, metalness: 0.02 });
        const stdTileMat = new THREE.MeshStandardMaterial({ color: 0x78909c, roughness: 0.72, metalness: 0.05 });

        const idealPedMat = new THREE.MeshStandardMaterial({ color: 0x1b1e21, roughness: 0.24, metalness: 0.38 });
        const idealSteleMat = new THREE.MeshStandardMaterial({ color: 0x262a2e, roughness: 0.18, metalness: 0.42 });
        const idealCurbMat = new THREE.MeshStandardMaterial({ color: 0x1d2023, roughness: 0.26, metalness: 0.35 });
        const idealMarbleMat = new THREE.MeshStandardMaterial({ map: marbleGravelTex, roughness: 0.82, metalness: 0.04 });
        const idealTileMat = new THREE.MeshStandardMaterial({ map: pavingTileTex, roughness: 0.76, metalness: 0.05 });

        function buildFlowerbedGroup() {
            const fb = new THREE.Group();
            const zStart = -0.19;
            const zEnd = 0.96;
            const length = zEnd - zStart;
            const zMid = (zStart + zEnd) / 2;
            const halfW = 0.47;
            const barThick = 0.1;
            const barH = 0.16;

            const leftBar = new THREE.Mesh(new THREE.BoxGeometry(barThick, barH, length), stdCurbMat);
            leftBar.position.set(-halfW, barH / 2, zMid);
            leftBar.castShadow = true;
            leftBar.receiveShadow = true;

            const rightBar = new THREE.Mesh(new THREE.BoxGeometry(barThick, barH, length), stdCurbMat);
            rightBar.position.set(halfW, barH / 2, zMid);
            rightBar.castShadow = true;
            rightBar.receiveShadow = true;

            const frontBar = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 - barThick, barH, barThick), stdCurbMat);
            frontBar.position.set(0, barH / 2, zEnd - barThick / 2);
            frontBar.castShadow = true;
            frontBar.receiveShadow = true;

            const innerBed = new THREE.Mesh(
                new THREE.BoxGeometry(halfW * 2 - barThick * 1.8, 0.08, length - barThick * 1.2),
                stdSoilMat
            );
            innerBed.position.set(0, 0.04, zMid);
            innerBed.receiveShadow = true;

            const flowersGroup = new THREE.Group();
            flowersGroup.visible = false;
            const stemMat = new THREE.MeshStandardMaterial({ color: 0x3b7a24, roughness: 0.9 });
            const petalCols = [0xfffde7, 0xffe082, 0xffffff, 0xffd54f];
            for (let f = 0; f < 5; f++) {
                const fx = -0.22 + f * 0.11;
                const fz = -0.06 + (f % 2) * 0.08;
                const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), stemMat);
                leaf.position.set(fx, 0.11, fz);
                leaf.scale.set(1.2, 0.7, 1.2);
                const bud = new THREE.Mesh(
                    new THREE.SphereGeometry(0.036, 6, 6),
                    new THREE.MeshStandardMaterial({ color: petalCols[f % petalCols.length], roughness: 0.6 })
                );
                bud.position.set(fx, 0.16, fz);
                flowersGroup.add(leaf, bud);
            }

            fb.add(leftBar, rightBar, frontBar, innerBed, flowersGroup);
            return { fb, curbs: [leftBar, rightBar, frontBar], innerBed, flowersGroup };
        }

        const standaloneBlueMat = new THREE.MeshStandardMaterial({ color: 0x2f6fed, roughness: 0.55 });
        const standaloneRedMat = new THREE.MeshStandardMaterial({ color: 0xd9383a, roughness: 0.55 });
        const standaloneStemMat = new THREE.MeshStandardMaterial({ color: 0x3f6e2b, roughness: 0.88 });
        const standaloneCoreMat = new THREE.MeshStandardMaterial({ color: 0xf4d58d, roughness: 0.65 });
        const standaloneGravelMat = new THREE.MeshStandardMaterial({ color: 0xa2a9ad, roughness: 0.9, metalness: 0.03 });

        const standaloneStemGeo = new THREE.CylinderGeometry(0.011, 0.014, 0.24, 6);
        const standaloneMiniLeafGeo = new THREE.BoxGeometry(0.055, 0.012, 0.024);
        const standalonePetalGeo = new THREE.SphereGeometry(0.024, 7, 6);
        const standaloneCenterGeo = new THREE.SphereGeometry(0.016, 7, 6);

        function buildStandaloneImprovementGroup(seed) {
            const rand = mulberry32(seed);
            const g = new THREE.Group();

            // Аккуратная плиточная площадка (1.52 x 2.48 — в габарите стандартного слота)
            const basePad = new THREE.Mesh(tileGeo, stdTileMat);
            basePad.position.y = -0.01;
            basePad.receiveShadow = true;
            g.add(basePad);

            // Невысокий бордюрный контур цветника по центру площадки
            const zStart = -0.58;
            const zEnd = 0.62;
            const length = zEnd - zStart;
            const zMid = (zStart + zEnd) / 2;
            const halfW = 0.44;
            const barThick = 0.085;
            const barH = 0.13;

            const leftB = new THREE.Mesh(new THREE.BoxGeometry(barThick, barH, length), stdCurbMat);
            leftB.position.set(-halfW, barH / 2, zMid);
            leftB.castShadow = true;
            leftB.receiveShadow = true;

            const rightB = new THREE.Mesh(new THREE.BoxGeometry(barThick, barH, length), stdCurbMat);
            rightB.position.set(halfW, barH / 2, zMid);
            rightB.castShadow = true;
            rightB.receiveShadow = true;

            const topB = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 - barThick, barH, barThick), stdCurbMat);
            topB.position.set(0, barH / 2, zStart + barThick / 2);
            topB.castShadow = true;
            topB.receiveShadow = true;

            const botB = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 - barThick, barH, barThick), stdCurbMat);
            botB.position.set(0, barH / 2, zEnd - barThick / 2);
            botB.castShadow = true;
            botB.receiveShadow = true;

            // Внутренняя отсыпка/земля
            const useLightGravel = rand() > 0.45;
            const innerFillMat = useLightGravel ? standaloneGravelMat : stdSoilMat;
            const innerFill = new THREE.Mesh(
                new THREE.BoxGeometry(halfW * 2 - barThick * 1.7, 0.06, length - barThick * 1.7),
                innerFillMat
            );
            innerFill.position.set(0, 0.035, zMid);
            innerFill.receiveShadow = true;

            g.add(leftB, rightB, topB, botB, innerFill);

            // Цветы на тонких стебельках с маленькими листиками в сине-красной гамме
            const flowerCount = 5 + Math.floor(rand() * 3);
            for (let f = 0; f < flowerCount; f++) {
                const fx = (rand() - 0.5) * 0.56;
                const fz = zStart + 0.22 + (f / Math.max(1, flowerCount - 1)) * (length - 0.44) + (rand() - 0.5) * 0.08;
                const stemH = 0.19 + rand() * 0.09;
                const tiltX = (rand() - 0.5) * 0.26;
                const tiltZ = (rand() - 0.5) * 0.26;
                const yaw = rand() * Math.PI * 2;

                const flowerGroup = new THREE.Group();
                flowerGroup.position.set(fx, 0.065, fz);
                flowerGroup.rotation.order = 'YXZ';
                flowerGroup.rotation.y = yaw;
                flowerGroup.rotation.x = tiltX;
                flowerGroup.rotation.z = tiltZ;

                const stem = new THREE.Mesh(standaloneStemGeo, standaloneStemMat);
                stem.scale.y = stemH / 0.24;
                stem.position.y = stemH / 2;
                stem.castShadow = true;
                flowerGroup.add(stem);

                const leafL = new THREE.Mesh(standaloneMiniLeafGeo, standaloneStemMat);
                leafL.position.set(-0.026, stemH * 0.45, 0);
                leafL.rotation.z = 0.42;
                const leafR = new THREE.Mesh(standaloneMiniLeafGeo, standaloneStemMat);
                leafR.position.set(0.026, stemH * 0.56, 0);
                leafR.rotation.z = -0.42;
                flowerGroup.add(leafL, leafR);

                const headGroup = new THREE.Group();
                headGroup.position.set(0, stemH + 0.012, 0);
                const useBlue = (f % 2 === 0) ? (rand() > 0.2) : (rand() < 0.2);
                const pMat = useBlue ? standaloneBlueMat : standaloneRedMat;

                const petalsInBloom = 5;
                for (let p = 0; p < petalsInBloom; p++) {
                    const ang = (p / petalsInBloom) * Math.PI * 2;
                    const petal = new THREE.Mesh(standalonePetalGeo, pMat);
                    petal.position.set(Math.cos(ang) * 0.024, 0.008, Math.sin(ang) * 0.024);
                    petal.scale.set(1.15, 0.7, 1.15);
                    petal.castShadow = true;
                    headGroup.add(petal);
                }
                const core = new THREE.Mesh(standaloneCenterGeo, standaloneCoreMat);
                core.position.y = 0.014;
                headGroup.add(core);

                flowerGroup.add(headGroup);
                g.add(flowerGroup);
            }

            return g;
        }

        function buildFenceMesh() {
            const g = new THREE.Group();
            const barMat = new THREE.MeshStandardMaterial({ color: 0x37474f, metalness: 0.65, roughness: 0.4 });
            const w = 1.54, d = 2.48, h = 0.62;
            const railTop = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, 0.05), barMat);
            railTop.position.set(0, h, -d / 2);
            const railTop2 = railTop.clone(); railTop2.position.z = d / 2;
            const railSide1 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, d), barMat);
            railSide1.position.set(-w / 2, h, 0);
            const railSide2 = railSide1.clone(); railSide2.position.x = w / 2;
            g.add(railTop, railTop2, railSide1, railSide2);

            const postG = new THREE.BoxGeometry(0.055, h, 0.055);
            [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2], [0, -d / 2], [0, d / 2]].forEach(([px, pz]) => {
                const p = new THREE.Mesh(postG, barMat);
                p.position.set(px, h / 2, pz);
                g.add(p);
            });
            return g;
        }

        const ornateRingGeo = new THREE.TorusGeometry(0.14, 0.018, 6, 12);
        const ornatePostFinialGeo = new THREE.SphereGeometry(0.048, 8, 8);
        const ornateIronMat = new THREE.MeshStandardMaterial({ color: 0x1a1d20, metalness: 0.78, roughness: 0.32 });

        function buildOrnateFenceMesh(w = 3.04, d = 2.94, h = 0.64) {
            const g = new THREE.Group();
            const addSide = (x1, z1, x2, z2, hasGate = false) => {
                const dx = x2 - x1;
                const dz = z2 - z1;
                const len = Math.hypot(dx, dz);
                const ang = Math.atan2(dx, dz);

                const sideGroup = new THREE.Group();
                sideGroup.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
                sideGroup.rotation.y = ang;

                const makeSection = (startZ, endZ) => {
                    const secLen = endZ - startZ;
                    const midZ = (startZ + endZ) / 2;
                    const topR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, secLen), ornateIronMat);
                    topR.position.set(0, h, midZ);
                    topR.castShadow = true;
                    const botR = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.036, secLen), ornateIronMat);
                    botR.position.set(0, 0.14, midZ);
                    sideGroup.add(topR, botR);

                    const count = Math.max(2, Math.floor(secLen / 0.34));
                    for (let i = 0; i < count; i++) {
                        const pz = startZ + ((i + 0.5) / count) * secLen;
                        const ring = new THREE.Mesh(ornateRingGeo, ornateIronMat);
                        ring.position.set(0, 0.39, pz);
                        ring.rotation.y = Math.PI / 2;
                        ring.castShadow = true;
                        sideGroup.add(ring);

                        if (i > 0) {
                            const bar = new THREE.Mesh(new THREE.BoxGeometry(0.022, h - 0.14, 0.022), ornateIronMat);
                            bar.position.set(0, 0.14 + (h - 0.14) / 2, startZ + (i / count) * secLen);
                            sideGroup.add(bar);
                        }
                    }
                };

                if (hasGate) {
                    const gateHalf = 0.44;
                    makeSection(-len / 2, -gateHalf);
                    makeSection(gateHalf, len / 2);
                    [-gateHalf, gateHalf].forEach(gz => {
                        const gp = new THREE.Mesh(new THREE.BoxGeometry(0.06, h + 0.08, 0.06), ornateIronMat);
                        gp.position.set(0, (h + 0.08) / 2, gz);
                        gp.castShadow = true;
                        const gf = new THREE.Mesh(ornatePostFinialGeo, ornateIronMat);
                        gf.position.set(0, h + 0.11, gz);
                        sideGroup.add(gp, gf);
                    });
                } else {
                    makeSection(-len / 2, len / 2);
                }
                g.add(sideGroup);
            };

            addSide(-w / 2, -d / 2,  w / 2, -d / 2, false);
            addSide(-w / 2,  d / 2,  w / 2,  d / 2, true);
            addSide(-w / 2, -d / 2, -w / 2,  d / 2, false);
            addSide( w / 2, -d / 2,  w / 2,  d / 2, false);

            const cornerPostGeo = new THREE.BoxGeometry(0.068, h + 0.1, 0.068);
            [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]].forEach(([px, pz]) => {
                const post = new THREE.Mesh(cornerPostGeo, ornateIronMat);
                post.position.set(px, (h + 0.1) / 2, pz);
                post.castShadow = true;
                const fin = new THREE.Mesh(ornatePostFinialGeo, ornateIronMat);
                fin.position.set(px, h + 0.13, pz);
                g.add(post, fin);
            });

            return g;
        }

        for (let idx = 0; idx < MAX_SLOTS; idx++) {
            const cellGroup = new THREE.Group();
            cellGroup.position.set(0, 0, 0);

            const tileMesh = new THREE.Mesh(tileGeo, stdTileMat);
            tileMesh.position.y = -0.01;
            tileMesh.receiveShadow = true;
            tileMesh.visible = false;
            cellGroup.add(tileMesh);

            let wideTileMesh = null;
            let ornateFenceMesh = null;
            if (idx < 3) {
                wideTileMesh = new THREE.Mesh(wideTileGeo, idealTileMat);
                wideTileMesh.position.set(0, 0.0, 0.08);
                wideTileMesh.receiveShadow = true;
                wideTileMesh.castShadow = true;
                wideTileMesh.visible = false;
                cellGroup.add(wideTileMesh);

                ornateFenceMesh = buildOrnateFenceMesh(3.04, 2.94, 0.62);
                ornateFenceMesh.position.set(0, 0.02, 0.08);
                ornateFenceMesh.visible = false;
                cellGroup.add(ornateFenceMesh);
            }

            const monumentGroup = new THREE.Group();
            monumentGroup.position.set(0, -0.02, -0.15);
            monumentGroup.visible = false;

            const ped = new THREE.Mesh(pedestalGeo, stdPedMat);
            ped.position.set(0, 0.11, -0.4);
            ped.castShadow = true;
            ped.receiveShadow = true;

            const stele = new THREE.Mesh(steleGeo, stdSteleMat);
            stele.position.set(0, 0.22 + 1.55 / 2, -0.4);
            stele.castShadow = true;
            stele.receiveShadow = true;

            const fbObj = buildFlowerbedGroup();
            fbObj.fb.position.y = 0;

            monumentGroup.add(ped, stele, fbObj.fb);
            cellGroup.add(monumentGroup);

            const standaloneImpGroup = buildStandaloneImprovementGroup(1000 + idx * 37);
            standaloneImpGroup.visible = false;
            cellGroup.add(standaloneImpGroup);

            const fenceMesh = buildFenceMesh();
            fenceMesh.position.y = -0.02;
            fenceMesh.visible = false;
            cellGroup.add(fenceMesh);

            plotWorldGroup.add(cellGroup);
            slots.push({
                cellGroup, monumentGroup, stele, ped,
                flowerbed: fbObj.fb,
                curbs: fbObj.curbs,
                innerBed: fbObj.innerBed,
                flowersGroup: fbObj.flowersGroup,
                tileMesh, wideTileMesh, fenceMesh, ornateFenceMesh,
                standaloneImpGroup
            });
        }

        const atmosphereTarget = {
            bgColor: new THREE.Color(0x2b1416),
            bottomColor: new THREE.Color(0x0b0608),
            fogColor: new THREE.Color(0x2b1416),
            groundColor: new THREE.Color(0x3a2e2a),
            sunColor: new THREE.Color(0xff4526),
            sunIntensity: 1.25,
            ambientIntensity: 0.45,
            hemiIntensity: 0.35,
            sunPos: new THREE.Vector3(-16, 3.0, -14),
            cloudOpacity: 0.5,
            cloudColor: new THREE.Color(0xffffff),
            starOpacity: 0.0,
            birdsOpacity: 0.0
        };
        scene.background = null;
        scene.fog = new THREE.Fog(atmosphereTarget.fogColor.clone(), 28, 80);

        // Градиентный купол неба и бездны: от уровня земли (y = 0) плавно уходит в тёмный низ
        const skyGradientUniforms = {
            topColor: { value: atmosphereTarget.bgColor.clone() },
            horizonColor: { value: atmosphereTarget.bgColor.clone() },
            bottomColor: { value: atmosphereTarget.bottomColor.clone() }
        };
        const skyDomeGeo = new THREE.SphereGeometry(260, 32, 24);
        const skyDomeMat = new THREE.ShaderMaterial({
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
                    vec3 col;
                    if (h >= 0.0) {
                        float tUp = pow(clamp(h, 0.0, 1.0), 0.65);
                        col = mix(horizonColor, topColor, tUp);
                    } else {
                        // Начиная с уровня земли (h = 0) и ниже — плавное затемнение книзу
                        float tDown = smoothstep(0.0, -0.52, h);
                        col = mix(horizonColor, bottomColor, tDown);
                    }
                    gl_FragColor = vec4(col, 1.0);
                }
            `,
            side: THREE.BackSide,
            depthWrite: false,
            fog: false
        });
        const skyDome = new THREE.Mesh(skyDomeGeo, skyDomeMat);
        skyDome.renderOrder = -10;
        scene.add(skyDome);

        function applyManagerToScene(m) {
            const isIdeal = Boolean(m.isIdealDemo);
            const stoneRatio = calcStoneRatio(m);
            const normP = isIdeal ? 1.0 : Math.max(0, Math.min(1, stoneRatio));
            const rankCloudFactor = calcRankCloudFactor(m, managers.length);

            const scaleFactor = m.avgCheckStone > 0
                ? Math.max(0.82, Math.min(1.32, 0.82 + (m.avgCheckStone / 160000) * 0.46))
                : 1.0;

            const monCount = isIdeal ? IDEAL_PLOT_LAYOUT.length : Math.min(MAX_SLOTS, Math.max(0, Math.round(m.monumentsFact || 0)));
            const fenceCount = Math.min(MAX_SLOTS, Math.max(0, Math.round(m.fencesFact || 0)));
            const impCount = Math.min(MAX_SLOTS, Math.max(0, Math.round(m.impFact || 0)));
            const occupiedSlotsCount = isIdeal ? IDEAL_PLOT_LAYOUT.length : Math.max(monCount, fenceCount, impCount);

            const coords = generateScatterCoords(m.name || 'default', MAX_SLOTS, GROUND_RADIUS, 2.55);

            if (isIdeal) {
                atmosphereTarget.bgColor.setHex(0x9adbfa);
                atmosphereTarget.bottomColor.setHex(0x2d4e6e);
                atmosphereTarget.fogColor.setHex(0x9adbfa);
                atmosphereTarget.groundColor.setHex(0xf2fae4);
                atmosphereTarget.sunColor.setHex(0xfffbe6);
                atmosphereTarget.sunIntensity = 1.95;
                atmosphereTarget.ambientIntensity = 0.72;
                atmosphereTarget.hemiIntensity = 0.72;
                atmosphereTarget.sunPos.set(14, 21, 9);
                atmosphereTarget.cloudColor.setHex(0xffffff);
                atmosphereTarget.cloudOpacity = 0.72;
                atmosphereTarget.starOpacity = 0.0;
                atmosphereTarget.birdsOpacity = 1.0;

                idealDecorGroup.visible = true;
                wildNatureGroup.visible = false;
                sunDisc.visible = false;
            } else {
                const dawnSky = new THREE.Color(0x3a2c38);
                const midSky = new THREE.Color(0x7c93ab);
                const clearSky = new THREE.Color(0x84c7fa);
                const skyCol = normP < 0.5
                    ? dawnSky.clone().lerp(midSky, normP * 2)
                    : midSky.clone().lerp(clearSky, (normP - 0.5) * 2);

                // Поскольку у groundMat всегда есть naturalGroundTex, умножаем её на оттенок от утренней почвы до сочного луга
                const dawnSoilTint = new THREE.Color(0x5c4d47);
                const midMeadowTint = new THREE.Color(0x9ec466);
                const lushMeadowTint = new THREE.Color(0xe6f6c8);
                const gCol = normP < 0.5
                    ? dawnSoilTint.clone().lerp(midMeadowTint, normP * 2)
                    : midMeadowTint.clone().lerp(lushMeadowTint, (normP - 0.5) * 2);

                const redSun = new THREE.Color(0xff5e3a);
                const daySun = new THREE.Color(0xfff9e6);
                const sCol = redSun.clone().lerp(daySun, normP);

                const stormCloud = new THREE.Color(0x4b5c66);
                const midCloud = new THREE.Color(0xb0c2cc);
                const whiteCloud = new THREE.Color(0xffffff);
                const cloudCol = normP < 0.5
                    ? stormCloud.clone().lerp(midCloud, normP * 2)
                    : midCloud.clone().lerp(whiteCloud, (normP - 0.5) * 2);

                const dawnBottom = new THREE.Color(0x1c1620);
                const midBottom = new THREE.Color(0x2f3e4d);
                const clearBottom = new THREE.Color(0x2b4b6b);
                const botCol = normP < 0.5
                    ? dawnBottom.clone().lerp(midBottom, normP * 2)
                    : midBottom.clone().lerp(clearBottom, (normP - 0.5) * 2);

                atmosphereTarget.bgColor.copy(skyCol);
                atmosphereTarget.bottomColor.copy(botCol);
                atmosphereTarget.fogColor.copy(skyCol);
                atmosphereTarget.groundColor.copy(gCol);
                atmosphereTarget.sunColor.copy(sCol);
                atmosphereTarget.sunIntensity = 1.38 + normP * 0.55;
                atmosphereTarget.ambientIntensity = 0.62 + normP * 0.28;
                atmosphereTarget.hemiIntensity = 0.45 + normP * 0.25;
                atmosphereTarget.sunPos.set(-15 + normP * 26.0, 2.4 + normP * 18.0, -12 + normP * 6.0);
                atmosphereTarget.cloudColor.copy(cloudCol);
                atmosphereTarget.cloudOpacity = 0.25 + rankCloudFactor * 0.75;

                // Звёзды мерцают в предрассветных сумерках (0..45%), птицы появляются при 35%+
                atmosphereTarget.starOpacity = normP < 0.45 ? (1 - normP / 0.45) * 0.92 : 0.0;
                atmosphereTarget.birdsOpacity = normP > 0.35 ? Math.min(1.0, (normP - 0.35) / 0.45) : 0.0;

                idealDecorGroup.visible = false;
                wildNatureGroup.visible = true;
                sunDisc.visible = true;

                updateWildNatureForManager(m, normP, coords, occupiedSlotsCount);
            }

            applyManagerCloudsLayout(m, rankCloudFactor);
            updateGhostsForManager(m);

            for (let i = 0; i < MAX_SLOTS; i++) {
                const s = slots[i];

                if (isIdeal && i < IDEAL_PLOT_LAYOUT.length) {
                    const spec = IDEAL_PLOT_LAYOUT[i];
                    s.cellGroup.position.set(spec.x, 0, spec.z);
                    s.monumentGroup.visible = true;
                    s.monumentGroup.position.y = spec.wideTile ? 0.04 : 0.01;

                    s.ped.material = idealPedMat;
                    s.stele.material = idealSteleMat;
                    s.curbs.forEach(c => c.material = idealCurbMat);
                    s.innerBed.material = idealMarbleMat;
                    s.flowersGroup.visible = true;

                    const sc = spec.scale;
                    s.stele.scale.set(sc, sc, sc);
                    s.stele.position.y = 0.22 + (1.55 * sc) / 2;
                    s.ped.scale.set(sc, 1, sc);
                    s.flowerbed.scale.set(sc, 1, Math.min(1.14, 0.92 + sc * 0.14));

                    s.fenceMesh.visible = false;
                    if (s.standaloneImpGroup) s.standaloneImpGroup.visible = false;
                    if (s.wideTileMesh) s.wideTileMesh.visible = spec.wideTile;
                    if (s.ornateFenceMesh) s.ornateFenceMesh.visible = spec.fence;

                    s.tileMesh.visible = (!spec.wideTile && i === 3);
                    s.tileMesh.material = idealTileMat;
                    s.tileMesh.position.y = 0.01;
                } else {
                    const pt = coords[i];
                    s.cellGroup.position.set(pt.x, 0, pt.z);

                    const hasMon = !isIdeal && i < monCount;
                    const hasFence = !isIdeal && i < fenceCount;
                    const hasImp = !isIdeal && i < impCount;
                    const isStandaloneImp = !hasMon && hasImp;

                    s.monumentGroup.visible = hasMon;
                    s.monumentGroup.position.y = -0.02;

                    s.ped.material = stdPedMat;
                    s.stele.material = stdSteleMat;
                    s.curbs.forEach(c => c.material = stdCurbMat);
                    s.innerBed.material = stdSoilMat;
                    s.flowersGroup.visible = false;

                    if (hasMon) {
                        s.stele.scale.set(scaleFactor, scaleFactor, scaleFactor);
                        s.stele.position.y = 0.22 + (1.55 * scaleFactor) / 2;
                        s.ped.scale.set(scaleFactor, 1, scaleFactor);
                        s.flowerbed.scale.set(scaleFactor, 1, Math.min(1.16, 0.92 + scaleFactor * 0.14));
                    }

                    s.fenceMesh.visible = hasFence;
                    s.tileMesh.visible = hasMon && hasImp;
                    s.tileMesh.material = stdTileMat;
                    s.tileMesh.position.y = -0.01;
                    if (s.standaloneImpGroup) s.standaloneImpGroup.visible = isStandaloneImp;
                    if (s.wideTileMesh) s.wideTileMesh.visible = false;
                    if (s.ornateFenceMesh) s.ornateFenceMesh.visible = false;
                }
            }

            const stonePct = Math.round(stoneRatio * 100);
            document.getElementById('w-pct').textContent = stonePct + '%';
            document.getElementById('w-sky').textContent = isIdeal ? 'Идеальный день' : (normP < 0.25 ? 'Звёздный рассвет' : (normP < 0.85 ? 'Яснеет' : 'Ясное небо'));
            document.getElementById('w-clouds').textContent = isIdeal ? 'Лёгкие (витрина)' : (rankCloudFactor <= 0.1 ? 'Лёгкие (топ)' : (rankCloudFactor < 0.55 ? 'Умеренные' : 'Плотные (низ)'));
            document.getElementById('w-ground').textContent = isIdeal ? 'Ухоженный газон' : (normP < 0.25 ? 'Ранняя земля и кусты' : (normP < 0.85 ? 'Луг и полевые цветы' : 'Цветущий луг'));
        }

        // === ИНТЕРФЕЙС ===
        const meSelect = document.getElementById('me-select');
        const viewSelect = document.getElementById('view-select');
        const modeBadge = document.getElementById('mode-badge');
        const ownerEditBox = document.getElementById('owner-edit-box');
        const guestNote = document.getElementById('guest-note');
        const nickInput = document.getElementById('nick-input');
        const avatarPreview = document.getElementById('avatar-preview');
        const coinsBadge = document.getElementById('coins-badge');
        const overplanBadge = document.getElementById('overplan-badge');
        const toastEl = document.getElementById('toast');

        const isMobile = () => window.innerWidth <= 768;
        const switcherBody = document.getElementById('switcher-body');
        const actionsPanel = document.getElementById('actions-panel');
        const toggleSwitcherBtn = document.getElementById('toggle-switcher-btn');
        let switcherCollapsed = isMobile();

        function applySwitcherState() {
            switcherBody.style.display = switcherCollapsed ? 'none' : 'flex';
            if (isMobile()) {
                actionsPanel.style.display = switcherCollapsed ? 'none' : 'grid';
            } else {
                actionsPanel.style.display = 'flex';
            }
            toggleSwitcherBtn.textContent = switcherCollapsed ? 'Меню ▼' : 'Свернуть ▲';
        }
        toggleSwitcherBtn.addEventListener('click', () => {
            switcherCollapsed = !switcherCollapsed;
            applySwitcherState();
        });
        applySwitcherState();

        const cabinetBody = document.getElementById('cabinet-body');
        const toggleCabinetBtn = document.getElementById('toggle-cabinet-btn');
        let cabinetCollapsed = isMobile();

        function applyCabinetState() {
            cabinetBody.style.display = cabinetCollapsed ? 'none' : 'block';
            toggleCabinetBtn.textContent = cabinetCollapsed ? 'Открыть ▲' : 'Скрыть ▼';
        }
        toggleCabinetBtn.addEventListener('click', () => {
            cabinetCollapsed = !cabinetCollapsed;
            applyCabinetState();
        });
        applyCabinetState();

        const weatherBox = document.getElementById('weather-box');
        const weatherBody = document.getElementById('weather-body');
        const toggleWeatherBtn = document.getElementById('toggle-weather-btn');
        const toggleWeatherMobileBtn = document.getElementById('toggle-weather-mobile-btn');
        let weatherCollapsed = false;

        toggleWeatherBtn.addEventListener('click', () => {
            if (isMobile()) {
                weatherBox.classList.remove('mobile-open');
                return;
            }
            weatherCollapsed = !weatherCollapsed;
            weatherBody.style.display = weatherCollapsed ? 'none' : 'block';
            toggleWeatherBtn.textContent = weatherCollapsed ? 'Открыть ▲' : 'Скрыть ▼';
        });

        toggleWeatherMobileBtn.addEventListener('click', () => {
            weatherBox.classList.toggle('mobile-open');
        });

        document.getElementById('hide-all-btn').addEventListener('click', () => {
            document.body.classList.add('hud-hidden');
        });
        document.getElementById('restore-ui-btn').addEventListener('click', () => {
            document.body.classList.remove('hud-hidden');
        });

        function showToast(msg) {
            toastEl.textContent = msg;
            toastEl.style.display = 'block';
            clearTimeout(toastEl._t);
            toastEl._t = setTimeout(() => { toastEl.style.display = 'none'; }, 3000);
        }

        function applyRoleControlsUI() {
            const lockedBox = document.getElementById('me-locked-display');
            const rolePill = document.getElementById('role-pill');

            if (currentRole === 'manager') {
                meSelect.style.display = 'none';
                meSelect.disabled = true;
                if (lockedBox) {
                    lockedBox.style.display = 'block';
                    lockedBox.textContent = '🔒 ' + lockedManagerName;
                }
                if (rolePill) rolePill.textContent = 'Роль: Менеджер (свой кабинет)';
            } else if (currentRole === 'admin') {
                meSelect.style.display = 'inline-block';
                meSelect.disabled = false;
                if (lockedBox) lockedBox.style.display = 'none';
                if (rolePill) rolePill.textContent = 'Роль: Администратор (все кабинеты)';
            } else {
                meSelect.style.display = 'none';
                meSelect.disabled = true;
                if (lockedBox) {
                    lockedBox.style.display = 'block';
                    lockedBox.style.color = '#cfd8dc';
                    lockedBox.textContent = '👁 Гостевой вход (без редактирования)';
                }
                if (rolePill) rolePill.textContent = 'Роль: Гость (только просмотр)';
            }
        }

        function populateSelects() {
            meSelect.innerHTML = '';
            viewSelect.innerHTML = '';
            managers.forEach(m => {
                if (!m.isIdealDemo) {
                    const o1 = document.createElement('option');
                    o1.value = m.id;
                    o1.textContent = m.name;
                    meSelect.appendChild(o1);
                }

                const o2 = document.createElement('option');
                o2.value = m.id;
                o2.textContent = m.isIdealDemo
                    ? '★ — Идеальный менеджер (декор)'
                    : ('#' + m.rankPlace + ' — ' + m.name + (m.nick ? ' (' + m.nick + ')' : ''));
                viewSelect.appendChild(o2);
            });

            const realManagers = managers.filter(m => !m.isIdealDemo);
            if (currentRole === 'manager') {
                myManagerId = lockedManagerName;
                if (!managers.some(m => m.id === viewedManagerId)) viewedManagerId = lockedManagerName;
            } else if (currentRole === 'admin') {
                if (!realManagers.some(m => m.id === myManagerId) && realManagers.length) myManagerId = realManagers[0].id;
                if (!managers.some(m => m.id === viewedManagerId)) viewedManagerId = myManagerId;
                meSelect.value = myManagerId;
            } else {
                myManagerId = '';
                if (!managers.some(m => m.id === viewedManagerId)) {
                    viewedManagerId = realManagers.length ? realManagers[0].id : IDEAL_MANAGER.id;
                }
            }

            viewSelect.value = viewedManagerId;
            applyRoleControlsUI();
        }

        function renderCabinet() {
            const m = managers.find(item => item.id === viewedManagerId) || managers[0];
            if (!m) return;
            const isIdeal = Boolean(m.isIdealDemo);
            const canEditThisCabinet = !isIdeal && (
                (currentRole === 'manager' && m.name === lockedManagerName) ||
                (currentRole === 'admin' && m.id === myManagerId)
            );

            if (isIdeal) {
                modeBadge.textContent = '★ Витрина полного декора';
                modeBadge.className = 'mode-ideal';
                ownerEditBox.style.display = 'none';
                guestNote.style.display = 'block';
                guestNote.textContent = 'Виртуальный образец: показывает, как будет выглядеть участок со всеми улучшениями из магазина за монетки (газон, дорожки, туи, берёзы, ковка, крошка, лавочка, фонари).';
            } else if (canEditThisCabinet) {
                modeBadge.textContent = currentRole === 'admin' ? 'Редактирование (режим админа)' : 'Мой участок (редактирование)';
                modeBadge.className = 'mode-owner';
                ownerEditBox.style.display = 'block';
                guestNote.style.display = 'none';
            } else {
                modeBadge.textContent = currentRole === 'guest' ? 'Гость (только просмотр)' : 'Чужой участок (только просмотр)';
                modeBadge.className = 'mode-guest';
                ownerEditBox.style.display = 'none';
                guestNote.style.display = 'block';
                guestNote.textContent = currentRole === 'guest'
                    ? 'Вы вошли без персонального токена. Редактирование кабинета доступно по персональной ссылке менеджера.'
                    : 'Режим просмотра чужого участка: редактирование доступно только в своём кабинете.';
            }

            document.getElementById('cab-real-name').textContent = m.name;
            document.getElementById('cab-nick-display').textContent = m.nick ? 'Ник: ' + m.nick : 'Ник не задан';
            nickInput.value = m.nick || '';
            avatarPreview.src = m.avatar || defaultAvatarDataUrl(m.name, isIdeal);

            coinsBadge.textContent = '🪙 ' + formatCoinsWord(m.coins || 0);

            const overMon = calcOverplanMonuments(m);
            if (isIdeal) {
                overplanBadge.style.display = 'inline-block';
                overplanBadge.textContent = '✨ Полный декор (тест 3D)';
            } else if (overMon > 0) {
                overplanBadge.style.display = 'inline-block';
                overplanBadge.textContent = '+' + overMon + ' кам. сверх плана' + (m.monumentRank === 1 ? ' • №1' : '');
            } else {
                overplanBadge.style.display = 'none';
            }

            const pct = Math.round(calcStoneRatio(m) * 100);
            document.getElementById('st-index').textContent = isIdeal ? '100% / ★ ТОП' : (pct + '% / #' + m.rankPlace);
            document.getElementById('st-monuments').textContent = m.monumentsFact + ' / ' + m.monumentsPlan;
            document.getElementById('st-avg').textContent = m.avgCheckStone ? Math.round(m.avgCheckStone).toLocaleString('ru-RU') + ' ₽' : '—';
            document.getElementById('st-extras').textContent = m.fencesFact + ' / ' + m.impFact;

            applyManagerToScene(m);
        }

        async function persistProfile(managerObj) {
            if (managerObj.isIdealDemo) return;
            const all = loadLocalProfiles();
            all[managerObj.name] = { nick: managerObj.nick, avatar: managerObj.avatar };
            saveLocalProfiles(all);
            populateSelects();
            renderCabinet();

            const bodyPayload = JSON.stringify({
                type: 'saveProfile',
                managerName: managerObj.name,
                nick: managerObj.nick,
                avatar: managerObj.avatar
            });

            if (hasGasBridge()) {
                window.google.script.run.saveRatingProfile(bodyPayload);
            } else if (SCRIPT_URL) {
                try {
                    await fetch(SCRIPT_URL, {
                        method: 'POST',
                        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                        body: bodyPayload
                    });
                } catch (e) { /* локальный кэш уже сохранен */ }
            }
        }

        document.getElementById('save-nick-btn').addEventListener('click', () => {
            if (currentRole === 'guest') {
                showToast('Гостевой режим: редактирование запрещено');
                return;
            }
            const targetName = currentRole === 'manager' ? lockedManagerName : myManagerId;
            const m = managers.find(item => item.id === targetName);
            if (!m || m.isIdealDemo) return;
            m.nick = nickInput.value.trim();
            persistProfile(m);
            showToast('Ник сохранён (имя менеджера без изменений)');
        });

        const avatarFile = document.getElementById('avatar-file');
        document.getElementById('avatar-btn').addEventListener('click', () => avatarFile.click());
        avatarFile.addEventListener('change', e => {
            if (currentRole === 'guest') {
                showToast('Гостевой режим: загрузка аватара запрещена');
                avatarFile.value = '';
                return;
            }
            const file = e.target.files[0];
            const targetName = currentRole === 'manager' ? lockedManagerName : myManagerId;
            const m = managers.find(item => item.id === targetName);
            if (!file || !m || m.isIdealDemo) return;
            const reader = new FileReader();
            reader.onload = ev => {
                const img = new Image();
                img.onload = () => {
                    const c = document.createElement('canvas');
                    c.width = 160; c.height = 160;
                    const ctx = c.getContext('2d');
                    const side = Math.min(img.width, img.height);
                    const sx = (img.width - side) / 2;
                    const sy = (img.height - side) / 2;
                    ctx.drawImage(img, sx, sy, side, side, 0, 0, 160, 160);
                    m.avatar = c.toDataURL('image/jpeg', 0.8);
                    persistProfile(m);
                    showToast('Аватар обновлён');
                };
                img.src = ev.target.result;
            };
            reader.readAsDataURL(file);
            avatarFile.value = '';
        });

        meSelect.addEventListener('change', () => {
            if (currentRole !== 'admin') {
                populateSelects();
                renderCabinet();
                return;
            }
            myManagerId = meSelect.value;
            viewedManagerId = myManagerId;
            localStorage.setItem(PROFILE_STORAGE_KEY + '_me', myManagerId);
            populateSelects();
            renderCabinet();
        });

        viewSelect.addEventListener('change', () => {
            viewedManagerId = viewSelect.value;
            renderCabinet();
        });

        document.getElementById('ideal-plot-btn').addEventListener('click', () => {
            viewedManagerId = IDEAL_MANAGER.id;
            viewSelect.value = IDEAL_MANAGER.id;
            renderCabinet();
        });

        document.getElementById('my-plot-btn').addEventListener('click', () => {
            if (currentRole === 'guest') {
                showToast('В гостевом режиме нет закреплённого кабинета');
                return;
            }
            const targetId = currentRole === 'manager' ? lockedManagerName : myManagerId;
            viewedManagerId = targetId;
            viewSelect.value = targetId;
            renderCabinet();
        });

        document.getElementById('reset-cam-btn').addEventListener('click', () => {
            camera.position.copy(DEFAULT_POS);
            controls.target.copy(DEFAULT_TARGET);
        });

        const sheetSelect = document.getElementById('sheet-select');
        const prevMonthBtn = document.getElementById('prev-month-btn');
        const nextMonthBtn = document.getElementById('next-month-btn');
        const MONTH_ORDER = [
            'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
            'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
        ];
        let availableSheets = ['Октябрь', 'Ноябрь', 'Декабрь'];
        let currentSheetName = localStorage.getItem(PROFILE_STORAGE_KEY + '_sheet') || 'Ноябрь';

        function sortSheetsChronologically(list) {
            return [...list].sort((a, b) => {
                const ia = MONTH_ORDER.findIndex(m => a.toLowerCase().startsWith(m.toLowerCase()));
                const ib = MONTH_ORDER.findIndex(m => b.toLowerCase().startsWith(m.toLowerCase()));
                if (ia !== -1 && ib !== -1) return ia - ib;
                if (ia !== -1) return -1;
                if (ib !== -1) return 1;
                return a.localeCompare(b, 'ru');
            });
        }

        function syncSheetSelectOptions(sheetsList, activeName) {
            if (!sheetSelect) return;
            const merged = new Set(sheetsList && sheetsList.length ? sheetsList : availableSheets);
            if (activeName) merged.add(activeName);
            availableSheets = sortSheetsChronologically(Array.from(merged));

            sheetSelect.innerHTML = '';
            availableSheets.forEach(shName => {
                const opt = document.createElement('option');
                opt.value = shName;
                opt.textContent = shName;
                sheetSelect.appendChild(opt);
            });
            if (activeName && availableSheets.includes(activeName)) {
                sheetSelect.value = activeName;
            }
            const idx = availableSheets.indexOf(sheetSelect.value);
            if (prevMonthBtn) prevMonthBtn.disabled = idx <= 0;
            if (nextMonthBtn) nextMonthBtn.disabled = idx === -1 || idx >= availableSheets.length - 1;
        }

        function switchToSheet(newSheet) {
            if (!newSheet) return;
            currentSheetName = newSheet;
            localStorage.setItem(PROFILE_STORAGE_KEY + '_sheet', currentSheetName);
            syncSheetSelectOptions(availableSheets, currentSheetName);
            loadLiveRatingData(true);
        }

        if (sheetSelect) {
            syncSheetSelectOptions(availableSheets, currentSheetName);
            sheetSelect.addEventListener('change', () => {
                switchToSheet(sheetSelect.value);
            });
        }
        if (prevMonthBtn) {
            prevMonthBtn.addEventListener('click', () => {
                const idx = availableSheets.indexOf(currentSheetName);
                if (idx > 0) switchToSheet(availableSheets[idx - 1]);
            });
        }
        if (nextMonthBtn) {
            nextMonthBtn.addEventListener('click', () => {
                const idx = availableSheets.indexOf(currentSheetName);
                if (idx !== -1 && idx < availableSheets.length - 1) switchToSheet(availableSheets[idx + 1]);
            });
        }

        function applyFetchedRatingResponse(res, notify) {
            if (!res || !res.ok || !Array.isArray(res.managers) || !res.managers.length) return false;
            const incomingSheets = Array.isArray(res.sheets) && res.sheets.length ? res.sheets : availableSheets;
            if (res.sheet) currentSheetName = res.sheet;
            syncSheetSelectOptions(incomingSheets, currentSheetName);
            hydrateManagers(res.managers);
            populateSelects();
            renderCabinet();
            if (notify) {
                const cInfo = res._cols ? (' [стр.' + res._cols.row + ' кам:' + res._cols.mon + ' ср:' + res._cols.avg + ' огр:' + res._cols.fence + ' благ:' + res._cols.imp + ' нпр:' + res._cols.uncalled + ' мест:' + res._cols.rank + ']') : '';
                showToast('Загружен месяц: ' + (res.sheet || currentSheetName) + cInfo);
            }
            return true;
        }

        async function loadLiveRatingData(notify = true) {
            const targetSheet = (sheetSelect && sheetSelect.value) || currentSheetName || 'Ноябрь';
            if (hasGasBridge()) {
                window.google.script.run
                    .withSuccessHandler(raw => {
                        const res = typeof raw === 'string' ? JSON.parse(raw) : raw;
                        if (!applyFetchedRatingResponse(res, notify) && notify) {
                            showToast('Лист «' + targetSheet + '» пуст, показан кэш');
                        }
                    })
                    .withFailureHandler(() => {
                        if (notify) showToast('Не удалось обновить из таблицы, показан кэш');
                    })
                    .getRatingGameData(targetSheet);
                return;
            }
            if (!SCRIPT_URL) {
                if (notify) showToast('Показаны данные за ноябрь 2026');
                return;
            }
            try {
                const sep = SCRIPT_URL.indexOf('?') === -1 ? '?' : '&';
                const url = SCRIPT_URL + sep + 'api=rating&sheet=' + encodeURIComponent(targetSheet) + '&_t=' + Date.now();
                const r = await fetch(url, { method: 'GET', cache: 'no-store' });
                if (!r.ok) throw new Error('HTTP ' + r.status);
                const res = await r.json();
                if (!applyFetchedRatingResponse(res, notify) && notify) {
                    showToast('Данные по листу «' + targetSheet + '» не найдены');
                }
            } catch (e) {
                if (notify) showToast('Ошибка связи с таблицей (проверьте доступ Web App)');
            }
        }

        document.getElementById('sync-btn').addEventListener('click', () => loadLiveRatingData(true));

        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
            applySwitcherState();
        });


        // === ПРИЗРАКИ НЕПРОЗВОНЕННЫХ КЛИЕНТОВ (СТОЛБЕЦ «Н/ПР») ===
        const MAX_GHOSTS = 24;
        const ghostsGroup = new THREE.Group();
        scene.add(ghostsGroup);

        function createGhostMesh(seed) {
            const g = new THREE.Group();
            const ghostMat = new THREE.MeshStandardMaterial({
                color: 0x7c859e,
                emissive: 0x26294a,
                emissiveIntensity: 0.62,
                transparent: true,
                opacity: 0.74,
                roughness: 0.42,
                metalness: 0.08,
                side: THREE.DoubleSide,
                depthWrite: true
            });
            const eyeMat = new THREE.MeshBasicMaterial({
                color: 0x8b1e24,
                transparent: true,
                opacity: 0.92
            });
            const browMat = new THREE.MeshBasicMaterial({
                color: 0x161824,
                transparent: true,
                opacity: 0.92
            });

            // Единый плавный профиль савана/призрака без просвечивающего шарика внутри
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
            const shroudGeo = new THREE.LatheGeometry(pts, 24);
            const shroud = new THREE.Mesh(shroudGeo, ghostMat);
            g.add(shroud);

            // Волнистый край по низу савана (перевёрнутые конусы по нижнему ободу)
            for (let k = 0; k < 5; k++) {
                const ang = (k / 5) * Math.PI * 2;
                const wisp = new THREE.Mesh(new THREE.ConeGeometry(0.088, 0.15, 12), ghostMat);
                wisp.position.set(Math.cos(ang) * 0.26, 0.01, Math.sin(ang) * 0.26);
                wisp.rotation.x = Math.PI;
                wisp.renderOrder = 2;
                g.add(wisp);
            }
            shroud.renderOrder = 1;

            // Мрачные глаза и нахмуренные «брови» на передней части купола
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

            return { group: g, headMat: shroud.material, bodyMat: shroud.material, eyeMat };
        }
        const ghostPool = [];
        for (let i = 0; i < MAX_GHOSTS; i++) {
            const gm = createGhostMesh(4000 + i * 29);
            gm.group.visible = false;
            ghostsGroup.add(gm.group);
            ghostPool.push({
                ...gm,
                active: false,
                baseX: 0,
                baseY: 1.3,
                baseZ: 0,
                orbitR: 1.1,
                orbitSpeed: 0.45,
                phase: i * 0.9,
                bobAmp: 0.16
            });
        }

        function updateGhostsForManager(m) {
            const isIdeal = Boolean(m.isIdealDemo);
            const count = isIdeal ? 0 : Math.min(MAX_GHOSTS, Math.max(0, Math.round(m.uncalledCount || 0)));
            const rand = mulberry32(hashSeed('ghosts_' + (m.name || 'default')));

            for (let i = 0; i < MAX_GHOSTS; i++) {
                const slot = ghostPool[i];
                if (i < count) {
                    const ang = rand() * Math.PI * 2;
                    const rad = 2.4 + rand() * (GROUND_RADIUS * 0.68);
                    slot.active = true;
                    slot.group.visible = true;
                    slot.baseX = Math.cos(ang) * rad;
                    slot.baseZ = Math.sin(ang) * rad;
                    slot.baseY = 1.25 + rand() * 1.35;
                    slot.orbitR = 0.65 + rand() * 1.05;
                    slot.orbitSpeed = (0.28 + rand() * 0.35) * (rand() > 0.5 ? 1 : -1);
                    slot.phase = rand() * Math.PI * 2;
                    slot.bobAmp = 0.14 + rand() * 0.14;
                    const sc = 1.15 + rand() * 0.32;
                    slot.group.scale.set(sc, sc, sc);
                } else {
                    slot.active = false;
                    slot.group.visible = false;
                }
            }
        }

        let cloudTick = 0;
        function animate() {
            requestAnimationFrame(animate);
            cloudTick += 0.008;

            skyGradientUniforms.topColor.value.lerp(atmosphereTarget.bgColor, 0.05);
            skyGradientUniforms.horizonColor.value.lerp(atmosphereTarget.bgColor, 0.05);
            skyGradientUniforms.bottomColor.value.lerp(atmosphereTarget.bottomColor, 0.05);
            skyDome.position.copy(camera.position);
            scene.fog.color.lerp(atmosphereTarget.fogColor, 0.05);
            groundMat.color.lerp(atmosphereTarget.groundColor, 0.05);

            sunLight.color.lerp(atmosphereTarget.sunColor, 0.05);
            sunLight.intensity += (atmosphereTarget.sunIntensity - sunLight.intensity) * 0.05;
            sunLight.position.lerp(atmosphereTarget.sunPos, 0.05);
            ambientLight.intensity += (atmosphereTarget.ambientIntensity - ambientLight.intensity) * 0.05;
            hemiLight.intensity += (atmosphereTarget.hemiIntensity - hemiLight.intensity) * 0.05;

            sunDisc.position.copy(sunLight.position);
            sunDisc.material.color.copy(sunLight.color);

            // Мерцание звёзд на предрассветном небе
            const twinkle = 0.82 + Math.sin(cloudTick * 4.5) * 0.18;
            starMat.opacity += (atmosphereTarget.starOpacity * twinkle - starMat.opacity) * 0.05;
            starsPoints.visible = starMat.opacity > 0.02;

            // Полёт парящих птиц в небе
            const showBirds = atmosphereTarget.birdsOpacity > 0.05;
            birdsGroup.visible = showBirds;
            if (showBirds) {
                birdsList.forEach(item => {
                    const a = cloudTick * item.speed * 2.2 + item.angleOffset;
                    const nx = Math.cos(a) * item.radiusX;
                    const nz = Math.sin(a) * item.radiusZ - 2.2;
                    const ny = item.baseY + Math.sin(a * 2.0 + item.flapPhase) * 0.35;

                    const dx = -Math.sin(a) * item.radiusX;
                    const dz = Math.cos(a) * item.radiusZ;
                    item.bird.position.set(nx, ny, nz);
                    item.bird.rotation.y = Math.atan2(dx, dz);

                    const flap = Math.sin(cloudTick * 11.0 + item.flapPhase) * 0.42;
                    item.leftWing.rotation.z = flap;
                    item.rightWing.rotation.z = -flap;
                    const sc = atmosphereTarget.birdsOpacity;
                    item.bird.scale.set(sc, sc, sc);
                });
            }

            cloudBanks.forEach(cb => {
                const desiredX = cb.targetX + Math.sin(cloudTick + cb.phase) * 0.65;
                cb.bank.position.x += (desiredX - cb.bank.position.x) * 0.05;
                cb.bank.position.y += (cb.targetY - cb.bank.position.y) * 0.05;
                cb.bank.position.z += (cb.targetZ - cb.bank.position.z) * 0.05;
                cb.bank.scale.lerp(new THREE.Vector3(cb.targetScale, cb.targetScale, cb.targetScale), 0.05);

                cb.sprites.forEach(item => {
                    item.mat.color.lerp(atmosphereTarget.cloudColor, 0.05);
                    const targetOp = atmosphereTarget.cloudOpacity * item.baseOpacity * cb.targetOpacityScale;
                    item.mat.opacity += (targetOp - item.mat.opacity) * 0.05;
                });
            });

            ghostPool.forEach(gp => {
                if (!gp.active) return;
                const t = cloudTick * gp.orbitSpeed * 1.8 + gp.phase;
                let gx = gp.baseX + Math.cos(t) * gp.orbitR;
                let gz = gp.baseZ + Math.sin(t) * gp.orbitR;
                const maxR = GROUND_RADIUS - 1.2;
                const dist = Math.hypot(gx, gz);
                if (dist > maxR && dist > 0.0001) {
                    const k = maxR / dist;
                    gx *= k;
                    gz *= k;
                }
                const gy = Math.max(0.85, gp.baseY + Math.sin(cloudTick * 2.4 + gp.phase) * gp.bobAmp);
                gp.group.position.set(gx, gy, gz);
                gp.group.lookAt(camera.position.x, gy, camera.position.z);
            });

            controls.update();
            renderer.render(scene, camera);
        }

        hydrateManagers(SEED_MANAGERS);
        populateSelects();
        renderCabinet();
        if (sessionAuth.tokenStatus === 'manager_ok') {
            showToast('Вход выполнен: ' + lockedManagerName);
        } else if (sessionAuth.tokenStatus === 'admin_ok') {
            showToast('Вход выполнен в режиме администратора');
        } else if (sessionAuth.tokenStatus === 'invalid_manager' || sessionAuth.tokenStatus === 'invalid_admin') {
            showToast('Неверный ключ в ссылке — открыт гостевой режим');
        }
        animate();
        loadLiveRatingData(true);
        if (!hasGasBridge() && SCRIPT_URL) {
            setInterval(() => {
                if (!document.hidden) loadLiveRatingData(false);
            }, 90000);
        }

        // === PWA: регистрация Service Worker и кнопка установки на экран ===
        if ('serviceWorker' in navigator && !hasGasBridge()) {
            window.addEventListener('load', () => {
                navigator.serviceWorker.register('./sw.js').catch((err) => {
                    console.warn('SW registration skipped:', err);
                });
            });
        }

        let deferredInstallPrompt = null;
        const installPwaBtn = document.getElementById('install-pwa-btn');
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredInstallPrompt = e;
            if (installPwaBtn) installPwaBtn.style.display = 'inline-block';
        });

        if (installPwaBtn) {
            installPwaBtn.addEventListener('click', async () => {
                if (!deferredInstallPrompt) return;
                deferredInstallPrompt.prompt();
                const choice = await deferredInstallPrompt.userChoice;
                if (choice && choice.outcome === 'accepted') {
                    installPwaBtn.style.display = 'none';
                }
                deferredInstallPrompt = null;
            });
        }

        window.addEventListener('appinstalled', () => {
            if (installPwaBtn) installPwaBtn.style.display = 'none';
            showToast('Приложение установлено на экран!');
        });
// конец файла app.js
