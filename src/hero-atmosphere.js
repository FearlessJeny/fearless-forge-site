(function () {
  var EFFECTS = ["none", "stars", "snow", "rain", "embers", "fog", "dust"];
  var LABELS = {
    none: "Выкл",
    stars: "Звёзды",
    snow: "Снег",
    rain: "Дождь",
    embers: "Искры кузницы",
    fog: "Туман / дымка",
    dust: "Пыль / светлячки"
  };

  function clamp(v, min, max, fb) {
    var n = Number(v);
    if (!isFinite(n)) return fb;
    return Math.min(max, Math.max(min, n));
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function reducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function makeParticles(effect, w, h, intensity) {
    var factor = clamp(intensity, 0, 100, 65) / 100;
    var mobileScale = w < 480 ? 0.38 : (w < 768 ? 0.55 : 1);
    var areaScale = clamp((w * h) / (1280 * 640), 0.45, 1.5, 1);
    var baseCounts = {
      stars: 85,
      snow: 75,
      rain: 95,
      embers: 58,
      fog: 14,
      dust: 42
    };
    var count = Math.max(4, Math.round((baseCounts[effect] || 0) * factor * mobileScale * areaScale));
    var list = [];
    for (var i = 0; i < count; i++) {
      if (effect === "stars") {
        list.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: rand(0.6, 2.0),
          phase: rand(0, Math.PI * 2),
          speed: rand(0.6, 2.2),
          vx: rand(-3, 3),
          vy: rand(-2, 2),
          tint: Math.random() < 0.28 ? "216,180,254" : "255,255,255"
        });
      } else if (effect === "snow") {
        list.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: rand(1.1, 3.6),
          vy: rand(18, 52),
          drift: rand(10, 28),
          phase: rand(0, Math.PI * 2),
          freq: rand(0.5, 1.4),
          alpha: rand(0.32, 0.85)
        });
      } else if (effect === "rain") {
        list.push({
          x: Math.random() * (w + 160) - 80,
          y: Math.random() * h,
          len: rand(12, 26),
          vy: rand(340, 580),
          vx: rand(-95, -55),
          alpha: rand(0.18, 0.48),
          width: rand(0.8, 1.4)
        });
      } else if (effect === "embers") {
        var palette = ["249,115,22", "251,146,60", "253,224,71", "239,68,68"];
        list.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: rand(1.1, 3.1),
          vy: rand(-58, -18),
          vx: rand(-14, 14),
          phase: rand(0, Math.PI * 2),
          freq: rand(1.2, 3.0),
          alpha: rand(0.35, 0.92),
          color: palette[Math.floor(Math.random() * palette.length)]
        });
      } else if (effect === "fog") {
        list.push({
          x: Math.random() * (w + 320) - 160,
          y: rand(h * 0.08, h * 0.95),
          r: rand(Math.min(w, h) * 0.24, Math.min(w, h) * 0.52),
          vx: rand(6, 18) * (Math.random() < 0.5 ? 1 : -1),
          alpha: rand(0.04, 0.11),
          tint: Math.random() < 0.45 ? "192,132,252" : "228,228,238"
        });
      } else if (effect === "dust") {
        list.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: rand(1.2, 2.8),
          vx: rand(-10, 10),
          vy: rand(-8, 8),
          phase: rand(0, Math.PI * 2),
          freq: rand(0.7, 1.8),
          tint: Math.random() < 0.5 ? "192,132,252" : "253,224,71"
        });
      }
    }
    return list;
  }

  var sprites = {};
  var solids = {};

  function solid(rgb) {
    return solids[rgb] || (solids[rgb] = "rgb(" + rgb + ")");
  }

  function glowSprite(rgb, inner, size) {
    var key = rgb + "|" + inner + "|" + size;
    if (sprites[key]) return sprites[key];
    var c = document.createElement("canvas");
    c.width = c.height = size;
    var g = c.getContext("2d");
    var half = size / 2;
    var grad = g.createRadialGradient(half, half, half * inner, half, half, half);
    grad.addColorStop(0, "rgba(" + rgb + ",1)");
    grad.addColorStop(1, "rgba(" + rgb + ",0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
    sprites[key] = c;
    return c;
  }

  function drawGlow(ctx, sprite, x, y, radius, alpha) {
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.drawImage(sprite, x - radius, y - radius, radius * 2, radius * 2);
  }

  function stepAndDraw(inst, dt, nowSec) {
    var ctx = inst.ctx;
    var w = inst.w;
    var h = inst.h;
    var effect = inst.effect;
    var particles = inst.particles;
    var alphaBoost = 0.45 + 0.55 * (inst.intensity / 100);

    ctx.clearRect(0, 0, w, h);

    if (effect === "stars") {
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.x = (p.x + p.vx * dt + w) % w;
        p.y = (p.y + p.vy * dt + h) % h;
        var a = (0.22 + 0.72 * (0.5 + 0.5 * Math.sin(nowSec * p.speed + p.phase))) * alphaBoost;
        ctx.fillStyle = solid(p.tint);
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (effect === "snow") {
      ctx.fillStyle = "#fff";
      for (var j = 0; j < particles.length; j++) {
        var s = particles[j];
        s.y += s.vy * dt;
        s.x += Math.sin(nowSec * s.freq + s.phase) * s.drift * dt;
        if (s.y > h + 8) { s.y = -8; s.x = Math.random() * w; }
        if (s.x < -8) s.x = w + 8;
        if (s.x > w + 8) s.x = -8;
        ctx.globalAlpha = s.alpha * alphaBoost;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (effect === "rain") {
      ctx.lineCap = "round";
      ctx.strokeStyle = solid("196,214,255");
      for (var k = 0; k < particles.length; k++) {
        var r = particles[k];
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        if (r.y > h + 30 || r.x < -60) {
          r.y = rand(-40, -5);
          r.x = Math.random() * (w + 180);
        }
        var dx = (r.vx / r.vy) * r.len;
        ctx.globalAlpha = r.alpha * alphaBoost;
        ctx.lineWidth = r.width;
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x + dx, r.y + r.len);
        ctx.stroke();
      }
    } else if (effect === "embers") {
      for (var m = 0; m < particles.length; m++) {
        var e = particles[m];
        e.y += e.vy * dt;
        e.x += (e.vx + Math.sin(nowSec * e.freq + e.phase) * 18) * dt;
        if (e.y < -12) {
          e.y = h + rand(4, 24);
          e.x = Math.random() * w;
        }
        if (e.x < -12) e.x = w + 12;
        if (e.x > w + 12) e.x = -12;
        var flicker = 0.55 + 0.45 * Math.sin(nowSec * e.freq * 2.2 + e.phase);
        var ea = e.alpha * flicker * alphaBoost;
        drawGlow(ctx, glowSprite(e.color, 0, 32), e.x, e.y, e.r * 3.2, ea);
      }
    } else if (effect === "fog") {
      for (var f = 0; f < particles.length; f++) {
        var c = particles[f];
        c.x += c.vx * dt;
        if (c.vx > 0 && c.x - c.r > w) c.x = -c.r;
        if (c.vx < 0 && c.x + c.r < 0) c.x = w + c.r;
        var fa = c.alpha * alphaBoost;
        drawGlow(ctx, glowSprite(c.tint, 0.08, 256), c.x, c.y, c.r, fa);
      }
    } else if (effect === "dust") {
      for (var d = 0; d < particles.length; d++) {
        var u = particles[d];
        u.x += (u.vx + Math.sin(nowSec * u.freq + u.phase) * 8) * dt;
        u.y += (u.vy + Math.cos(nowSec * u.freq * 0.8 + u.phase) * 6) * dt;
        if (u.x < -10) u.x = w + 10;
        if (u.x > w + 10) u.x = -10;
        if (u.y < -10) u.y = h + 10;
        if (u.y > h + 10) u.y = -10;
        var pulse = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(nowSec * u.freq * 1.6 + u.phase));
        var da = 0.72 * pulse * alphaBoost;
        drawGlow(ctx, glowSprite(u.tint, 0, 32), u.x, u.y, u.r * 3.5, da);
      }
    }
    ctx.globalAlpha = 1;
  }

  function resize(inst) {
    var w = Math.max(1, inst.container.clientWidth || 1);
    var h = Math.max(1, inst.container.clientHeight || 1);
    if (inst.viewportHeight) h = Math.max(1, Math.min(h, inst.canvas.clientHeight || window.innerHeight || h));
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    if (inst.w === w && inst.h === h && inst.dpr === dpr) return;
    inst.w = w;
    inst.h = h;
    inst.dpr = dpr;
    inst.canvas.width = Math.round(w * dpr);
    inst.canvas.height = Math.round(h * dpr);
    inst.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (inst.effect !== "none" && inst.intensity > 0) {
      inst.particles = makeParticles(inst.effect, w, h, inst.intensity);
    }
  }

  function stopLoop(inst) {
    if (inst.raf) {
      cancelAnimationFrame(inst.raf);
      inst.raf = 0;
    }
  }

  function isRainPausedByWinter(inst) {
    if (!inst || inst.effect !== "rain") return false;
    if (document.documentElement && document.documentElement.classList.contains("theme-winter")) return true;
    return !!(inst.container && inst.container.closest && inst.container.closest(".theme-winter"));
  }

  function startLoop(inst) {
    stopLoop(inst);
    if (inst.effect === "none" || inst.intensity <= 0 || isRainPausedByWinter(inst)) {
      inst.canvas.hidden = true;
      inst.ctx.clearRect(0, 0, inst.w, inst.h);
      return;
    }
    inst.canvas.hidden = false;
    resize(inst);
    if (reducedMotion()) {
      stepAndDraw(inst, 0, 0);
      return;
    }
    if (document.hidden || inst.offscreen) return;
    inst.lastTime = performance.now();
    function tick(now) {
      inst.raf = 0;
      if (document.hidden || inst.offscreen || inst.effect === "none" || inst.intensity <= 0 || isRainPausedByWinter(inst)) return;
      var dt = Math.min(0.05, Math.max(0.001, (now - inst.lastTime) / 1000));
      inst.lastTime = now;
      stepAndDraw(inst, dt, now / 1000);
      inst.raf = requestAnimationFrame(tick);
    }
    inst.raf = requestAnimationFrame(tick);
  }

  function mount(container, opts) {
    if (!container) return null;
    var o = opts && typeof opts === "object" ? opts : {};
    var effect = EFFECTS.indexOf(o.effect) !== -1 ? o.effect : "none";
    var intensity = clamp(o.intensity, 0, 100, 65);

    var inst = container._ffAtmo;
    if (!inst) {
      var canvas = container.querySelector(":scope > canvas.hero__atmosphere");
      if (!canvas) {
        canvas = document.createElement("canvas");
        canvas.className = "hero__atmosphere";
        canvas.setAttribute("aria-hidden", "true");
        var anchor = container.querySelector(":scope > .hero__glow, :scope > .hero-stage-glow");
        if (anchor && anchor.nextSibling) container.insertBefore(canvas, anchor.nextSibling);
        else container.insertBefore(canvas, container.firstChild);
      }
      var ctx = canvas.getContext("2d");
      if (!ctx) return null;
      inst = {
        container: container,
        canvas: canvas,
        ctx: ctx,
        effect: "none",
        intensity: 0,
        w: 0,
        h: 0,
        dpr: 1,
        particles: [],
        raf: 0,
        lastTime: 0,
        offscreen: false,
        viewportHeight: Boolean(o.viewportHeight)
      };
      inst.onVisibility = function () {
        if (document.hidden) stopLoop(inst);
        else startLoop(inst);
      };
      inst.onThemeChange = function () {
        if (inst.effect === "rain") startLoop(inst);
      };
      document.addEventListener("visibilitychange", inst.onVisibility);
      window.addEventListener("ff:theme-change", inst.onThemeChange);
      if (typeof ResizeObserver === "function") {
        inst.ro = new ResizeObserver(function () {
          if (inst.effect !== "none" && inst.intensity > 0 && !isRainPausedByWinter(inst)) {
            resize(inst);
            if (reducedMotion()) stepAndDraw(inst, 0, 0);
          }
        });
        inst.ro.observe(container);
      }
      if (typeof IntersectionObserver === "function") {
        inst.io = new IntersectionObserver(function (entries) {
          var off = !entries[entries.length - 1].isIntersecting;
          if (off === inst.offscreen) return;
          inst.offscreen = off;
          if (off) stopLoop(inst);
          else if (inst.effect !== "none" && inst.intensity > 0) startLoop(inst);
        }, { rootMargin: "100px 0px" });
        inst.io.observe(inst.viewportHeight ? canvas : container);
      }
      container._ffAtmo = inst;
    }

    var changed = inst.effect !== effect || Math.abs(inst.intensity - intensity) >= 5;
    inst.effect = effect;
    inst.intensity = intensity;
    inst.canvas.dataset.effect = effect;
    if (effect === "none" || intensity <= 0 || isRainPausedByWinter(inst)) {
      stopLoop(inst);
      inst.canvas.hidden = true;
      inst.ctx.clearRect(0, 0, inst.w, inst.h);
      return inst;
    }
    resize(inst);
    if (changed || !inst.particles.length) {
      inst.particles = makeParticles(effect, inst.w, inst.h, intensity);
    }
    startLoop(inst);
    return inst;
  }

  function unmount(container) {
    if (!container || !container._ffAtmo) return;
    var inst = container._ffAtmo;
    stopLoop(inst);
    document.removeEventListener("visibilitychange", inst.onVisibility);
    if (inst.onThemeChange) window.removeEventListener("ff:theme-change", inst.onThemeChange);
    if (inst.ro) inst.ro.disconnect();
    if (inst.io) inst.io.disconnect();
    if (inst.canvas && inst.canvas.parentNode) inst.canvas.parentNode.removeChild(inst.canvas);
    delete container._ffAtmo;
  }

  window.FFHeroAtmosphere = {
    EFFECTS: EFFECTS,
    LABELS: LABELS,
    mount: mount,
    unmount: unmount
  };
})();
