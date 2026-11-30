/* Parkinson Chile — comportamiento del sitio (sin dependencias) */
(function () {
  "use strict";

  /* ---- Medición: solo en el dominio publicado ---- */
  var host = location.hostname;
  if (host === "parkinsonchile.org" || host === "www.parkinsonchile.org") {
    (function (w, d, s, l, i) {
      w[l] = w[l] || []; w[l].push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
      var f = d.getElementsByTagName(s)[0], j = d.createElement(s);
      j.async = true; j.src = "https://www.googletagmanager.com/gtm.js?id=" + i; f.parentNode.insertBefore(j, f);
    })(window, document, "script", "dataLayer", "GTM-5TK657J4");
    var ga = document.createElement("script");
    ga.async = true; ga.src = "https://www.googletagmanager.com/gtag/js?id=G-S5HH39X5H3";
    document.head.appendChild(ga);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", "G-S5HH39X5H3");
  }

  /* ---- Menú móvil ---- */
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("menu-principal");
  if (toggle && nav) {
    var openLabel = toggle.querySelector(".label");
    var header = document.querySelector(".site-header");
    // El panel del menú empieza justo debajo del encabezado, esté la página arriba o ya desplazada.
    function placeMenu() { if (header) nav.style.setProperty("--nav-top", Math.max(0, Math.round(header.getBoundingClientRect().bottom)) + "px"); }
    window.addEventListener("resize", function () { if (nav.classList.contains("is-open")) placeMenu(); });
    function setMenu(open) {
      if (open) placeMenu();
      nav.classList.toggle("is-open", open);
      document.body.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      if (openLabel) openLabel.textContent = open ? "Cerrar" : "Menú";
      toggle.querySelector(".ico-open").style.display = open ? "none" : "";
      toggle.querySelector(".ico-close").style.display = open ? "" : "none";
    }
    toggle.addEventListener("click", function () { setMenu(!nav.classList.contains("is-open")); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("is-open")) { setMenu(false); toggle.focus(); } });
    nav.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    window.matchMedia("(min-width: 1301px)").addEventListener("change", function (m) { if (m.matches) setMenu(false); });
  }

  /* ---- Índice: resaltar la sección visible ---- */
  var tocLinks = document.querySelectorAll("[data-toc] a[href^='#']");
  if (tocLinks.length && "IntersectionObserver" in window) {
    var targets = [];
    tocLinks.forEach(function (a) {
      var el = document.getElementById(a.getAttribute("href").slice(1));
      if (el && targets.indexOf(el) === -1) targets.push(el);
    });
    var current = null;
    function setActive(id) {
      if (id === current) return;
      current = id;
      tocLinks.forEach(function (a) {
        var on = a.getAttribute("href") === "#" + id;
        a.classList.toggle("is-active", on);
        if (on && a.closest(".chips")) {
          var c = a.closest(".chips");
          c.scrollTo({ left: a.offsetLeft - 16, behavior: "smooth" });
        }
      });
    }
    var io = new IntersectionObserver(function (entries) {
      var visible = entries.filter(function (e) { return e.isIntersecting; })
        .sort(function (a, b) { return a.boundingClientRect.top - b.boundingClientRect.top; });
      if (visible[0]) setActive(visible[0].target.id);
    }, { rootMargin: "-20% 0px -65% 0px" });
    targets.forEach(function (t) { io.observe(t); });
  }

  /* ---- Pestañas ---- */
  document.querySelectorAll("[data-tabs]").forEach(function (wrap) {
    var buttons = wrap.querySelectorAll("[role='tab']");
    var panels = wrap.querySelectorAll("[role='tabpanel']");
    function select(btn, focus) {
      buttons.forEach(function (b) {
        var on = b === btn;
        b.setAttribute("aria-selected", String(on));
        b.tabIndex = on ? 0 : -1;
      });
      panels.forEach(function (p) { p.hidden = p.id !== btn.getAttribute("aria-controls"); });
      if (focus) btn.focus();
      if (wrap.hasAttribute("data-tabs-hash")) {
        try { history.replaceState(null, "", "#" + btn.getAttribute("aria-controls")); } catch (e) {}
      }
    }
    buttons.forEach(function (b, i) {
      b.addEventListener("click", function () { select(b); });
      b.addEventListener("keydown", function (e) {
        var n = null;
        if (e.key === "ArrowRight") n = buttons[(i + 1) % buttons.length];
        if (e.key === "ArrowLeft") n = buttons[(i - 1 + buttons.length) % buttons.length];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
    // Abrir la pestaña indicada en la dirección (#dbs, #hifu…)
    var h = location.hash.slice(1);
    var start = h && wrap.querySelector("[aria-controls='" + h + "']");
    if (start) select(start);
  });

  /* ---- Filtro de tablas ---- */
  document.querySelectorAll("[data-filter-for]").forEach(function (group) {
    var table = document.getElementById(group.getAttribute("data-filter-for"));
    if (!table) return;
    var buttons = group.querySelectorAll("button");
    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        var v = b.getAttribute("data-value");
        buttons.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        table.querySelectorAll("tbody tr").forEach(function (tr) {
          tr.hidden = v !== "todos" && tr.getAttribute("data-group") !== v;
        });
      });
    });
  });

  /* ---- Hoja de ruta: perfil, marcas y avance (se guarda solo en este navegador) ---- */
  var roadmap = document.querySelector(".roadmap");
  if (roadmap) {
    var KEY_DONE = "pc-ruta-hechos", KEY_PROFILE = "pc-ruta-perfil";
    var load = function (k, def) { try { var v = JSON.parse(localStorage.getItem(k)); return v || def; } catch (e) { return def; } };
    var save = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
    var profile = load(KEY_PROFILE, { prevision: "ambas", trabajo: "si", maneja: "si" });
    var done = load(KEY_DONE, []);
    var boxes = Array.prototype.slice.call(document.querySelectorAll("[data-step]"));

    var applies = function (tags) {
      if (!tags) return true;
      return tags.split(" ").every(function (t) {
        if (t === "fonasa") return profile.prevision !== "isapre";
        if (t === "isapre") return profile.prevision !== "fonasa";
        if (t === "trabajo") return profile.trabajo !== "no";
        if (t === "maneja") return profile.maneja !== "no";
        return true;
      });
    };

    var render = function () {
      document.querySelectorAll("[data-profile]").forEach(function (b) {
        b.setAttribute("aria-pressed", String(profile[b.getAttribute("data-profile")] === b.getAttribute("data-value")));
      });
      document.querySelectorAll("[data-tags]").forEach(function (el) { el.hidden = !applies(el.getAttribute("data-tags")); });
      var total = 0, checked = 0;
      document.querySelectorAll("[data-stage]").forEach(function (stage) {
        var t = 0, c = 0;
        stage.querySelectorAll("[data-step]").forEach(function (cb) {
          var li = cb.closest("li");
          cb.checked = done.indexOf(cb.getAttribute("data-step")) > -1;
          li.classList.toggle("is-checked", cb.checked);
          if (li.hidden) return;
          t++; if (cb.checked) c++;
        });
        total += t; checked += c;
        stage.querySelector("[data-stage-count]").textContent = c + " de " + t + " pasos";
        stage.classList.toggle("is-done", t > 0 && c === t);
      });
      var pct = total ? Math.round((checked / total) * 100) : 0;
      document.querySelectorAll("[data-progress-bar]").forEach(function (b) { b.style.width = pct + "%"; });
      document.querySelectorAll("[data-progress-text]").forEach(function (p) { p.textContent = checked + " de " + total + " pasos"; });
    };

    boxes.forEach(function (cb) {
      cb.addEventListener("change", function () {
        var id = cb.getAttribute("data-step");
        done = done.filter(function (x) { return x !== id; });
        if (cb.checked) done.push(id);
        save(KEY_DONE, done); render();
      });
    });
    document.querySelectorAll("[data-profile]").forEach(function (b) {
      b.addEventListener("click", function () {
        profile[b.getAttribute("data-profile")] = b.getAttribute("data-value");
        save(KEY_PROFILE, profile); render();
      });
    });
    document.querySelectorAll("[data-reset]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (!window.confirm("¿Quieres borrar todas tus marcas? Esta acción no se puede deshacer.")) return;
        done = []; save(KEY_DONE, done); render();
      });
    });
    render();
  }

  /* ---- Volver arriba ---- */
  var top = document.querySelector(".back-top");
  if (top) {
    window.addEventListener("scroll", function () {
      top.classList.toggle("is-visible", window.scrollY > 400);
    }, { passive: true });
  }

  /* ---- Submenús del menú principal (computador) ---- */
  var subItems = document.querySelectorAll(".nav-item.has-sub");
  function closeSubs(except) {
    subItems.forEach(function (it) {
      if (it === except) return;
      it.classList.remove("is-open");
      var b = it.querySelector(".sub-toggle");
      if (b) b.setAttribute("aria-expanded", "false");
    });
  }
  subItems.forEach(function (it) {
    var b = it.querySelector(".sub-toggle");
    if (!b) return;
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = !it.classList.contains("is-open");
      closeSubs(it);
      it.classList.toggle("is-open", open);
      b.setAttribute("aria-expanded", String(open));
    });
  });
  document.addEventListener("click", function (e) { if (!e.target.closest || !e.target.closest(".nav-item")) closeSubs(null); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSubs(null); });

  /* ---- Desplegables: abrir el que corresponde al enlace (#paso) ---- */
  function openDetailsFromHash(hash) {
    if (!hash || hash.length < 2) return;
    var el = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (el && el.tagName === "DETAILS") {
      el.open = true;
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
  document.querySelectorAll("a[href^='#']").forEach(function (a) {
    var target = document.getElementById(decodeURIComponent(a.getAttribute("href").slice(1)));
    if (target && target.tagName === "DETAILS") {
      a.addEventListener("click", function (e) { e.preventDefault(); openDetailsFromHash(a.getAttribute("href")); history.replaceState(null, "", a.getAttribute("href")); });
    }
  });
  openDetailsFromHash(location.hash);

  /* ---- Contador de amigos: sube de 0 al número al aparecer en pantalla ---- */
  var counters = document.querySelectorAll(".js-count");
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (counters.length && "IntersectionObserver" in window && !calm) {
    var runCount = function (el) {
      var to = parseInt(el.getAttribute("data-to"), 10) || 0, t0 = null, dur = 1400;
      var step = function (t) {
        if (t0 === null) t0 = t;
        var p = Math.min((t - t0) / dur, 1);
        el.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { io.unobserve(e.target); runCount(e.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { el.textContent = "0"; io.observe(el); });
  }

  /* ---- Fotos en grande (visor) y carrusel de eventos ---- */
  var allPics = Array.prototype.slice.call(document.querySelectorAll("a[data-lightbox]"));
  if (allPics.length) {
    var ico = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>"; };
    var groups = {};
    allPics.forEach(function (a) { var g = a.getAttribute("data-lightbox"); (groups[g] = groups[g] || []).push(a); });

    var box = document.createElement("div");
    box.className = "lightbox";
    box.hidden = true;
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Foto ampliada");
    box.innerHTML = '<img alt="">' +
      '<button type="button" class="lightbox__close" aria-label="Cerrar">' + ico('<path d="M6 6l12 12M18 6 6 18"/>') + "</button>" +
      '<button type="button" class="lightbox__prev" aria-label="Foto anterior">' + ico('<path d="M15 5l-7 7 7 7"/>') + "</button>" +
      '<button type="button" class="lightbox__next" aria-label="Foto siguiente">' + ico('<path d="M9 5l7 7-7 7"/>') + "</button>" +
      '<p class="lightbox__count" aria-live="polite"></p>';
    document.body.appendChild(box);
    var bigImg = box.querySelector("img"), count = box.querySelector(".lightbox__count");
    var prevBtn = box.querySelector(".lightbox__prev"), nextBtn = box.querySelector(".lightbox__next");
    var items = [], current = 0, lastFocus = null, onChange = null;
    var show = function (i) {
      current = (i + items.length) % items.length;
      var a = items[current], thumb = a.querySelector("img");
      bigImg.src = a.getAttribute("href");
      bigImg.alt = thumb ? thumb.alt : "";
      count.textContent = items.length > 1 ? (current + 1) + " de " + items.length : "";
      if (items.length > 1) (new Image()).src = items[(current + 1) % items.length].getAttribute("href");
      if (onChange) onChange(current);
    };
    var openBox = function (group, i, cb) {
      items = groups[group]; onChange = cb || null;
      prevBtn.hidden = nextBtn.hidden = items.length < 2;
      lastFocus = document.activeElement; show(i);
      box.hidden = false; document.body.style.overflow = "hidden";
      box.querySelector(".lightbox__close").focus();
    };
    var closeBox = function () { box.hidden = true; bigImg.src = ""; document.body.style.overflow = ""; if (lastFocus) lastFocus.focus(); };
    box.querySelector(".lightbox__close").addEventListener("click", closeBox);
    prevBtn.addEventListener("click", function () { show(current - 1); });
    nextBtn.addEventListener("click", function () { show(current + 1); });
    box.addEventListener("click", function (e) { if (e.target === box) closeBox(); });
    document.addEventListener("keydown", function (e) {
      if (box.hidden) return;
      if (e.key === "Escape") closeBox();
      else if (e.key === "ArrowLeft" && items.length > 1) show(current - 1);
      else if (e.key === "ArrowRight" && items.length > 1) show(current + 1);
    });
    var swipe = function (el, fn) {
      var x0 = null;
      el.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      el.addEventListener("touchend", function (e) {
        if (x0 === null) return;
        var dx = e.changedTouches[0].clientX - x0; x0 = null;
        if (Math.abs(dx) > 50) fn(dx < 0 ? 1 : -1);
      });
    };
    swipe(box, function (d) { if (items.length > 1) show(current + d); });

    // Carrusel: la foto grande cambia con flechas, miniaturas o deslizando; al tocarla se abre en pantalla completa
    document.querySelectorAll("[data-carousel]").forEach(function (car) {
      var thumbs = Array.prototype.slice.call(car.querySelectorAll(".carousel__thumb"));
      var img = car.querySelector(".carousel__img"), counter = car.querySelector(".carousel__count");
      var strip = car.querySelector(".carousel__thumbs");
      var group = thumbs[0].getAttribute("data-lightbox"), pos = 0;
      var go = function (i) {
        pos = (i + thumbs.length) % thumbs.length;
        var t = thumbs[pos];
        img.src = t.getAttribute("href");
        img.alt = t.querySelector("img").alt;
        counter.textContent = (pos + 1) + " / " + thumbs.length;
        thumbs.forEach(function (x, k) { x.classList.toggle("is-active", k === pos); });
        var left = t.offsetLeft - strip.offsetLeft - (strip.clientWidth - t.offsetWidth) / 2;
        strip.scrollTo({ left: left, behavior: "smooth" });
        (new Image()).src = thumbs[(pos + 1) % thumbs.length].getAttribute("href");
      };
      thumbs.forEach(function (t, i) { t.addEventListener("click", function (e) { e.preventDefault(); go(i); }); });
      car.querySelector(".carousel__btn--prev").addEventListener("click", function () { go(pos - 1); });
      car.querySelector(".carousel__btn--next").addEventListener("click", function () { go(pos + 1); });
      img.addEventListener("click", function () { openBox(group, pos, go); });
      swipe(car.querySelector(".carousel__stage"), function (d) { go(pos + d); });
      car.setAttribute("tabindex", "-1");
      car.addEventListener("keydown", function (e) {
        if (!box.hidden) return;
        if (e.key === "ArrowLeft") go(pos - 1);
        else if (e.key === "ArrowRight") go(pos + 1);
      });
    });

    // Fotos sueltas (fuera de un carrusel): clic para verlas en grande
    allPics.forEach(function (a) {
      if (a.closest("[data-carousel]")) return;
      a.addEventListener("click", function (e) { e.preventDefault(); var g = a.getAttribute("data-lightbox"); openBox(g, groups[g].indexOf(a)); });
    });
  }
})();
