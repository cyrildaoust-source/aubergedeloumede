/* Comportements du site, sans dépendance */
(function () {
  "use strict";
  var EN = document.documentElement.lang === "en", LOC = EN ? "en-GB" : "fr-FR";
  var t = function (fr, en) { return EN ? en : fr; };
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Fenêtres : menu et photos */
  $$("[data-dialog]").forEach(function (b) {
    b.addEventListener("click", function () { document.getElementById(b.dataset.dialog).showModal(); });
  });
  $$("dialog").forEach(function (d) {
    d.addEventListener("click", function (e) { if (e.target === d || e.target.closest("[data-close], a")) d.close(); });
  });

  /* Calendrier : arrivée et départ dans une seule fenêtre */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function parse(v) { var p = v.split("-"); return new Date(+p[0], +p[1] - 1, +p[2], 12); }
  function isoOf(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function addDays(v, n) { var d = parse(v); d.setDate(d.getDate() + n); return isoOf(d); }
  function nights(a, b) { return Math.round((parse(b) - parse(a)) / 86400000); }
  var fmt = function (v) {
    try { return parse(v).toLocaleDateString(LOC, { weekday: "short", day: "numeric", month: "long" }); }
    catch (e) { return v; }
  };
  var fmtShort = function (v) {
    try { return parse(v).toLocaleDateString(LOC, { weekday: "short", day: "numeric", month: "short" }); }
    catch (e) { return v; }
  };
  var fmtLong = function (v) { return parse(v).toLocaleDateString(LOC, { weekday: "long", day: "numeric", month: "long", year: "numeric" }); };
  var MONTHS = EN ? ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
    : ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  var DOW = EN ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] : ["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."];
  function nn(n) { return n + (EN ? (n > 1 ? " nights" : " night") : (n > 1 ? " nuits" : " nuit")); }
  function range(a, b) { return t("du ", "") + fmt(a) + t(" au ", " to ") + fmt(b); }
  var TODAY = isoOf(new Date());

  var dp = null; // fenêtre unique, partagée par tous les formulaires
  var st = { scope: null, a: "", d: "", k: "a", view: null, hover: "", trigger: null };

  function season(scope) { return { open: scope.getAttribute("data-open") || "01-01", close: scope.getAttribute("data-close") || "12-31" }; }
  function canArrive(v, s) { var md = v.slice(5); return v >= TODAY && md >= s.open && md < s.close; }
  function maxDepart(a, s) { return a.slice(0, 4) + "-" + s.close; }
  function canDepart(v, s) { return !!st.a && v > st.a && v <= maxDepart(st.a, s); }
  function firstOpen(s) {
    var v = TODAY;
    for (var i = 0; i < 400; i++) { if (canArrive(v, s)) return v; v = addDays(v, 1); }
    return TODAY;
  }

  function build() {
    dp = document.createElement("div");
    dp.className = "dpk"; dp.hidden = true;
    dp.setAttribute("role", "dialog"); dp.setAttribute("aria-label", t("Choisir les dates du séjour", "Choose your dates"));
    dp.innerHTML =
      '<div class="dpk__head">' +
        '<button type="button" class="dpk__sum" data-k="a"><small>' + t("Arrivée", "Check-in") + '</small><b data-sum="a"></b></button>' +
        '<span class="dpk__to" aria-hidden="true"></span>' +
        '<button type="button" class="dpk__sum" data-k="d"><small>' + t("Départ", "Check-out") + '</small><b data-sum="d"></b></button>' +
        '<button type="button" class="dpk__close" aria-label="' + t("Fermer le calendrier", "Close calendar") + '"><svg class="icon icon--sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>' +
      '</div>' +
      '<div class="dpk__body">' +
        '<div class="dpk__cal">' +
          '<button type="button" class="dpk__nav dpk__nav--prev" data-step="-1" aria-label="' + t("Mois précédent", "Previous month") + '"><svg class="icon icon--sm" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg></button>' +
          '<button type="button" class="dpk__nav dpk__nav--next" data-step="1" aria-label="' + t("Mois suivant", "Next month") + '"><svg class="icon icon--sm" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button>' +
          '<div class="dpk__months"></div>' +
        '</div>' +
        '<p class="dpk__key"><i aria-hidden="true"></i>' + t("Auberge fermée", "Closed") + '</p>' +
      '</div>' +
      '<div class="dpk__foot"><p class="dpk__info" aria-live="polite"></p>' +
        '<button type="button" class="dpk__clear">' + t("Effacer", "Clear") + '</button>' +
        '<button type="button" class="btn dpk__ok">' + t("Valider", "Done") + '</button></div>';
    document.body.appendChild(dp);
    var bg = document.createElement("div"); bg.className = "dpk__bg"; bg.hidden = true; document.body.appendChild(bg);
    dp._bg = bg;
    bg.addEventListener("click", function () { dpClose(); });

    dp.addEventListener("click", function (e) {
      var t = e.target.closest("button"); if (!t) return;
      if (t.classList.contains("dpk__d")) return pick(t.getAttribute("data-v"));
      if (t.hasAttribute("data-step")) { shift(+t.getAttribute("data-step")); return; }
      if (t.hasAttribute("data-k")) { st.k = t.getAttribute("data-k") === "d" && st.a ? "d" : "a"; paint(); return; }
      if (t.classList.contains("dpk__clear")) { st.a = st.d = ""; st.k = "a"; commit(); paint(); return; }
      if (t.classList.contains("dpk__ok") || t.classList.contains("dpk__close")) dpClose(true);
    });
    dp.addEventListener("mouseover", function (e) {
      var t = e.target.closest(".dpk__d");
      var v = t && st.k === "d" && st.a && !st.d ? t.getAttribute("data-v") : "";
      if (v !== st.hover) { st.hover = v; paint(); }
    });
    dp.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); dpClose(true); return; }
      var t = e.target.closest(".dpk__d"); if (!t) return;
      var step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      if (!step) return;
      e.preventDefault();
      var v = addDays(t.getAttribute("data-v"), step);
      var b = dp.querySelector('.dpk__d[data-v="' + v + '"]');
      if (!b) { shift(step > 0 ? 1 : -1); b = dp.querySelector('.dpk__d[data-v="' + v + '"]'); }
      if (b) b.focus();
    });
    document.addEventListener("mousedown", function (e) {
      if (dp.hidden || dp.contains(e.target) || e.target.closest("[data-dp-open]")) return;
      dpClose();
    });
    window.addEventListener("resize", function () { if (!dp.hidden) place(); });
  }

  function months() { return window.innerWidth < 700 ? 3 : 2; }
  function render() {
    var s = season(st.scope), html = "", n = months();
    for (var i = 0; i < n; i++) {
      var m = new Date(st.view.getFullYear(), st.view.getMonth() + i, 1, 12);
      var y = m.getFullYear(), mo = m.getMonth();
      var start = (m.getDay() + 6) % 7, days = new Date(y, mo + 1, 0).getDate();
      html += '<div class="dpk__m"><p class="dpk__mt">' + MONTHS[mo] + " " + y + '</p><table role="grid"><thead><tr>' +
        DOW.map(function (d) { return '<th scope="col" abbr="' + d + '">' + d.charAt(0).toUpperCase() + d.slice(1, EN ? 2 : 2) + "</th>"; }).join("") + "</tr></thead><tbody><tr>";
      for (var c = 0; c < start; c++) html += "<td></td>";
      for (var d = 1; d <= days; d++) {
        var v = y + "-" + pad(mo + 1) + "-" + pad(d), md = v.slice(5);
        var closed = md < s.open || md > s.close;
        html += '<td data-v="' + v + '"><button type="button" class="dpk__d' + (closed ? " is-closed" : "") + (v === TODAY ? " is-today" : "") +
          '" data-v="' + v + '" tabindex="-1" aria-label="' + fmtLong(v) + (closed ? t(", fermé", ", closed") : "") + '">' + d + "</button></td>";
        if ((start + d) % 7 === 0 && d < days) html += "</tr><tr>";
      }
      html += "</tr></tbody></table></div>";
    }
    $(".dpk__months", dp).innerHTML = html;
    var lim = bounds();
    $(".dpk__nav--prev", dp).disabled = st.view <= lim.min;
    $(".dpk__nav--next", dp).disabled = st.view >= lim.max;
    paint();
  }

  function paint() {
    var s = season(st.scope);
    var end = st.d || st.hover;
    $$(".dpk__d", dp).forEach(function (b) {
      var v = b.getAttribute("data-v"), td = b.parentNode;
      var ok = st.k === "d" && st.a ? (canDepart(v, s) || canArrive(v, s)) : canArrive(v, s);
      b.setAttribute("aria-disabled", String(!ok));
      var isS = v === st.a, isE = !!end && v === end && end > st.a;
      b.classList.toggle("is-start", isS);
      b.classList.toggle("is-end", isE && !!st.d);
      b.classList.toggle("is-hover", isE && !st.d);
      b.setAttribute("aria-pressed", String(isS || (isE && !!st.d)));
      td.classList.toggle("in-range", !!st.a && !!end && end > st.a && v > st.a && v < end);
      td.classList.toggle("is-preview", !st.d && !!st.hover);
      td.classList.toggle("edge-s", !!st.a && !!end && end > st.a && v === st.a);
      td.classList.toggle("edge-e", !!st.a && !!end && end > st.a && v === end);
    });
    // Tab stop : la date sélectionnée, sinon la première disponible
    var focusV = (st.k === "d" ? st.d || st.a : st.a) || "";
    var tb = focusV && dp.querySelector('.dpk__d[data-v="' + focusV + '"]');
    if (!tb) tb = dp.querySelector('.dpk__d[aria-disabled="false"]');
    $$(".dpk__d", dp).forEach(function (b) { b.tabIndex = b === tb ? 0 : -1; });

    $('[data-sum="a"]', dp).textContent = st.a ? fmtShort(st.a) : t("Choisir", "Select");
    $('[data-sum="d"]', dp).textContent = st.d ? fmtShort(st.d) : t("Choisir", "Select");
    $$(".dpk__sum", dp).forEach(function (b) { b.classList.toggle("is-active", b.getAttribute("data-k") === st.k); });
    $$("[data-dp-open]", st.scope).forEach(function (b) { b.classList.toggle("is-active", !dp.hidden && b.getAttribute("data-dp-open") === st.k); });
    var info = $(".dpk__info", dp);
    if (st.a && st.d) { var n = nights(st.a, st.d); info.textContent = nn(n) + ", " + range(st.a, st.d); }
    else if (st.a) info.textContent = t("Choisissez votre date de départ.", "Choose your check-out date.");
    else info.textContent = t("Choisissez votre date d'arrivée.", "Choose your check-in date.");
    $(".dpk__ok", dp).disabled = !(st.a && st.d);
  }

  function pick(v) {
    var s = season(st.scope);
    var b = dp.querySelector('.dpk__d[data-v="' + v + '"]');
    if (b && b.getAttribute("aria-disabled") === "true") return;
    if (st.k === "d" && st.a && canDepart(v, s)) { st.d = v; st.hover = ""; commit(); paint(); var ok = $(".dpk__ok", dp); ok.focus(); return; }
    st.a = v; st.d = ""; st.k = "d"; st.hover = "";
    commit(); paint();
    var nb = dp.querySelector('.dpk__d[data-v="' + v + '"]'); if (nb) nb.focus();
  }
  function shift(n) { st.view = clampView(new Date(st.view.getFullYear(), st.view.getMonth() + n, 1, 12)); render(); }
  // Le calendrier reste dans la saison : inutile de feuilleter des mois entièrement fermés.
  function bounds() {
    var s = season(st.scope), f = parse(firstOpen(s)), n = months(), y = f.getFullYear();
    var min = new Date(y, f.getMonth(), 1, 12), max = new Date(y, +s.close.slice(0, 2) - n, 1, 12);
    return { min: min, max: max < min ? min : max };
  }
  function clampView(d) { var b = bounds(); return d < b.min ? b.min : d > b.max ? b.max : d; }

  function commit() {
    var sc = st.scope, A = $("[name=arrivee]", sc), D = $("[name=depart]", sc);
    A.value = st.a; D.value = st.d;
    A.dispatchEvent(new Event("change", { bubbles: true })); D.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function place() {
    var sheet = window.innerWidth < 700;
    dp.classList.toggle("is-sheet", sheet); dp._bg.hidden = !sheet;
    document.body.classList.toggle("dpk-lock", sheet);
    dp.style.left = dp.style.top = "";
    // Ordinateur : le calendrier prolonge la barre de recherche, ou les champs de dates, sans espace.
    var bar = st.trigger.closest(".search");
    dp.classList.toggle("is-field", !sheet && !bar);
    if (bar) bar.classList.toggle("is-open", !sheet);
    if (sheet) return;
    var box = bar || st.trigger.closest(".request__dates") || st.trigger;
    var r = box.getBoundingClientRect(), vw = document.documentElement.clientWidth, w = dp.offsetWidth;
    var left = box.classList.contains("request__dates") ? r.right - w : r.left;
    dp.style.left = Math.max(16, Math.min(left, vw - w - 16)) + window.scrollX + "px";
    dp.style.top = r.bottom + window.scrollY - (bar ? 1 : 0) + "px";
  }

  function dpOpen(scope, k, trigger) {
    if (!dp) build();
    var s = season(scope);
    st.scope = scope; st.trigger = trigger;
    st.a = $("[name=arrivee]", scope).value; st.d = $("[name=depart]", scope).value;
    st.k = k === "d" && st.a ? "d" : "a"; st.hover = "";
    var base = parse(st.a || firstOpen(s));
    st.view = clampView(new Date(base.getFullYear(), base.getMonth(), 1, 12));
    dp.hidden = false;
    $$("[data-dp-open]", scope).forEach(function (b) { b.setAttribute("aria-expanded", "true"); });
    render(); place();
    var r = dp.getBoundingClientRect();
    if (!dp.classList.contains("is-sheet") && r.bottom > window.innerHeight) window.scrollBy({ top: r.bottom - window.innerHeight + 24, behavior: "smooth" });
    var f = dp.querySelector('.dpk__d[tabindex="0"]'); if (f) f.focus({ preventScroll: true });
  }
  function dpClose(refocus) {
    if (!dp || dp.hidden) return;
    dp.hidden = true; dp._bg.hidden = true; document.body.classList.remove("dpk-lock");
    $$("[data-dp-open]", st.scope).forEach(function (b) { b.setAttribute("aria-expanded", "false"); b.classList.remove("is-active"); });
    if (st.scope.classList.contains("search")) st.scope.classList.remove("is-open");
    if (refocus && st.trigger) st.trigger.focus();
  }

  $$("[data-dp]").forEach(function (scope) {
    var A = $("[name=arrivee]", scope), D = $("[name=depart]", scope), out = $("[data-nights]", scope);
    function show() {
      var va = $('[data-dp-val="a"]', scope), vd = $('[data-dp-val="d"]', scope);
      if (va) { va.textContent = A.value ? fmtShort(A.value) : t("Choisir une date", "Choose a date"); va.classList.toggle("is-set", !!A.value); }
      if (vd) { vd.textContent = D.value ? fmtShort(D.value) : t("Choisir une date", "Choose a date"); vd.classList.toggle("is-set", !!D.value); }
      if (A.value) { var w = $('[data-dp-open="a"]', scope); w && w.parentNode.removeAttribute("aria-invalid"); }
      if (D.value) { var w2 = $('[data-dp-open="d"]', scope); w2 && w2.parentNode.removeAttribute("aria-invalid"); }
      if (out) {
        if (A.value && D.value && D.value > A.value) { var n = nights(A.value, D.value); out.textContent = nn(n) + ", " + range(A.value, D.value); }
        else out.textContent = out.getAttribute("data-empty") || "";
      }
    }
    A.addEventListener("change", show); D.addEventListener("change", show);
    $$("[data-dp-open]", scope).forEach(function (b) {
      b.addEventListener("click", function () {
        if (dp && !dp.hidden && st.scope === scope) { var k = b.getAttribute("data-dp-open"); st.k = k === "d" && st.a ? "d" : "a"; st.trigger = b; paint(); return; }
        dpOpen(scope, b.getAttribute("data-dp-open"), b);
      });
    });
    scope._dpOpen = function (k) { dpOpen(scope, k, $('[data-dp-open="' + k + '"]', scope)); };
    show();
  });

  /* Voyageurs et logement : on ne propose que ce qui convient. Un seul logement possible, il est choisi d'office. */
  $$("[data-room-hint]").forEach(function (hint) {
    var f = hint.closest("form"), P = f.elements.personnes, R = f.elements.chambre, auto = false;
    function fit() {
      var n = +P.value, ok = $$("option[data-max]", R).filter(function (o) { o.disabled = +o.getAttribute("data-max") < n; return !o.disabled; });
      if (R.selectedOptions[0].disabled || (auto && ok.length > 1)) { R.value = ""; auto = false; }
      if (ok.length === 1) { auto = auto || R.value !== ok[0].value; R.value = ok[0].value; }
      hint.hidden = ok.length !== 1;
      if (ok.length === 1) hint.textContent = t("La ", "The ") + ok[0].text.replace(/ \(.*$/, "") + t(" est notre seul logement pour ", " is our only room for ") + n + t(" personnes.", " guests.");
    }
    P.addEventListener("change", fit); R.addEventListener("change", fit); fit();
  });

  /* Petit-déjeuner en option : total selon nuits et voyageurs */
  $$("[data-bf]").forEach(function (cb) {
    var sc = cb.closest("form"), out = $("[data-bf-total]", cb.closest(".check")), price = +cb.getAttribute("data-bf");
    function upd() {
      var A = sc.elements.arrivee, D = sc.elements.depart, P = sc.elements.personnes;
      var p = P ? +P.value || 2 : 2;
      if (!price) { out.textContent = ""; return; }
      if (A && D && A.value && D.value && D.value > A.value) {
        var n = nights(A.value, D.value);
        out.textContent = EN
          ? (cb.checked ? "Added: €" : "That is €") + (price * p * n) + " for " + p + (p > 1 ? " guests" : " guest") + " and " + n + (n > 1 ? " mornings" : " morning")
          : (cb.checked ? "Ajouté : " : "Soit ") + (price * p * n) + " € pour " + p + " pers. et " + n + (n > 1 ? " matins" : " matin");
      } else out.textContent = cb.checked ? t("Ajouté à votre demande", "Added to your request") : "";
    }
    sc.addEventListener("change", upd); upd();
  });

  /* Photos d'un logement */
  var lb = $("#photos");
  if (lb) {
    var track = $(".lightbox__track", lb);
    var go = function (d) { track.scrollBy({ left: d * track.clientWidth, behavior: "smooth" }); };
    $$("[data-open-gallery]").forEach(function (b) {
      b.addEventListener("click", function () {
        lb.showModal();
        track.scrollTo({ left: track.clientWidth * b.dataset.openGallery, behavior: "instant" });
        track.focus();
      });
    });
    $$("[data-lb]", lb).forEach(function (b) { b.addEventListener("click", function () { go(+b.dataset.lb); }); });
    lb.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    });
    track.addEventListener("scroll", function () { $("[data-lb-count]", lb).textContent = Math.round(track.scrollLeft / track.clientWidth) + 1; }, { passive: true });
  }

  /* Formulaire de demande de réservation */
  var form = $("#resa");
  if (form) {
    var p2 = new URLSearchParams(location.search);
    ["arrivee", "depart", "personnes", "chambre"].forEach(function (k) {
      var v = p2.get(k), f = form.elements[k];
      if (v && f) { f.value = v; f.dispatchEvent(new Event("change", { bubbles: true })); }
    });
    if (p2.get("petitdej") && form.elements.petitdej) { form.elements.petitdej.checked = true; form.elements.petitdej.dispatchEvent(new Event("change", { bubbles: true })); }
    var summary = $(".form__summary", form);
    function upd() {
      var a = form.elements.arrivee.value, d = form.elements.depart.value;
      if (a && d && d > a) {
        var n = nights(a, d);
        var ch = form.elements.chambre;
        var label = ch && ch.value ? ch.options[ch.selectedIndex].text.replace(/ \(\d (pers\.|guests?)\)$/, "") : t("logement à conseiller", "room to be recommended");
        var people = +form.elements.personnes.value;
        summary.textContent = nn(n) + ", " + range(a, d) + ", " + people + (EN ? (people > 1 ? " guests, " : " guest, ") : (people > 1 ? " personnes, " : " personne, ")) + label + (form.elements.petitdej.checked ? t(", avec petit-déjeuner", ", with breakfast") : "") + ".";
        summary.hidden = false;
      } else summary.hidden = true;
    }
    form.addEventListener("change", upd);
    upd();

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var bad = null;
      $$("[required]", form).forEach(function (f) {
        var ok = f.checkValidity();
        if (f.name === "depart" && f.value && form.elements.arrivee.value && f.value <= form.elements.arrivee.value) ok = false;
        f.setAttribute("aria-invalid", String(!ok));
        if (!ok && !bad) bad = f;
      });
      var E0 = form.elements;
      if (!E0.arrivee.value || !E0.depart.value) {
        var k = !E0.arrivee.value ? "a" : "d", tb = $('[data-dp-open="' + k + '"]', form);
        tb.parentNode.setAttribute("aria-invalid", "true");
        tb.focus(); if (form._dpOpen) form._dpOpen(k);
        return;
      }
      if (bad) { bad.focus(); return; }
      var E = form.elements;
      var ch = E.chambre.value ? E.chambre.options[E.chambre.selectedIndex].text.replace(/ \(\d (pers\.|guests?)\)$/, "") : t("À conseiller", "Please recommend one");
      var body = EN ? [
        "Hello,", "",
        "I would like to know your availability and price for:",
        "- Check-in: " + fmt(E.arrivee.value),
        "- Check-out: " + fmt(E.depart.value) + " (" + nn(nights(E.arrivee.value, E.depart.value)) + ")",
        "- Guests: " + E.personnes.value,
        "- Room: " + ch,
        "- Breakfast: " + (E.petitdej.checked ? "yes" : "no"), "",
        E.message.value ? E.message.value + "\n" : "",
        E.nom.value, E.email.value, E.tel.value
      ].join("\n") : [
        "Bonjour,", "",
        "Je souhaite connaître vos disponibilités et le tarif pour :",
        "- Arrivée : " + fmt(E.arrivee.value),
        "- Départ : " + fmt(E.depart.value) + " (" + nights(E.arrivee.value, E.depart.value) + " nuits)",
        "- Voyageurs : " + E.personnes.value,
        "- Logement : " + ch,
        "- Petit-déjeuner : " + (E.petitdej.checked ? "oui" : "non"), "",
        E.message.value ? E.message.value + "\n" : "",
        E.nom.value, E.email.value, E.tel.value
      ].join("\n");
      var subject = t("Demande de séjour, ", "Booking request (EN), ") + fmt(E.arrivee.value) + ", " + E.nom.value;
      var ok = $(".form__ok"), btn = $("button[type=submit]", form);
      function viaMail() {
        window.location.href = "mailto:" + form.dataset.to + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
        ok.hidden = false;
      }
      if (form.dataset.endpoint && window.fetch) {
        btn.disabled = true; btn.textContent = t("Envoi en cours…", "Sending…");
        fetch(form.dataset.endpoint, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify({ _subject: subject, email: E.email.value, message: body }) })
          .then(function (r) { if (!r.ok) throw r; form.hidden = true; ok.innerHTML = t("<p>Votre demande est envoyée. Nous vous répondons par e-mail.</p>", "<p>Your request has been sent. We will reply by email.</p>"); ok.hidden = false; ok.focus(); })
          .catch(function () { btn.disabled = false; btn.textContent = t("Demander un séjour", "Request a stay"); viaMail(); });
      } else viaMail();
    });
    $$("input, select, textarea", form).forEach(function (f) { f.addEventListener("input", function () { if (f.getAttribute("aria-invalid") === "true" && f.checkValidity()) f.setAttribute("aria-invalid", "false"); }); });
  }

  /* Barres de recherche : envoi vers le formulaire */
  $$("form[data-search]").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      var a = f.elements.arrivee, d = f.elements.depart;
      if (a && d && (!a.value || !d.value) && f._dpOpen) { e.preventDefault(); f._dpOpen(a.value ? "d" : "a"); }
    });
  });
})();

/* Barre mobile : masquée tant que la recherche de l'accueil est visible */
(function () {
  var hero = document.querySelector("[data-hero] .hero__in");
  if (!hero) return;
  new IntersectionObserver(function (e) { document.body.classList.toggle("mbar-off", e[0].isIntersecting || e[0].boundingClientRect.top > 0); }).observe(hero);
})();

/* Google Maps ne se charge qu'à la demande : pas de cookie tiers sans accord du visiteur */
document.querySelectorAll("[data-load-map]").forEach(function (b) {
  b.addEventListener("click", function () {
    var map = b.closest("[data-map]"), frame = map.querySelector("iframe");
    frame.src = frame.dataset.src; frame.hidden = false; map.classList.add("is-loaded"); frame.focus();
  });
});

/* En-tête : transparent sur le mur, plein dès qu'on descend */
(function () {
  var h = document.querySelector(".header"), set = function () { h.classList.toggle("is-set", window.scrollY > 40); };
  addEventListener("scroll", set, { passive: true }); set();
})();
