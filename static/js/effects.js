// ======================================================
// Effects: แอนิเมชันทั้งหมดของหน้าเว็บ (แยกจาก logic หลักใน script.js)
// ======================================================
(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const $ = (sel) => document.querySelector(sel);

    // เล่นแอนิเมชัน class ซ้ำได้ทุกครั้ง
    function retrigger(el, cls) {
        if (!el) return;
        el.classList.remove(cls);
        void el.offsetWidth; // บังคับ reflow ให้แอนิเมชันเริ่มใหม่
        el.classList.add(cls);
    }

    // --------------------------------------------------
    // 1. แสงตามเมาส์ (อยู่หลังกระจก จึงถูกเบลอแบบ liquid glass)
    // --------------------------------------------------
    if (!reduceMotion) {
        const glow = document.createElement("div");
        glow.className = "cursor-glow";
        document.body.appendChild(glow);

        let gx = window.innerWidth / 2, gy = window.innerHeight / 2;
        let tx = gx, ty = gy;

        window.addEventListener("pointermove", (e) => {
            tx = e.clientX;
            ty = e.clientY;
        });

        (function follow() {
            gx += (tx - gx) * 0.1;
            gy += (ty - gy) * 0.1;
            glow.style.transform = `translate(${gx}px, ${gy}px)`;
            requestAnimationFrame(follow);
        })();
    }

    // --------------------------------------------------
    // 2. การ์ดเอียง 3D + spotlight ตามเมาส์
    // --------------------------------------------------
    document.querySelectorAll(".upload-card, .result-card").forEach((card) => {
        card.addEventListener("pointermove", (e) => {
            const r = card.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width;
            const y = (e.clientY - r.top) / r.height;

            card.style.setProperty("--mx", `${x * 100}%`);
            card.style.setProperty("--my", `${y * 100}%`);

            if (!reduceMotion) {
                card.style.transform =
                    `perspective(1100px) rotateX(${(0.5 - y) * 5}deg) rotateY(${(x - 0.5) * 5}deg)`;
            }
        });

        card.addEventListener("pointerleave", () => {
            card.style.transform = "";
        });
    });

    // --------------------------------------------------
    // 3. Ripple เวลากดปุ่ม
    // --------------------------------------------------
    document.addEventListener("pointerdown", (e) => {
        const btn = e.target.closest("button");
        if (!btn || btn.disabled) return;

        const r = btn.getBoundingClientRect();
        const size = Math.max(r.width, r.height) * 2.2;
        const ripple = document.createElement("span");

        ripple.className = "ripple";
        ripple.style.width = ripple.style.height = `${size}px`;
        ripple.style.left = `${e.clientX - r.left - size / 2}px`;
        ripple.style.top = `${e.clientY - r.top - size / 2}px`;

        btn.appendChild(ripple);
        ripple.addEventListener("animationend", () => ripple.remove());
    });

    // --------------------------------------------------
    // 4. ลากรูปมาวาง (drag & drop) + เอฟเฟกต์ตอนลากผ่าน
    // --------------------------------------------------
    const uploadArea = $("#uploadArea");
    const imageInput = $("#imageInput");

    if (uploadArea && imageInput) {
        ["dragenter", "dragover"].forEach((type) =>
            uploadArea.addEventListener(type, (e) => {
                e.preventDefault();
                uploadArea.classList.add("dragover");
            })
        );

        uploadArea.addEventListener("dragleave", (e) => {
            if (!uploadArea.contains(e.relatedTarget)) {
                uploadArea.classList.remove("dragover");
            }
        });

        uploadArea.addEventListener("drop", (e) => {
            e.preventDefault();
            uploadArea.classList.remove("dragover");

            const files = e.dataTransfer && e.dataTransfer.files;
            if (files && files.length) {
                imageInput.files = files;
                imageInput.dispatchEvent(new Event("change"));
            }
        });
    }

    // --------------------------------------------------
    // 5. รูปตัวอย่างเด้งเข้ามา
    // --------------------------------------------------
    const previewImage = $("#previewImage");
    if (previewImage) {
        previewImage.addEventListener("load", () => retrigger(previewImage, "pop-in"));
    }

    // --------------------------------------------------
    // 6. สแกนป้ายทะเบียน + ถอดรหัสตัวอักษร
    // --------------------------------------------------
    const plate = $("#plateNumber");
    const resultSection = $("#resultSection");
    const LOADING_TEXT = "กำลังอ่านป้ายทะเบียน...";
    const FAIL_TEXT = "ไม่สามารถอ่านทะเบียนได้";
    const GLYPHS = "กขคฆงจฉชซฌญฎฏฐฑฒณดตถทธนบปผฝพฟภมยรลวศษสหฬอฮ0123456789";

    let scrambling = null; // { final, finish() }

    const plateObserver = new MutationObserver(() => {
        if (!scrambling) handlePlate();
    });

    function handlePlate() {
        const text = plate.textContent.trim();

        if (text === LOADING_TEXT) {
            document.body.classList.add("is-scanning");
            resultSection.classList.add("scanning");
            plate.classList.add("loading");
            return;
        }

        document.body.classList.remove("is-scanning");
        resultSection.classList.remove("scanning");
        plate.classList.remove("loading");

        if (text === FAIL_TEXT) {
            retrigger(plate, "shake");
            return;
        }

        if (text && text !== "-") {
            scramble(text);
        }
    }

    function scramble(finalText) {
        if (reduceMotion) {
            retrigger(plate, "reveal");
            return;
        }

        const duration = 1100;
        const start = performance.now();

        const finish = () => {
            plate.textContent = finalText;
            plateObserver.takeRecords(); // ไม่ให้ observer เห็นการเปลี่ยนของเราเอง
            scrambling = null;
            retrigger(plate, "reveal");
            burst(plate, 36);
        };

        scrambling = { finish };
        let lastOut = plate.textContent;

        (function frame(now) {
            if (!scrambling) return;

            // script.js เปลี่ยนข้อความระหว่างถอดรหัส (เช่น เริ่มสแกนใหม่) → หยุดแล้วใช้ข้อความใหม่
            if (plate.textContent !== lastOut) {
                scrambling = null;
                handlePlate();
                return;
            }

            const p = Math.min((now - start) / duration, 1);
            const revealed = Math.floor(p * finalText.length);
            let out = "";

            for (let i = 0; i < finalText.length; i++) {
                out += i < revealed || finalText[i] === " "
                    ? finalText[i]
                    : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
            }

            plate.textContent = out;
            lastOut = out;
            plateObserver.takeRecords();

            if (p < 1) requestAnimationFrame(frame);
            else finish();
        })(start);
    }

    if (plate && resultSection) {
        plateObserver.observe(plate, { childList: true, characterData: true, subtree: true });

        // ถ้ากดปุ่มเพิ่มทะเบียนระหว่างถอดรหัส ให้แสดงเลขจริงทันทีก่อน script.js อ่านค่า
        document.addEventListener("click", (e) => {
            if (scrambling && e.target.closest("#addVehicleBtn")) {
                scrambling.finish();
            }
        }, true);
    }

    // --------------------------------------------------
    // 7. กล่องสถานะเด้งทุกครั้งที่ข้อความเปลี่ยน
    // --------------------------------------------------
    const statusBox = $("#statusBox");
    if (statusBox) {
        new MutationObserver(() => retrigger(statusBox, "pop"))
            .observe(statusBox, { childList: true, characterData: true, subtree: true });
    }

    // --------------------------------------------------
    // 8. ไม้กั้น: เปิดแล้วมีแสงเขียว + พลุอนุภาค
    // --------------------------------------------------
    const gateVisual = $("#gateVisual");
    if (gateVisual) {
        let wasOpen = gateVisual.classList.contains("open");

        new MutationObserver(() => {
            const isOpen = gateVisual.classList.contains("open");
            if (isOpen === wasOpen) return;
            wasOpen = isOpen;

            retrigger(gateVisual, isOpen ? "flash-open" : "flash-close");

            if (isOpen) {
                setTimeout(() => burst(gateVisual, 60), 450);
            }
        }).observe(gateVisual, { attributes: true, attributeFilter: ["class"] });
    }

    // --------------------------------------------------
    // พลุอนุภาค
    // --------------------------------------------------
    const BURST_COLORS = ["#ff3d6e", "#a855f7", "#22d3ee", "#facc15", "#4ade80", "#ffffff"];

    function burst(el, count) {
        if (reduceMotion || !el) return;

        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;

        for (let i = 0; i < count; i++) {
            const p = document.createElement("span");
            const angle = Math.random() * Math.PI * 2;
            const dist = 80 + Math.random() * 200;
            const size = 4 + Math.random() * 8;

            p.className = "particle";
            p.style.left = `${cx}px`;
            p.style.top = `${cy}px`;
            p.style.width = p.style.height = `${size}px`;
            p.style.background = BURST_COLORS[i % BURST_COLORS.length];
            p.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
            p.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
            p.style.setProperty("--rot", `${Math.random() * 720 - 360}deg`);
            p.style.animationDuration = `${700 + Math.random() * 600}ms`;

            if (Math.random() > 0.5) p.style.borderRadius = "2px";

            document.body.appendChild(p);
            p.addEventListener("animationend", () => p.remove());
        }
    }
})();
