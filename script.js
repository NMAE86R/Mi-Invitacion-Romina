/* =========================================================
   ROMINA — Bautizo & 8 Años | Script
   ========================================================= */
(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------
     1) PANTALLA DE CARGA
     --------------------------------------------------------- */
  var loader = document.getElementById("loader");
  var loaderFill = document.getElementById("loader-fill");

  function hideLoader() {
    if (loaderFill) loaderFill.style.width = "100%";
    setTimeout(function () {
      if (loader) {
        loader.classList.add("is-hidden");
        document.body.style.overflow = "";
      }
    }, 350);
  }

  document.body.style.overflow = "hidden";
  // Aseguramos un mínimo de tiempo para disfrutar la animación del nombre
  var minTimeReached = false;
  var pageLoaded = false;

  setTimeout(function () {
    minTimeReached = true;
    if (pageLoaded) hideLoader();
  }, prefersReducedMotion ? 600 : 2400);

  window.addEventListener("load", function () {
    pageLoaded = true;
    if (minTimeReached) hideLoader();
  });
  // Fallback de seguridad por si "load" tarda demasiado
  setTimeout(function () {
    pageLoaded = true;
    if (minTimeReached) hideLoader();
  }, 4500);

  /* Chispas suaves en la pantalla de carga */
  var loaderCanvas = document.getElementById("loader-canvas");
  if (loaderCanvas && !prefersReducedMotion) {
    var lctx = loaderCanvas.getContext("2d");
    var lw, lh, lsparks = [];

    function resizeLoaderCanvas() {
      lw = loaderCanvas.width = loaderCanvas.offsetWidth * devicePixelRatio;
      lh = loaderCanvas.height = loaderCanvas.offsetHeight * devicePixelRatio;
    }
    resizeLoaderCanvas();
    window.addEventListener("resize", resizeLoaderCanvas);

    var sparkCount = 26;
    for (var i = 0; i < sparkCount; i++) {
      lsparks.push({
        x: Math.random(),
        y: Math.random(),
        r: Math.random() * 2 + 0.6,
        speed: Math.random() * 0.00015 + 0.00004,
        phase: Math.random() * Math.PI * 2
      });
    }

    function drawLoaderSparks(t) {
      if (!lctx) return;
      lctx.clearRect(0, 0, lw, lh);
      lsparks.forEach(function (s) {
        var twinkle = (Math.sin(t * s.speed * 6 + s.phase) + 1) / 2;
        lctx.beginPath();
        lctx.arc(s.x * lw, s.y * lh, s.r * devicePixelRatio, 0, Math.PI * 2);
        lctx.fillStyle = "rgba(201,166,107," + (0.15 + twinkle * 0.5) + ")";
        lctx.fill();
      });
      if (!loader.classList.contains("is-hidden")) {
        requestAnimationFrame(drawLoaderSparks);
      }
    }
    requestAnimationFrame(drawLoaderSparks);
  }

  /* ---------------------------------------------------------
     2) BARRA DE PROGRESO DE LECTURA
     --------------------------------------------------------- */
  var progressFill = document.getElementById("scroll-progress-fill");

  function updateScrollProgress() {
    var scrollTop = window.scrollY;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    var pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (progressFill) progressFill.style.width = pct + "%";
  }

  /* ---------------------------------------------------------
     3) REVELADO AL HACER SCROLL
     --------------------------------------------------------- */
  var revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------------------------------------------------------
     4) TRANSICIÓN DE COLOR ENTRE SECCIONES (bautizo -> invierno)
     --------------------------------------------------------- */
  var bridge = document.getElementById("bridge");
  var bgLayer = document.getElementById("bg-layer");

  var COLOR_START_TOP = [241, 227, 203];   // --bautizo-cream-deep
  var COLOR_START_BOTTOM = [251, 243, 231]; // --bautizo-cream
  var COLOR_END_TOP = [7, 27, 51];          // --frozen-navy-deep
  var COLOR_END_BOTTOM = [18, 58, 94];      // --frozen-navy

  var sceneProgress = 0; // 0 = bautizo, 1 = invierno

  function lerp(a, b, t) { return a + (b - a) * t; }
  function lerpColor(c1, c2, t) {
    return [
      Math.round(lerp(c1[0], c2[0], t)),
      Math.round(lerp(c1[1], c2[1], t)),
      Math.round(lerp(c1[2], c2[2], t))
    ];
  }
  function rgbStr(c) { return "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")"; }

  function updateSceneProgress() {
    if (!bridge) return;
    var winH = window.innerHeight;
    var start = bridge.offsetTop - winH * 0.6;
    var end = bridge.offsetTop + bridge.offsetHeight * 0.9;
    var raw = (window.scrollY - start) / (end - start);
    sceneProgress = Math.min(1, Math.max(0, raw));

    var top = lerpColor(COLOR_START_TOP, COLOR_END_TOP, sceneProgress);
    var bottom = lerpColor(COLOR_START_BOTTOM, COLOR_END_BOTTOM, sceneProgress);

    if (bgLayer) {
      bgLayer.style.background =
        "radial-gradient(circle at 50% 0%, " + rgbStr(top) + " 0%, " + rgbStr(bottom) + " 55%, " + rgbStr(bottom) + " 100%)";
    }
    document.body.style.color = sceneProgress > 0.55 ? "#F2FBFF" : "#4A3C2E";
  }

  /* ---------------------------------------------------------
     5) PARTÍCULAS: plumas (bautizo) que se transforman en copos (invierno)
     --------------------------------------------------------- */
  var canvas = document.getElementById("particle-canvas");
  var ctx = canvas ? canvas.getContext("2d") : null;
  var particles = [];
  var cw, ch;

  function resizeCanvas() {
    if (!canvas) return;
    cw = canvas.width = window.innerWidth * Math.min(devicePixelRatio, 2);
    ch = canvas.height = window.innerHeight * Math.min(devicePixelRatio, 2);
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
  }

  function initParticles() {
    particles = [];
    var count = Math.min(60, Math.max(18, Math.floor(window.innerWidth / 16)));
    for (var i = 0; i < count; i++) {
      particles.push(createParticle(Math.random() * ch));
    }
  }

  function createParticle(startY) {
    return {
      x: Math.random() * cw,
      y: startY !== undefined ? startY : -20,
      size: (Math.random() * 3 + 2) * devicePixelRatio,
      speed: (Math.random() * 0.4 + 0.25) * devicePixelRatio,
      sway: Math.random() * 30 * devicePixelRatio,
      swaySpeed: Math.random() * 0.0009 + 0.0004,
      phase: Math.random() * Math.PI * 2,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.01,
      threshold: Math.random() * 0.8 + 0.1,
      baseX: 0
    };
  }

  function drawFeather(p, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.globalAlpha = alpha * 0.8;
    ctx.fillStyle = "rgba(232, 206, 156, 1)";
    ctx.beginPath();
    ctx.ellipse(0, 0, p.size * 1.8, p.size * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSnowflake(p, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.globalAlpha = alpha * 0.9;
    ctx.strokeStyle = "rgba(191, 234, 255, 1)";
    ctx.lineWidth = Math.max(1, p.size * 0.35);
    var arms = 6;
    var len = p.size * 2.1;
    for (var i = 0; i < arms; i++) {
      var ang = (Math.PI * 2 * i) / arms;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ang) * len, Math.sin(ang) * len);
      ctx.stroke();
    }
    ctx.restore();
  }

  function smoothstep(edge0, edge1, x) {
    var t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  }

  function animateParticles(time) {
    if (!ctx) return;
    ctx.clearRect(0, 0, cw, ch);

    particles.forEach(function (p) {
      p.y += p.speed;
      p.rotation += p.rotSpeed;
      p.baseX = p.x + Math.sin(time * p.swaySpeed + p.phase) * (p.sway * 0.02);

      if (p.y > ch + 20) {
        p.y = -20;
        p.x = Math.random() * cw;
      }

      var blend = smoothstep(p.threshold - 0.12, p.threshold + 0.12, sceneProgress);
      drawFeather(p, 1 - blend);
      drawSnowflake(p, blend);
    });

    requestAnimationFrame(animateParticles);
  }

  function onScrollOrResize() {
    updateScrollProgress();
    updateSceneProgress();
  }

  if (canvas && ctx) {
    resizeCanvas();
    initParticles();
    if (!prefersReducedMotion) {
      requestAnimationFrame(animateParticles);
    }
    window.addEventListener("resize", function () {
      resizeCanvas();
      initParticles();
    });
  }

  window.addEventListener("scroll", onScrollOrResize, { passive: true });
  window.addEventListener("resize", onScrollOrResize);
  onScrollOrResize();

  /* ---------------------------------------------------------
     6) BOTÓN "DESLIZA"
     --------------------------------------------------------- */
  var scrollCue = document.getElementById("scrollCueBautizo");
  if (scrollCue) {
    scrollCue.addEventListener("click", function () {
      var bridgeEl = document.getElementById("bridge");
      if (bridgeEl) bridgeEl.scrollIntoView({ behavior: "smooth" });
    });
  }

  /* ---------------------------------------------------------
     7) CONTADOR REGRESIVO A LA FIESTA (25 de julio, 3:00 p.m.)
     --------------------------------------------------------- */
  var partyDate = new Date("2026-07-25T15:00:00");
  var cdDays = document.getElementById("cd-days");
  var cdHours = document.getElementById("cd-hours");
  var cdMin = document.getElementById("cd-min");
  var cdSec = document.getElementById("cd-sec");

  function pad(n) { return String(n).padStart(2, "0"); }

  function updateCountdown() {
    var diff = partyDate.getTime() - Date.now();
    if (diff < 0) diff = 0;

    var days = Math.floor(diff / (1000 * 60 * 60 * 24));
    var hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    var minutes = Math.floor((diff / (1000 * 60)) % 60);
    var seconds = Math.floor((diff / 1000) % 60);

    if (cdDays) cdDays.textContent = pad(days);
    if (cdHours) cdHours.textContent = pad(hours);
    if (cdMin) cdMin.textContent = pad(minutes);
    if (cdSec) cdSec.textContent = pad(seconds);
  }

  if (cdDays) {
    updateCountdown();
    setInterval(updateCountdown, 1000);
  }
})();