// ======================================================
// ฉากทางเข้าหมู่บ้านจัดสรร 3 มิติ (Three.js)
// - ฟังคลาส "open" บน #gateVisual (script.js ไม่ต้องแก้)
// - รถจอดรอหน้าไม้กั้น → ไม้กั้นยก + รปภ.โบกมือ → รถวิ่งเข้าหมู่บ้าน
//   → ปิดไม้กั้นแล้วรถคันใหม่มาจอด
// - ป้ายทะเบียนบนรถแสดงเลขจาก #plateNumber
// - ถ้าโหลด Three.js หรือ WebGL ไม่ได้ จะใช้ภาพ SVG เดิมแทน
// ======================================================
const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

// ชื่อหมู่บ้านบนป้ายทางเข้า (แก้ได้ตามต้องการ)
const VILLAGE_NAME_TH = "หมู่บ้านสวนสุข";
const VILLAGE_NAME_EN = "SUAN SUK VILLAGE";

const gateVisual = document.getElementById("gateVisual");
const plateEl = document.getElementById("plateNumber");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (gateVisual) {
    init().catch((err) => console.warn("ใช้ภาพไม้กั้นแบบ 2D แทน:", err));
}

async function init() {
    const THREE = await import(THREE_URL);

    // ---------- พื้นที่วาด ----------
    const holder = document.createElement("div");
    holder.className = "gate3d";
    gateVisual.insertBefore(holder, gateVisual.firstChild);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    holder.appendChild(renderer.domElement);
    gateVisual.classList.add("is-3d"); // ซ่อน SVG เมื่อ 3D พร้อม

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 2, 0.1, 100);
    const CAM_BASE = new THREE.Vector3(8.2, 5.6, 10.4);
    const CAM_TARGET = new THREE.Vector3(0.4, 0.5, -0.8);
    camera.position.copy(CAM_BASE);
    camera.lookAt(CAM_TARGET);

    // ---------- แสง ----------
    scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x3a3050, 1.15));
    const sun = new THREE.DirectionalLight(0xfff3e0, 2.3);
    sun.position.set(6, 10, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0005;
    Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, far: 40 });
    scene.add(sun);

    // ---------- ตัวช่วยสร้างวัตถุ ----------
    const mat = (color, extra = {}) =>
        new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0.05, ...extra });

    const glow = (color, intensity = 1.5) =>
        new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity });

    function box(w, h, d, material, x = 0, y = 0, z = 0, parent = scene) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
        m.position.set(x, y, z);
        m.castShadow = true;
        m.receiveShadow = true;
        parent.add(m);
        return m;
    }

    function flat(w, d, material, x, y, z) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), material);
        m.rotation.x = -Math.PI / 2;
        m.position.set(x, y, z);
        m.receiveShadow = true;
        scene.add(m);
        return m;
    }

    function textCanvas(w, h, draw) {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        const redraw = () => {
            draw(c.getContext("2d"), w, h);
            tex.needsUpdate = true;
        };
        redraw();
        return { tex, redraw };
    }

    // ---------- พื้น ถนน ทางเท้า ----------
    const ground = new THREE.Mesh(new THREE.CircleGeometry(12, 72), mat(0x4c8a4f, { roughness: 1 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    flat(24, 2.8, mat(0x3a3a40, { roughness: 0.95 }), 0, 0.01, 0);

    const curbMat = mat(0xc9c6bf);
    box(24, 0.08, 0.3, curbMat, 0, 0.04, 1.55);
    box(24, 0.08, 0.3, curbMat, 0, 0.04, -1.55);

    const yellow = mat(0xf5d000, { roughness: 0.8 });
    for (let x = -11; x < 11; x += 1.2) flat(0.6, 0.08, yellow, x, 0.02, 0);
    flat(0.14, 2.6, mat(0xffffff), -0.35, 0.02, 0); // เส้นหยุด

    // ลูกระนาด
    const BUMP_X = -3.6;
    const black = mat(0x1d1d1d);
    for (let i = 0; i < 6; i++) {
        box(0.32, 0.06, 2.6 / 6, i % 2 ? black : yellow, BUMP_X, 0.03, -1.3 + 2.6 / 12 + (i * 2.6) / 6);
    }

    // ---------- กำแพงหมู่บ้าน ----------
    const wallMat = mat(0xeadcc2);
    const capMat = mat(0xa9845a);
    const WALL_X = -0.6;

    function wall(z1, z2) {
        const len = z2 - z1;
        const mid = (z1 + z2) / 2;
        box(0.26, 0.85, len, wallMat, WALL_X, 0.425, mid);
        box(0.34, 0.08, len + 0.04, capMat, WALL_X, 0.89, mid);
        for (let z = z1 + 1.6; z < z2 - 0.4; z += 1.6) {
            box(0.4, 1.02, 0.4, wallMat, WALL_X, 0.51, z);
            box(0.46, 0.08, 0.46, capMat, WALL_X, 1.06, z);
        }
    }
    wall(2.15, 9.6);
    wall(-9.6, -2.15);

    // เสาประตูใหญ่ + โคมไฟบนยอด
    const pillarLampMat = glow(0xffd27a, 1.6);
    for (const z of [1.9, -1.9]) {
        box(0.6, 1.5, 0.6, wallMat, WALL_X, 0.75, z);
        box(0.7, 0.1, 0.7, capMat, WALL_X, 1.55, z);
        const lampM = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), pillarLampMat);
        lampM.position.set(WALL_X, 1.75, z);
        scene.add(lampM);
    }

    // ---------- ป้ายชื่อหมู่บ้าน ----------
    const sign = new THREE.Group();
    sign.position.set(-2.6, 0, 3.6);
    sign.rotation.y = 0.55;
    scene.add(sign);
    box(3.1, 0.2, 0.6, mat(0x8a7a68), 0, 0.1, 0, sign);
    box(2.9, 1.0, 0.35, mat(0x5e5046, { roughness: 0.9 }), 0, 0.68, 0, sign);

    const signText = textCanvas(1024, 320, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#f3cf7a";
        ctx.shadowColor = "rgba(0,0,0,0.5)";
        ctx.shadowBlur = 8;
        ctx.font = "700 128px Prompt, sans-serif";
        ctx.fillText(VILLAGE_NAME_TH, w / 2, h * 0.42);
        ctx.font = "500 46px Prompt, sans-serif";
        ctx.fillText(VILLAGE_NAME_EN.split("").join(" "), w / 2, h * 0.82);
    });
    const signFace = new THREE.Mesh(
        new THREE.PlaneGeometry(2.7, 0.84),
        new THREE.MeshStandardMaterial({ map: signText.tex, transparent: true, roughness: 0.4, metalness: 0.3 })
    );
    signFace.position.set(0, 0.68, 0.18);
    sign.add(signFace);

    const shrubMat = mat(0x2f7d3f, { flatShading: true });
    for (let i = 0; i < 5; i++) {
        const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22 + (i % 2) * 0.05, 0), shrubMat);
        s.position.set(-1.2 + i * 0.6, 0.2, 0.5);
        s.castShadow = true;
        sign.add(s);
    }

    // ---------- ป้อมยาม ----------
    const booth = new THREE.Group();
    booth.position.set(1.05, 0, -2.75);
    scene.add(booth);
    box(1.2, 1.25, 1.0, mat(0xf2ede2), 0, 0.625, 0, booth);
    const boothGlass = mat(0x2c3c5c, { emissive: 0xffd9a0, emissiveIntensity: 0.25, roughness: 0.15, metalness: 0.6 });
    box(0.8, 0.5, 0.03, boothGlass, 0, 0.85, 0.51, booth);
    box(0.03, 0.5, 0.6, boothGlass, 0.61, 0.85, 0, booth);
    box(1.5, 0.12, 1.3, mat(0xb3362f), 0, 1.31, 0, booth);
    const beaconMat = glow(0xffa31a, 2);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 14), beaconMat);
    beacon.position.set(0, 1.44, 0);
    booth.add(beacon);

    // ---------- รปภ. ----------
    const guard = new THREE.Group();
    guard.position.set(0.72, 0, -1.98);
    guard.rotation.y = 0.5;
    scene.add(guard);
    const uniform = mat(0x34466b);
    box(0.24, 0.5, 0.16, mat(0x1f2638), 0, 0.25, 0, guard);
    box(0.32, 0.45, 0.2, uniform, 0, 0.73, 0, guard);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), mat(0xd9a77f));
    head.position.y = 1.08;
    head.castShadow = true;
    guard.add(head);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.07, 16), mat(0x1f2a44));
    cap.position.y = 1.19;
    guard.add(cap);
    box(0.08, 0.4, 0.08, uniform, -0.2, 0.72, 0, guard);
    const waveArm = new THREE.Group();
    waveArm.position.set(0.2, 0.92, 0);
    guard.add(waveArm);
    box(0.08, 0.4, 0.08, uniform, 0, -0.2, 0, waveArm);

    // ---------- บ้านจัดสรร ----------
    const windowMat = mat(0x2a3550, { emissive: 0xffc970, emissiveIntensity: 0.35, roughness: 0.2, metalness: 0.5 });
    const doorMat = mat(0x6b4630);
    const fenceMat = mat(0xffffff);
    const trimMat = mat(0xffffff);

    function house(x, z, wallColor, roofColor, faceRoad = 1) {
        const g = new THREE.Group();
        g.position.set(x, 0, z);
        if (faceRoad < 0) g.rotation.y = Math.PI;
        scene.add(g);

        box(2.2, 1.9, 1.8, mat(wallColor), 0, 0.95, 0, g);
        box(2.28, 0.07, 1.88, trimMat, 0, 1.0, 0, g);

        const roofGeo = new THREE.ConeGeometry(1.8, 0.85, 4);
        roofGeo.rotateY(Math.PI / 4);
        const roof = new THREE.Mesh(roofGeo, mat(roofColor, { roughness: 0.85 }));
        roof.scale.set(1, 1, 0.85);
        roof.position.y = 1.9 + 0.425;
        roof.castShadow = true;
        g.add(roof);

        for (const wx of [-0.62, 0.62]) {
            box(0.42, 0.36, 0.04, windowMat, wx, 1.45, 0.91, g);
        }
        box(0.36, 0.36, 0.04, windowMat, -0.62, 0.6, 0.91, g);
        box(0.4, 0.72, 0.04, doorMat, 0.35, 0.36, 0.91, g);
        box(0.6, 0.05, 0.3, trimMat, 0.35, 0.78, 1.05, g); // กันสาดหน้าประตู

        // รั้วหน้าบ้าน (เว้นช่องตรงกลาง)
        box(0.85, 0.3, 0.05, fenceMat, -0.78, 0.15, 1.45, g);
        box(0.85, 0.3, 0.05, fenceMat, 0.78, 0.15, 1.45, g);
        return g;
    }

    house(3.0, -4.8, 0xf3ead8, 0x8a3b2e);
    house(5.75, -4.8, 0xe3eef4, 0x3d4a5c);
    house(8.5, -4.8, 0xf6e1d3, 0x6b4a3a);
    house(7.6, 4.7, 0xeef2e2, 0x2f5d50, -1);

    // ---------- ต้นไม้ ----------
    const trunkMat = mat(0x6e4b32);
    const leafMats = [0x2f8f46, 0x3fa457, 0x2a7a3e].map((c) => mat(c, { flatShading: true }));

    function tree(x, z, s = 1, k = 0) {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.07 * s, 0.1 * s, 0.8 * s, 8), trunkMat);
        trunk.position.set(x, 0.4 * s, z);
        trunk.castShadow = true;
        scene.add(trunk);
        const leaf = leafMats[k % leafMats.length];
        const a = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55 * s, 1), leaf);
        a.position.set(x, 1.05 * s, z);
        const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.38 * s, 1), leaf);
        b.position.set(x + 0.08 * s, 1.5 * s, z - 0.05 * s);
        for (const m of [a, b]) { m.castShadow = true; scene.add(m); }
    }

    [
        [-3.2, -3.2, 1.1], [-5.6, -3.0, 1.3], [-8.2, -2.9, 1.0], [-6.8, -5.6, 1.4],
        [-4.4, -6.2, 1.0], [-5.4, 3.0, 1.2], [-8.0, 3.4, 1.4], [-6.6, 6.0, 1.1],
        [4.4, -2.75, 0.75], [7.1, -2.75, 0.75], [3.6, 3.4, 1.0], [5.2, 6.8, 1.3],
        [2.4, -7.4, 1.2], [9.6, -1.9, 0.9],
    ].forEach(([x, z, s], i) => tree(x, z, s, i));

    // ---------- เสาไฟถนนในหมู่บ้าน ----------
    const poleMat = mat(0x3b3f48, { metalness: 0.6, roughness: 0.4 });
    const bulbMat = glow(0xfff1c8, 1.8);
    function streetLamp(x, side) {
        const z = 1.85 * side;
        box(0.07, 1.9, 0.07, poleMat, x, 0.95, z);
        box(0.06, 0.06, 0.45, poleMat, x, 1.9, z - 0.2 * side);
        box(0.2, 0.06, 0.14, bulbMat, x, 1.86, z - 0.42 * side);
    }
    streetLamp(2.6, 1);
    streetLamp(6.2, 1);
    streetLamp(4.4, -1);
    streetLamp(9.0, -1);

    // ---------- เสาไม้กั้น ----------
    const POST_Z = -1.75;
    box(0.5, 1.25, 0.5, mat(0x2b2b33, { metalness: 0.4 }), 0, 0.625, POST_Z);

    const lampMat = glow(0xff2e2e, 2);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 20), lampMat);
    lamp.position.set(0.26, 0.85, POST_Z);
    scene.add(lamp);
    const lampLight = new THREE.PointLight(0xff2e2e, 3, 4);
    lampLight.position.set(0.6, 0.9, POST_Z);
    scene.add(lampLight);

    // ไม้กั้น (หมุนรอบแกน X ที่หัวเสา)
    const pivot = new THREE.Group();
    pivot.position.set(0, 1.12, POST_Z);
    scene.add(pivot);
    const ARM_LEN = 3.3;
    box(0.12, 0.12, ARM_LEN, mat(0xffffff, { roughness: 0.4 }), 0, 0, ARM_LEN / 2, pivot);
    const stripe = mat(0xe0122f, { roughness: 0.4 });
    for (let i = 0; i < 5; i++) box(0.13, 0.13, 0.28, stripe, 0, 0, 0.5 + i * 0.62, pivot);
    box(0.22, 0.22, 0.4, mat(0x555560, { metalness: 0.5 }), 0, 0, -0.3, pivot);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.56, 24), mat(0x555560, { metalness: 0.6 }));
    hub.rotation.z = Math.PI / 2;
    pivot.add(hub);

    // ---------- ป้ายทะเบียน ----------
    const IGNORE = new Set(["", "-", "กำลังอ่านป้ายทะเบียน...", "ไม่สามารถอ่านทะเบียนได้"]);
    let plateText = "กข 1234";
    const plate = textCanvas(512, 192, (ctx, w, h) => {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
        ctx.lineWidth = 12;
        ctx.strokeStyle = "#111";
        ctx.strokeRect(8, 8, w - 16, h - 16);
        ctx.fillStyle = "#111";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        let size = 110;
        do {
            ctx.font = `700 ${size}px Prompt, sans-serif`;
            size -= 4;
        } while (ctx.measureText(plateText).width > w - 50 && size > 30);
        ctx.fillText(plateText, w / 2, h / 2 + 6);
    });

    function setPlate(text) {
        if (text === plateText) return;
        plateText = text;
        plate.redraw();
    }

    // วาดตัวหนังสือใหม่เมื่อฟอนต์ Prompt โหลดเสร็จ
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => { signText.redraw(); plate.redraw(); });
    }

    // ---------- รถ ----------
    const CAR_COLORS = [0xff3d6e, 0x22d3ee, 0xa855f7, 0xfacc15, 0x4ade80, 0xf97316, 0xf1f5f9];
    const car = new THREE.Group();
    scene.add(car);
    const bodyMat = mat(CAR_COLORS[0], { roughness: 0.3, metalness: 0.5 });
    const glassMat = mat(0x1b2440, { roughness: 0.1, metalness: 0.8 });
    const tireMat = mat(0x151515, { roughness: 0.9 });

    const chassis = new THREE.Group();
    car.add(chassis);
    box(2.2, 0.5, 1.2, bodyMat, 0, 0.5, 0, chassis);
    box(1.15, 0.45, 1.05, glassMat, -0.15, 0.97, 0, chassis);
    box(1.0, 0.06, 1.08, bodyMat, -0.18, 1.2, 0, chassis);

    const headMat = glow(0xfff6d0, 1.5);
    const tailMat = glow(0xff2030, 1.2);
    for (const z of [-0.42, 0.42]) {
        box(0.04, 0.12, 0.24, headMat, 1.11, 0.58, z, chassis);
        box(0.04, 0.1, 0.22, tailMat, -1.11, 0.58, z, chassis);
    }

    const plateMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.56, 0.21),
        new THREE.MeshStandardMaterial({ map: plate.tex, roughness: 0.5 })
    );
    plateMesh.rotation.y = Math.PI / 2;
    plateMesh.position.set(1.106, 0.42, 0);
    chassis.add(plateMesh);

    const wheels = [];
    const wheelGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.2, 24);
    wheelGeo.rotateX(Math.PI / 2);
    const rimMat = mat(0xcfd3dc, { metalness: 0.9, roughness: 0.3 });
    const rimGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.21, 6);
    rimGeo.rotateX(Math.PI / 2);
    for (const x of [-0.7, 0.7]) {
        for (const z of [-0.55, 0.55]) {
            const w = new THREE.Mesh(wheelGeo, tireMat);
            w.castShadow = true;
            w.add(new THREE.Mesh(rimGeo, rimMat));
            w.position.set(x, 0.24, z);
            car.add(w);
            wheels.push(w);
        }
    }

    // ---------- สถานะ ----------
    const WAIT_X = -2.15;  // จุดจอดหน้าไม้กั้น
    const SPAWN_X = -10.5;
    const EXIT_X = 10.5;
    const OPEN_ANGLE = -THREE.MathUtils.degToRad(82);

    let isOpen = gateVisual.classList.contains("open");
    let armAngle = isOpen ? OPEN_ANGLE : 0;
    let armVel = 0;
    let carState = isOpen ? "gone" : "waiting"; // approaching | waiting | leaving | gone
    let carX = isOpen ? EXIT_X : WAIT_X;
    let carV = 0;
    let colorIdx = 0;
    let waveTime = 0;

    function spawnCar() {
        colorIdx = (colorIdx + 1) % CAR_COLORS.length;
        bodyMat.color.setHex(CAR_COLORS[colorIdx]);
        carX = SPAWN_X;
        carV = 0;
        carState = "approaching";
    }

    function applyGateState() {
        const nowOpen = gateVisual.classList.contains("open");
        if (nowOpen && !isOpen) waveTime = 2.6; // รปภ.โบกมือ
        isOpen = nowOpen;
        const c = isOpen ? 0x2ee66b : 0xff2e2e;
        lampMat.color.setHex(c);
        lampMat.emissive.setHex(c);
        lampLight.color.setHex(c);
        if (!isOpen && carState === "gone") spawnCar();
    }
    applyGateState();
    new MutationObserver(applyGateState).observe(gateVisual, { attributes: true, attributeFilter: ["class"] });

    // ---------- เมาส์ขยับมุมกล้องเล็กน้อย ----------
    let px = 0, py = 0, cx = 0, cy = 0;
    holder.addEventListener("pointermove", (e) => {
        const r = holder.getBoundingClientRect();
        px = (e.clientX - r.left) / r.width - 0.5;
        py = (e.clientY - r.top) / r.height - 0.5;
    });
    holder.addEventListener("pointerleave", () => { px = py = 0; });

    // ---------- ขนาด ----------
    function resize() {
        const w = holder.clientWidth;
        const h = holder.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        // จอแคบ: ถอยกล้องออกให้เห็นทั้งทางเข้า
        camera.fov = camera.aspect < 1.6 ? 48 : 38;
        camera.updateProjectionMatrix();
    }
    new ResizeObserver(resize).observe(holder);
    resize();

    // ---------- ลูป ----------
    const clock = new THREE.Clock();
    let visible = true;
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) clock.getDelta(); // ไม่ให้กระโดดหลังกลับมาเห็น
    }).observe(holder);

    // ความสูงที่ล้อยกขึ้นเมื่อทับลูกระนาด
    const bumpLift = (wheelX) => Math.max(0, 1 - Math.abs(wheelX - BUMP_X) / 0.3) * 0.07;

    function step(dt, t) {
        const txt = plateEl ? plateEl.textContent.trim() : "";
        if (!IGNORE.has(txt)) setPlate(txt);

        // ไม้กั้น: สปริงให้เด้งนิด ๆ
        const target = isOpen ? OPEN_ANGLE : 0;
        if (reduceMotion) {
            armAngle = target;
        } else {
            armVel += ((target - armAngle) * 60 - armVel * 9) * dt;
            armAngle += armVel * dt;
        }
        pivot.rotation.x = armAngle;

        // ไฟกระพริบ
        lampMat.emissiveIntensity = 1.4 + Math.sin(t * 6) * 0.8;
        lampLight.intensity = 2 + Math.sin(t * 6) * 1.2;
        beaconMat.emissiveIntensity = 1.2 + Math.max(0, Math.sin(t * 4)) * 2;

        // รปภ.โบกมือ
        if (waveTime > 0 && !reduceMotion) {
            waveTime -= dt;
            const up = Math.min(1, waveTime * 3, (2.6 - waveTime) * 4);
            waveArm.rotation.z = up * (2.5 + Math.sin(t * 12) * 0.35);
        } else {
            waveArm.rotation.z = 0;
        }

        // รถ
        const prevX = carX;
        const armUp = armAngle < OPEN_ANGLE * 0.7;

        if (carState === "approaching") {
            carX += (WAIT_X - carX) * Math.min(1, dt * 1.6);
            if (reduceMotion || Math.abs(WAIT_X - carX) < 0.01) { carX = WAIT_X; carState = "waiting"; }
        }
        if ((carState === "waiting" || carState === "approaching") && isOpen && armUp) {
            carState = "leaving";
            carV = 0;
        }
        if (carState === "leaving") {
            carV = Math.min(carV + dt * 4, 7);
            carX += carV * dt;
            if (carX >= EXIT_X) {
                carState = "gone";
                if (!isOpen) spawnCar();
            }
        }

        car.position.x = carX;
        const moved = carX - prevX;
        for (const w of wheels) w.rotation.z -= moved / 0.24;

        const front = bumpLift(carX + 0.7);
        const rear = bumpLift(carX - 0.7);
        car.position.y = (front + rear) / 2;
        car.rotation.z = (front - rear) / 1.4;

        // ย่อขนาดตอนเข้า/ออกขอบฉาก
        const edge = Math.min(
            THREE.MathUtils.clamp((carX - SPAWN_X) / 2, 0, 1),
            THREE.MathUtils.clamp((EXIT_X - carX) / 2, 0, 1)
        );
        car.scale.setScalar(Math.max(edge, 0.0001));
        car.visible = carState !== "gone";

        // ตัวรถโยกเบา ๆ ตอนวิ่ง
        const speed = Math.abs(moved) / Math.max(dt, 1e-3);
        chassis.position.y = Math.sin(t * 18) * 0.01 * Math.min(speed, 3);
        chassis.rotation.z = carState === "leaving" ? -Math.min(carV, 3) * 0.008 : 0;

        // กล้อง
        cx += (px - cx) * Math.min(1, dt * 4);
        cy += (py - cy) * Math.min(1, dt * 4);
        camera.position.set(
            CAM_BASE.x - cx * 2,
            CAM_BASE.y + cy * 1.2 + (reduceMotion ? 0 : Math.sin(t * 0.6) * 0.1),
            CAM_BASE.z + cx * 1.5
        );
        camera.lookAt(CAM_TARGET);
    }

    renderer.setAnimationLoop(() => {
        const dt = Math.min(clock.getDelta(), 0.05);
        if (!visible || document.hidden || !holder.clientWidth) return;
        step(dt, clock.elapsedTime);
        renderer.render(scene, camera);
    });
}
