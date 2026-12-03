// ======================================================
// รูปภาพแบบ 3D
// 1. การ์ดรูปตัวอย่างเอียงตามเมาส์ + แสงสะท้อน
// 2. เลือกรูปแล้ว: รูปลอยเข้ามาจากด้านหลัง + แถบ "กำลังอัปโหลด %"
// 3. กดตรวจสอบ: รูปบินเข้าจอคอมพิวเตอร์ 3D พร้อมเศษข้อมูล 0/1
// (ไม่แตะ logic ใน script.js — ฟังเหตุการณ์อย่างเดียว)
// ======================================================
(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const $ = (s) => document.querySelector(s);

    const photo = $("#photo3d");
    const card = photo && photo.querySelector(".photo3d-card");
    const previewImage = $("#previewImage");
    const resultImage = $("#resultImage");
    const bar = $("#uploadBar");
    const upText = $("#uploadText");
    const pc = $("#pc3d");
    const rig = pc && pc.querySelector(".pc-rig");
    const analyzeBtn = $("#analyzeBtn");
    const resultSection = $("#resultSection");

    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const retrigger = (el, cls) => {
        el.classList.remove(cls);
        void el.offsetWidth;
        el.classList.add(cls);
    };

    // --------------------------------------------------
    // 1. เอียงตามเมาส์
    // --------------------------------------------------
    function tilt(area, target, max, base = { rx: 0, ry: 0 }) {
        area.addEventListener("pointermove", (e) => {
            const r = area.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width;
            const y = (e.clientY - r.top) / r.height;
            target.style.setProperty("--rx", `${base.rx + (0.5 - y) * max}deg`);
            target.style.setProperty("--ry", `${base.ry + (x - 0.5) * max}deg`);
            target.style.setProperty("--gx", `${x * 100}%`);
            target.style.setProperty("--gy", `${y * 100}%`);
        });
        area.addEventListener("pointerleave", () => {
            target.style.removeProperty("--rx");
            target.style.removeProperty("--ry");
        });
    }

    if (!reduce) {
        if (card) tilt(card, card, 22);
        if (pc && rig) tilt(pc, rig, 18, { rx: 6, ry: -14 });
    }

    // --------------------------------------------------
    // 2. จำลองการอัปโหลดเมื่อเลือกรูป
    // --------------------------------------------------
    let uploadRun = 0;

    if (previewImage && photo && bar && upText) {
        previewImage.addEventListener("load", () => {
            const id = ++uploadRun;
            const duration = reduce ? 300 : 1100;
            const start = performance.now();

            photo.classList.remove("uploaded");
            retrigger(photo, "uploading");

            (function tick(now) {
                if (id !== uploadRun) return;
                const p = Math.min((now - start) / duration, 1);
                const pct = Math.round((1 - Math.pow(1 - p, 2.2)) * 100);

                bar.style.width = `${pct}%`;
                upText.textContent = p < 1 ? `กำลังอัปโหลด ${pct}%` : "อัปโหลดเสร็จแล้ว";

                if (p < 1) {
                    requestAnimationFrame(tick);
                } else {
                    setTimeout(() => {
                        if (id !== uploadRun) return;
                        photo.classList.remove("uploading");
                        retrigger(photo, "uploaded");
                    }, 250);
                }
            })(start);
        });
    }

    // --------------------------------------------------
    // 3. รูปบินเข้าจอคอมพิวเตอร์
    // --------------------------------------------------
    let flying = false;

    if (analyzeBtn && pc && resultSection && previewImage && resultImage) {
        // script.js ลงทะเบียน click ก่อนไฟล์นี้ ตอนนี้ผลลัพธ์จึงแสดงแล้ว
        analyzeBtn.addEventListener("click", () => {
            if (resultSection.classList.contains("hidden") || flying) return;
            flyToScreen();
        });
    }

    async function flyToScreen() {
        flying = true;
        pc.classList.remove("received");
        pc.classList.add("receiving");

        resultSection.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
        await wait(reduce ? 0 : 550);

        const from = previewImage.getBoundingClientRect();
        const to = resultImage.getBoundingClientRect();

        if (!reduce && from.width && from.height && to.width && to.height) {
            // ตำแหน่งรูปเมื่อย่อพอดีจอ (object-fit: contain)
            const aspect = from.width / from.height;
            let w = to.width;
            let h = w / aspect;
            if (h > to.height) {
                h = to.height;
                w = h * aspect;
            }
            const tx = to.left + (to.width - w) / 2 - from.left;
            const ty = to.top + (to.height - h) / 2 - from.top;
            const s = w / from.width;
            const ms = (1 + s) / 2;

            const ghost = document.createElement("img");
            ghost.src = previewImage.src;
            ghost.alt = "";
            ghost.className = "fly-ghost";
            Object.assign(ghost.style, {
                left: `${from.left}px`,
                top: `${from.top}px`,
                width: `${from.width}px`,
                height: `${from.height}px`,
            });
            document.body.appendChild(ghost);

            const tf = (x, y, z, rx, ry, rz, sc) =>
                `perspective(900px) translate3d(${x}px, ${y}px, ${z}px) ` +
                `rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${sc})`;

            const anim = ghost.animate(
                [
                    { transform: tf(0, 0, 0, 0, 0, 0, 1), filter: "brightness(1)", opacity: 1 },
                    { transform: tf(tx * 0.35, ty * 0.35 - 120, 160, 28, -24, -6, ms), filter: "brightness(1.15)", opacity: 1, offset: 0.45 },
                    { transform: tf(tx, ty, 0, 4, -14, 0, s), filter: "brightness(2.4)", opacity: 0.8 },
                ],
                { duration: 1100, easing: "cubic-bezier(.55,0,.35,1)", fill: "forwards" }
            );

            const trail = setInterval(() => {
                const r = ghost.getBoundingClientRect();
                for (let i = 0; i < 3; i++) {
                    spawnBit(r.left + Math.random() * r.width, r.top + Math.random() * r.height);
                }
            }, 45);

            try { await anim.finished; } catch (_) { /* ถูกยกเลิก */ }
            clearInterval(trail);
            ghost.remove();
        }

        pc.classList.remove("receiving");
        retrigger(pc, "received");
        flying = false;
    }

    function spawnBit(x, y) {
        const b = document.createElement("span");
        b.className = "data-bit";
        b.textContent = Math.random() < 0.5 ? "0" : "1";
        b.style.left = `${x}px`;
        b.style.top = `${y}px`;
        b.style.setProperty("--bx", `${(Math.random() - 0.5) * 60}px`);
        b.style.setProperty("--by", `${-20 - Math.random() * 50}px`);
        document.body.appendChild(b);
        b.addEventListener("animationend", () => b.remove());
    }
})();
