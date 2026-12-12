
"use strict";

/* =========================================
   GLOBAL SETTINGS
========================================= */

const $ = selector => document.querySelector(selector);

const $$ = selector => document.querySelectorAll(selector);

const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;

const desktopPointer = window.matchMedia(
    "(hover: hover) and (pointer: fine)"
).matches;

$("#year").textContent = new Date().getFullYear();

/* =========================================
   PROFILE IMAGE
========================================= */

const profileImage = $("#profileImage");

const initials = $(".initials");

function checkProfileImage() {

    const loaded =
        profileImage.complete &&
        profileImage.naturalWidth > 0;

    profileImage.hidden = !loaded;

    initials.hidden = loaded;
}

profileImage.addEventListener(
    "load",
    checkProfileImage
);

profileImage.addEventListener(
    "error",
    checkProfileImage
);

checkProfileImage();

/* =========================================
   OPTIONAL UX IMAGES
========================================= */

$$("img[data-src]").forEach(image => {

    image.addEventListener("load", () => {
        image.hidden = false;
    });

    image.addEventListener("error", () => {
        image.hidden = true;
    });

    image.src = image.dataset.src;

    if (image.complete && image.naturalWidth > 0) {
        image.hidden = false;
    }

});

/* =========================================
   MOBILE NAVIGATION
========================================= */

const menuToggle = $("#menuToggle");

const navLinks = $("#navLinks");

function closeMenu() {

    navLinks.classList.remove("open");

    menuToggle.classList.remove("open");

    menuToggle.setAttribute(
        "aria-expanded",
        "false"
    );
}

menuToggle.addEventListener("click", () => {

    const open = navLinks.classList.toggle("open");

    menuToggle.classList.toggle("open", open);

    menuToggle.setAttribute(
        "aria-expanded",
        String(open)
    );

});

$$(".nav-links a").forEach(link => {

    link.addEventListener("click", closeMenu);

});

document.addEventListener("click", event => {

    if (!event.target.closest(".navbar")) {
        closeMenu();
    }

});

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
        closeMenu();
    }

});

window.addEventListener("resize", () => {

    if (window.innerWidth > 1000) {
        closeMenu();
    }

});

/* =========================================
   CUSTOM GOLDEN CURSOR
========================================= */

if (desktopPointer && !reducedMotion) {

    const ring = $("#cursorRing");

    const dot = $("#cursorDot");

    let mouseX = 0;
    let mouseY = 0;

    let ringX = 0;
    let ringY = 0;

    let active = false;

    window.addEventListener("pointermove", event => {

        if (event.pointerType === "touch") return;

        mouseX = event.clientX;

        mouseY = event.clientY;

        if (!active) {

            ringX = mouseX;
            ringY = mouseY;

            active = true;
        }

        document.body.classList.add("custom-cursor");

        dot.style.left = `${mouseX}px`;

        dot.style.top = `${mouseY}px`;

        ring.classList.toggle(
            "hover",
            Boolean(event.target.closest("a, button"))
        );

        document.documentElement.style.setProperty(
            "--mouse-x",
            `${mouseX / innerWidth * 100}%`
        );

        document.documentElement.style.setProperty(
            "--mouse-y",
            `${mouseY / innerHeight * 100}%`
        );

    }, { passive: true });

    function hideCursor() {

        active = false;

        document.body.classList.remove("custom-cursor");

        ring.classList.remove("pressed");
    }

    document.documentElement.addEventListener(
        "pointerleave",
        hideCursor
    );

    window.addEventListener(
        "blur",
        hideCursor
    );

    window.addEventListener("pointerdown", () => {

        ring.classList.add("pressed");

    });

    window.addEventListener("pointerup", () => {

        ring.classList.remove("pressed");

    });

    function animateCursor() {

        if (active) {

            ringX += (mouseX - ringX) * .16;

            ringY += (mouseY - ringY) * .16;

            ring.style.left = `${ringX}px`;

            ring.style.top = `${ringY}px`;
        }

        requestAnimationFrame(animateCursor);
    }

    animateCursor();

}

/* =========================================
   TYPING ANIMATION
========================================= */

const typingText = $("#typingText");

const words = [

    "Computer Vision",

    "Deep Learning",

    "Artificial Intelligence",

    "Medical Image Analysis",

    "Explainable AI"

];

let wordIndex = 0;

let charIndex = words[0].length;

let deleting = true;

function typeWriter() {

    const word = words[wordIndex];

    if (deleting) {

        charIndex--;

    } else {

        charIndex++;
    }

    typingText.textContent =
        word.substring(0, charIndex);

    let speed = deleting ? 40 : 75;

    if (!deleting && charIndex === word.length) {

        deleting = true;

        speed = 1700;

    } else if (deleting && charIndex === 0) {

        deleting = false;

        wordIndex = (wordIndex + 1) % words.length;

        speed = 300;
    }

    setTimeout(typeWriter, speed);
}

if (!reducedMotion) {

    setTimeout(typeWriter, 1800);

}

/* =========================================
   SCROLL REVEAL ANIMATION
========================================= */

if (
    "IntersectionObserver" in window &&
    !reducedMotion
) {

    document.documentElement.classList.add("js-motion");

    const revealObserver = new IntersectionObserver(

        (entries, observer) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("visible");

                    observer.unobserve(entry.target);
                }

            });

        },

        { threshold: .06 }

    );

    $$(".reveal").forEach(element => {

        revealObserver.observe(element);

    });

}

/* =========================================
   RESEARCH COUNTERS
========================================= */

function animateCounter(element) {

    const target = Number(element.dataset.count);

    const decimals = Number(
        element.dataset.decimals || 0
    );

    const suffix = element.dataset.suffix || "";

    const formatter = new Intl.NumberFormat("en-US", {

        minimumFractionDigits: decimals,

        maximumFractionDigits: decimals

    });

    if (reducedMotion) {

        element.textContent =
            formatter.format(target) + suffix;

        return;
    }

    let start = null;

    const duration = 1400;

    function update(time) {

        if (start === null) {
            start = time;
        }

        const progress = Math.min(
            (time - start) / duration,
            1
        );

        const eased =
            1 - Math.pow(1 - progress, 3);

        element.textContent =
            formatter.format(target * eased) + suffix;

        if (progress < 1) {

            requestAnimationFrame(update);

        }

    }

    requestAnimationFrame(update);
}

if ("IntersectionObserver" in window) {

    const counterObserver = new IntersectionObserver(

        (entries, observer) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    animateCounter(entry.target);

                    observer.unobserve(entry.target);
                }

            });

        },

        { threshold: .3 }

    );

    $$("[data-count]").forEach(element => {

        counterObserver.observe(element);

    });

}

/* =========================================
   RESEARCH PERFORMANCE BARS
========================================= */

const metricBars = $$(".metric-track i");

function fillBar(bar) {

    bar.style.width = bar.dataset.width + "%";

}

if ("IntersectionObserver" in window) {

    const barObserver = new IntersectionObserver(

        (entries, observer) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    fillBar(entry.target);

                    observer.unobserve(entry.target);
                }

            });

        },

        { threshold: .1 }

    );

    metricBars.forEach(bar => {

        barObserver.observe(bar);

    });

} else {

    metricBars.forEach(fillBar);

}

/* =========================================
   FLYING CAT SCROLL PROGRESS
========================================= */

const flyingCat = $("#flyingCat");

const catPercent = $("#catPercent");

const catTrackFill = $("#catTrackFill");

const scrollProgress = $("#scrollProgress");

const header = $("#header");

let scrollFrame = null;

let flyingTimer = null;

let previousScroll = window.scrollY;

const navigationLinks = Array.from(
    $$(".nav-links a")
);

const sections = navigationLinks

    .map(link => document.querySelector(link.hash))

    .filter(Boolean);

function updateNavigation() {

    let current = "home";

    sections.forEach(section => {

        if (section.getBoundingClientRect().top <= 150) {

            current = section.id;

        }

    });

    navigationLinks.forEach(link => {

        const active =
            link.hash === `#${current}`;

        link.classList.toggle("active", active);

        if (active) {

            link.setAttribute(
                "aria-current",
                "location"
            );

        } else {

            link.removeAttribute("aria-current");

        }

    });

}

function updateScroll() {

    const scrollTop = window.scrollY;

    const maxScroll =
        document.documentElement.scrollHeight -
        window.innerHeight;

    const progress = maxScroll > 0

        ? Math.max(
            0,
            Math.min(scrollTop / maxScroll, 1)
        )

        : 0;

    scrollProgress.style.transform =
        `scaleX(${progress})`;

    catTrackFill.style.transform =
        `scaleY(${progress})`;

    flyingCat.style.top =
        `${18 + progress * 64}%`;

    catPercent.textContent =
        `${Math.round(progress * 100)}%`;

    header.classList.toggle(
        "scrolled",
        scrollTop > 30
    );

    if (
        Math.abs(scrollTop - previousScroll) > 1 &&
        !reducedMotion
    ) {

        flyingCat.classList.add("flying");

        clearTimeout(flyingTimer);

        flyingTimer = setTimeout(() => {

            flyingCat.classList.remove("flying");

        }, 220);

    }

    previousScroll = scrollTop;

    updateNavigation();

    scrollFrame = null;
}

window.addEventListener("scroll", () => {

    if (scrollFrame === null) {

        scrollFrame =
            requestAnimationFrame(updateScroll);

    }

}, { passive: true });

window.addEventListener(
    "resize",
    updateScroll
);

window.addEventListener(
    "load",
    updateScroll
);

flyingCat.addEventListener("click", () => {

    window.scrollTo({

        top: 0,

        behavior: reducedMotion
            ? "auto"
            : "smooth"

    });

});

updateScroll();

/* =========================================
   UX PROJECT FILTER
========================================= */

const filters = $$(".filter");

const designCards = $$(".design-card");

filters.forEach(button => {

    button.addEventListener("click", () => {

        const selected = button.dataset.filter;

        filters.forEach(filter => {

            const active = filter === button;

            filter.classList.toggle(
                "active",
                active
            );

            filter.setAttribute(
                "aria-pressed",
                String(active)
            );

        });

        let count = 0;

        designCards.forEach(card => {

            const matches =
                selected === "all" ||
                card.dataset.category === selected;

            card.hidden = !matches;

            if (matches) {

                count++;

                card.classList.add("visible");

                if (!reducedMotion && card.animate) {

                    card.animate(

                        [
                            {
                                opacity: 0,
                                transform: "translateY(8px)"
                            },

                            {
                                opacity: 1,
                                transform: "translateY(0)"
                            }
                        ],

                        {
                            duration: 350,
                            easing: "ease-out"
                        }

                    );

                }

            }

        });

        $("#galleryCount").textContent =

            `${String(count).padStart(2, "0")} ` +

            `${count === 1 ? "PROJECT" : "PROJECTS"}`;

        requestAnimationFrame(updateScroll);

    });

});

/* =========================================
   COPY EMAIL
========================================= */

const toast = $("#toast");

let toastTimer;

function showToast(message) {

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {

        toast.classList.remove("show");

    }, 2800);

}

$("#copyEmail").addEventListener("click", async () => {

    const email = "sabrinac223241@gmail.com";

    try {

        await navigator.clipboard.writeText(email);

        showToast("Email copied successfully.");

    } catch {

        showToast(email);

    }

});

/* =========================================
   CINEMATIC BACKGROUND
   GOLDEN PARTICLES + FLOWING WAVES
========================================= */

const backgroundCanvas = $("#backgroundCanvas");

const bg = backgroundCanvas.getContext("2d");

if (bg) {

    let width = 0;

    let height = 0;

    let particles = [];

    let frame = null;

    let lastTime = null;

    let elapsed = 0;

    function resizeBackground() {

        width = window.innerWidth;

        height = window.innerHeight;

        const dpr = Math.min(
            window.devicePixelRatio || 1,
            2
        );

        backgroundCanvas.width =
            Math.round(width * dpr);

        backgroundCanvas.height =
            Math.round(height * dpr);

        bg.setTransform(
            dpr, 0, 0, dpr, 0, 0
        );

        const count =
            width < 600 ? 22 : 55;

        particles = Array.from(

            { length: count },

            () => ({

                x: Math.random() * width,

                y: Math.random() * height,

                radius: Math.random() * 1.3 + .4,

                vx: (Math.random() - .5) * .2,

                vy: (Math.random() - .5) * .2,

                phase: Math.random() * Math.PI * 2

            })

        );

    }

    function drawWaves(time) {

        const waveCount = width < 600 ? 4 : 7;

        const amplitude = width < 600 ? 45 : 95;

        const baseY = height * .65;

        bg.lineWidth = .7;

        for (let line = 0; line < waveCount; line++) {

            bg.beginPath();

            for (let x = -20; x <= width + 20; x += 12) {

                const y =

                    baseY +

                    Math.sin(
                        x / 280 +
                        time * .00016 +
                        line * .13
                    ) * amplitude +

                    Math.cos(
                        x / 500 -
                        time * .0001
                    ) * 35 +

                    line * 19;

                if (x === -20) {

                    bg.moveTo(x, y);

                } else {

                    bg.lineTo(x, y);

                }

            }

            bg.strokeStyle =
                `rgba(214,174,133,${.025 + line * .005})`;

            bg.stroke();

        }

    }

    function drawBackground(time = 0) {

        const delta = lastTime === null

            ? 16

            : Math.min(time - lastTime, 50);

        lastTime = time;

        if (!reducedMotion) {

            elapsed += delta;

        }

        bg.clearRect(
            0, 0, width, height
        );

        drawWaves(elapsed);

        particles.forEach(particle => {

            if (!reducedMotion) {

                particle.x =

                    (
                        particle.x +
                        particle.vx * delta / 16 +
                        width
                    ) % width;

                particle.y =

                    (
                        particle.y +
                        particle.vy * delta / 16 +
                        height
                    ) % height;

            }

            const opacity = reducedMotion

                ? .3

                : .15 + (
                    Math.sin(
                        elapsed * .001 +
                        particle.phase
                    ) + 1
                ) * .16;

            bg.beginPath();

            bg.arc(

                particle.x,

                particle.y,

                particle.radius,

                0,

                Math.PI * 2

            );

            bg.fillStyle =
                `rgba(214,174,133,${opacity})`;

            bg.fill();

        });

        if (!reducedMotion && !document.hidden) {

            frame = requestAnimationFrame(
                drawBackground
            );

        } else {

            frame = null;

        }

    }

    function restartBackground() {

        cancelAnimationFrame(frame);

        lastTime = null;

        resizeBackground();

        drawBackground();

    }

    window.addEventListener(
        "resize",
        restartBackground
    );

    document.addEventListener(

        "visibilitychange",

        () => {

            cancelAnimationFrame(frame);

            frame = null;

            lastTime = null;

            if (!document.hidden) {

                drawBackground();

            }

        }

    );

    restartBackground();

}

/* =========================================
   INTERACTIVE 3D NEURAL NETWORK
========================================= */

const neuralCanvas = $("#neuralCanvas");

const ctx = neuralCanvas.getContext("2d");

if (ctx) {

    const stage = neuralCanvas.parentElement;

    let width = 0;

    let height = 0;

    let nodes = [];

    let edges = [];

    let rotation = 0;

    let frame = null;

    let previousTime = null;

    let visible = true;

    let pointerX = 0;

    let pointerY = 0;

    let targetX = 0;

    let targetY = 0;

    function createNetwork() {

        nodes = [];

        edges = [];

        const count =
            window.innerWidth < 600 ? 42 : 72;

        const goldenAngle =
            Math.PI * (3 - Math.sqrt(5));

        for (let i = 0; i < count; i++) {

            const y =
                1 - i / (count - 1) * 2;

            const radius =
                Math.sqrt(1 - y * y);

            const angle =
                i * goldenAngle;

            nodes.push({

                x: Math.cos(angle) * radius,

                y: y,

                z: Math.sin(angle) * radius

            });

        }

        for (let i = 0; i < nodes.length; i++) {

            for (let j = i + 1; j < nodes.length; j++) {

                const a = nodes[i];

                const b = nodes[j];

                const distance = Math.hypot(

                    a.x - b.x,

                    a.y - b.y,

                    a.z - b.z

                );

                if (distance < .6) {

                    edges.push([i, j]);

                }

            }

        }

    }

    function resizeNetwork() {

        const rect =
            stage.getBoundingClientRect();

        width = rect.width;

        height = rect.height;

        const dpr = Math.min(
            window.devicePixelRatio || 1,
            2
        );

        neuralCanvas.width =
            Math.round(width * dpr);

        neuralCanvas.height =
            Math.round(height * dpr);

        ctx.setTransform(
            dpr, 0, 0, dpr, 0, 0
        );

        drawNetwork();

    }

    function project(node) {

        const angleY =
            rotation + pointerX * .35;

        const angleX =
            .2 + pointerY * .25;

        const x =

            node.x * Math.cos(angleY) -

            node.z * Math.sin(angleY);

        const z =

            node.x * Math.sin(angleY) +

            node.z * Math.cos(angleY);

        const y =

            node.y * Math.cos(angleX) -

            z * Math.sin(angleX);

        const depth =

            node.y * Math.sin(angleX) +

            z * Math.cos(angleX);

        const scale = 3 / (3 + depth);

        const radius =
            Math.min(width, height) * .39;

        return {

            x: width / 2 + x * radius * scale,

            y: height / 2 + y * radius * scale,

            scale: scale,

            depth: depth

        };

    }

    function drawNetwork() {

        ctx.clearRect(
            0, 0, width, height
        );

        pointerX += (targetX - pointerX) * .04;

        pointerY += (targetY - pointerY) * .04;

        const projected = nodes.map(project);

        ctx.lineWidth = .7;

        edges.forEach(([a, b]) => {

            const p1 = projected[a];

            const p2 = projected[b];

            ctx.strokeStyle =
                "rgba(214,174,133,.15)";

            ctx.beginPath();

            ctx.moveTo(p1.x, p1.y);

            ctx.lineTo(p2.x, p2.y);

            ctx.stroke();

        });

        projected.forEach((point, index) => {

            const radius =

                (index % 8 === 0 ? 2.6 : 1.5) *

                point.scale;

            ctx.beginPath();

            ctx.arc(

                point.x,

                point.y,

                radius,

                0,

                Math.PI * 2

            );

            ctx.fillStyle = index % 8 === 0

                ? "#e8c6a2"

                : "#d6ae8580";

            if (index % 8 === 0) {

                ctx.shadowBlur = 8;

                ctx.shadowColor = "#d6ae85";

            }

            ctx.fill();

            ctx.shadowBlur = 0;

        });

    }

    function animateNetwork(time) {

        if (!visible || document.hidden) {

            frame = null;

            previousTime = null;

            return;

        }

        const delta = previousTime === null

            ? 16

            : Math.min(time - previousTime, 50);

        previousTime = time;

        rotation += delta * .00014;

        drawNetwork();

        frame = requestAnimationFrame(
            animateNetwork
        );

    }

    function stopNetwork() {

        cancelAnimationFrame(frame);

        frame = null;

        previousTime = null;

    }

    function startNetwork() {

        if (reducedMotion) {

            drawNetwork();

            return;

        }

        if (
            frame === null &&
            visible &&
            !document.hidden
        ) {

            frame = requestAnimationFrame(
                animateNetwork
            );

        }

    }

    if (desktopPointer && !reducedMotion) {

        stage.addEventListener(

            "pointermove",

            event => {

                const rect =
                    stage.getBoundingClientRect();

                targetX =

                    (event.clientX - rect.left) /

                    rect.width * 2 - 1;

                targetY =

                    (event.clientY - rect.top) /

                    rect.height * 2 - 1;

            }

        );

        stage.addEventListener(

            "pointerleave",

            () => {

                targetX = 0;

                targetY = 0;

            }

        );

    }

    if ("IntersectionObserver" in window) {

        const observer = new IntersectionObserver(

            entries => {

                visible = entries[0].isIntersecting;

                if (visible) {

                    startNetwork();

                } else {

                    stopNetwork();

                }

            },

            { threshold: .05 }

        );

        observer.observe(stage);

    }

    if ("ResizeObserver" in window) {

        const observer = new ResizeObserver(
            resizeNetwork
        );

        observer.observe(stage);

    } else {

        window.addEventListener(
            "resize",
            resizeNetwork
        );

    }

    document.addEventListener(

        "visibilitychange",

        () => {

            if (document.hidden) {

                stopNetwork();

            } else {

                startNetwork();

            }

        }

    );

    createNetwork();

    resizeNetwork();

    startNetwork();

}
