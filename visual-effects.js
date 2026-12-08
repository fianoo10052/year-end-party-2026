/* YEAR END PARTY 2026 — lightweight decorative effects.
   This file does not access Supabase or alter RSVP/admin application logic. */
(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const isMobile = window.matchMedia("(max-width: 760px)");

  // Scroll reveal: observe existing and asynchronously-rendered guest entries.
  function initScrollReveal() {
    if (reducedMotion.matches || !("IntersectionObserver" in window)) return;

    const selectors = [
      ".section-label",
      ".occasion-grid > *",
      ".details-grid article",
      ".location-copy",
      ".map-frame",
      ".seat-container",
      ".registration-intro",
      ".rsvp-form",
      ".guest-heading",
      ".guest-item",
      ".admin-panel",
      ".finale > *"
    ].join(",");

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("fx-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

    const observeRevealItems = root => {
      if (root.nodeType !== 1) return;
      if (root.matches(selectors) && !root.classList.contains("fx-reveal")) {
        root.classList.add("fx-reveal");
        revealObserver.observe(root);
      }
      root.querySelectorAll(selectors).forEach(element => {
        if (element.classList.contains("fx-reveal")) return;
        element.classList.add("fx-reveal");
        revealObserver.observe(element);
      });
    };

    document.documentElement.classList.add("fx-motion-ready");
    observeRevealItems(document.body);

    // Guest list rows are inserted by the original RSVP application.
    const guestList = document.getElementById("guestList");
    if (guestList && "MutationObserver" in window) {
      const listObserver = new MutationObserver(records => {
        records.forEach(record => record.addedNodes.forEach(observeRevealItems));
      });
      listObserver.observe(guestList, { childList: true, subtree: true });
    }
  }

  // Low-density particles, drawn on one canvas with a capped pixel ratio.
  function initGoldParticles() {
    if (reducedMotion.matches || !document.body) return;

    const canvas = document.createElement("canvas");
    canvas.id = "gold-particle-layer";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    const context = canvas.getContext("2d", { alpha: true });
    if (!context) {
      canvas.remove();
      return;
    }

    let width = 0;
    let height = 0;
    let frame = 0;
    let lastTime = 0;
    const particles = [];
    const particleCount = isMobile.matches ? 34 : 68;

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function seedParticles() {
      particles.length = 0;
      for (let index = 0; index < particleCount; index += 1) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: 0.7 + Math.random() * 1.3,
          alpha: 0.24 + Math.random() * 0.38,
          drift: 0.12 + Math.random() * 0.26,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    function draw(time) {
      if (document.hidden) {
        frame = 0;
        return;
      }
      const elapsed = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
      lastTime = time;
      context.clearRect(0, 0, width, height);

      particles.forEach(particle => {
        particle.y -= particle.drift * elapsed * 15;
        particle.x += Math.sin(time * 0.00018 + particle.phase) * elapsed * 3.0;
        if (particle.y < -4) {
          particle.y = height + 4;
          particle.x = Math.random() * width;
        }
        context.beginPath();
        const eternityMode = document.documentElement.classList.contains("eternity-mode");
        context.fillStyle = eternityMode
          ? `rgba(143, 231, 255, ${particle.alpha})`
          : `rgba(246, 215, 157, ${particle.alpha})`;
        context.shadowColor = eternityMode
          ? "rgba(65, 199, 239, 0.58)"
          : "rgba(238, 194, 112, 0.38)";
        context.shadowBlur = 6;
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fill();
      });
      context.shadowBlur = 0;
      frame = window.requestAnimationFrame(draw);
    }

    resize();
    seedParticles();
    frame = window.requestAnimationFrame(draw);

    window.addEventListener("resize", () => {
      resize();
      seedParticles();
    }, { passive: true });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
        lastTime = 0;
      } else if (!document.hidden && !frame) {
        frame = window.requestAnimationFrame(draw);
      }
    });
  }

  // Very small hero background offset, updated at most once per animation frame.
  function initGentleParallax() {
    if (reducedMotion.matches) return;
    const hero = document.querySelector(".hero");
    if (!hero) return;

    let queued = false;
    const update = () => {
      const rect = hero.getBoundingClientRect();
      const progress = Math.max(-1, Math.min(1, -rect.top / Math.max(rect.height, 1)));
      const offset = Math.max(-9, Math.min(9, progress * 9));
      hero.style.setProperty("--hero-parallax-offset", `${offset.toFixed(2)}px`);
      queued = false;
    };
    const requestUpdate = () => {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate, { passive: true });
    update();
  }

  // The original app reveals the pass by removing its hidden attribute.
  // Animate only that visual state change; do not intercept the RSVP flow.
  function initGuestPassAnimation() {
    const pass = document.getElementById("eventPass");
    if (!pass || reducedMotion.matches || !("MutationObserver" in window)) return;

    const animatePass = () => {
      if (pass.hidden) return;
      pass.classList.remove("fx-pass-enter");
      void pass.offsetWidth;
      pass.classList.add("fx-pass-enter");
    };

    const passObserver = new MutationObserver(records => {
      if (records.some(record => record.attributeName === "hidden")) animatePass();
    });
    passObserver.observe(pass, { attributes: true, attributeFilter: ["hidden"] });
  }

  function initEternityAudioTheme() {
    const audio = document.getElementById("bg-music");
    if (!audio) return;
    const activate = () => document.documentElement.classList.add("eternity-mode");
    const deactivate = () => document.documentElement.classList.remove("eternity-mode");
    audio.addEventListener("play", activate);
    audio.addEventListener("pause", deactivate);
    audio.addEventListener("ended", deactivate);
    if (!audio.paused) activate();
  }

  function init() {
    initEternityAudioTheme();
    initScrollReveal();
    initGoldParticles();
    initGentleParallax();
    initGuestPassAnimation();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
