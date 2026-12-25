/* Pour Kim — la tour, les lettres et la réponse. Les textes sont dans index.html. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pause = ms => new Promise(r => setTimeout(r, ms));

  /* ------------------------------------------------------------------ */
  /* La tour, dessinée en mètres d'après ses vraies hauteurs             */
  /* ------------------------------------------------------------------ */
  const EXT = [[0, 62.5], [12, 56], [28, 48.4], [44, 41], [57, 35.4], [70, 30.2], [85, 25.4], [100, 21.4], [115, 18.4], [130, 15.4], [150, 12.4], [170, 10.2], [196, 8.1], [220, 6.8], [250, 5.6], [276, 4.8]];
  const INT = [[0, 37.4], [12, 33.4], [28, 27.8], [44, 22.4], [57, 18.4], [70, 15.3], [85, 12.4], [100, 10], [115, 8.2], [130, 6.2], [150, 3.8], [170, 1.7], [185, 0], [276, 0]];
  const lire = (t, h) => {
    for (let i = 1; i < t.length; i++) if (h <= t[i][0]) {
      const [a, x] = t[i - 1], [b, y] = t[i];
      return x + (y - x) * (h - a) / (b - a);
    }
    return t[t.length - 1][1];
  };
  const f = v => Math.round(v * 100) / 100;
  const P = (x, h) => f(x) + " " + f(-h);

  function piliers(niveaux) {
    let bords = "", mailles = "", plein = "";
    for (const s of [-1, 1]) {
      const e = niveaux.map(h => [s * lire(EXT, h), h]);
      const i = niveaux.map(h => [s * lire(INT, h), h]);
      plein += "M" + e.map(p => P(...p)).join("L") + "L" + i.slice().reverse().map(p => P(...p)).join("L") + "Z";
      bords += "M" + e.map(p => P(...p)).join("L");
      if (i[0][0] !== 0) bords += "M" + i.map(p => P(...p)).join("L");
      for (let k = 0; k < niveaux.length - 1; k++) {
        const seul = i[k][0] === 0;
        if (seul && s === 1) continue;
        const a = e[k], b = seul ? [-a[0], a[1]] : i[k];
        const c = e[k + 1], d = i[k + 1][0] === 0 && seul ? [-c[0], c[1]] : i[k + 1];
        mailles += `M${P(...a)}L${P(...d)}M${P(...b)}L${P(...c)}M${P(...c)}L${P(...d)}`;
      }
    }
    return { bords, mailles, plein };
  }
  function poutre(x, bas, haut, pas) {
    let d = `M${P(-x, bas)}L${P(x, bas)}M${P(-x, haut)}L${P(x, haut)}`;
    const n = Math.round(2 * x / pas), l = 2 * x / n;
    for (let k = 0; k < n; k++) {
      const a = -x + k * l, b = a + l;
      d += `M${P(a, bas)}L${P(b, haut)}M${P(b, bas)}L${P(a, haut)}`;
    }
    return d;
  }
  function galerie(x, bas, haut, pas) {
    let d = `M${P(-x, haut)}L${P(x, haut)}`;
    const n = Math.round(2 * x / pas);
    for (let k = 0; k <= n; k++) d += `M${P(-x + 2 * x * k / n, bas)}L${P(-x + 2 * x * k / n, haut)}`;
    return d;
  }
  const bloc = (x, bas, haut, y = x) => `M${P(-x, bas)}L${P(-y, haut)}L${P(y, haut)}L${P(x, bas)}Z`;
  function arche() {
    let bords = "", mailles = "";
    for (const r of [37.6, 41.6]) bords += `M${P(-r, 0)}A${r} ${r} 0 0 1 ${P(r, 0)}`;
    for (let a = 4; a <= 176; a += 4.3) {
      const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180);
      const c2 = Math.cos((a + 4.3) * Math.PI / 180), s2 = Math.sin((a + 4.3) * Math.PI / 180);
      mailles += `M${P(37.6 * c, 37.6 * s)}L${P(41.6 * c2, 41.6 * s2)}`;
    }
    return { bords, mailles };
  }

  const p1 = piliers([3, 13, 23, 33, 43, 54]), a1 = arche();
  const p2 = piliers([61, 71, 81, 91, 101, 112]);
  const p3 = piliers([118, 128, 138, 148, 158, 167, 176, 185, 194]);
  const p4 = piliers([198, 206, 214, 222, 230, 237, 244, 251, 258, 265, 271]);
  const ETAGES = [
    { plein: p1.plein, bords: p1.bords + a1.bords, mailles: p1.mailles + a1.mailles + poutre(24, 46.5, 54, 6),
      dalles: "" },
    { plein: p2.plein, bords: p2.bords, mailles: p2.mailles + galerie(36.8, 57.6, 61.6, 2.7) + poutre(11, 105, 112, 5.5),
      dalles: bloc(37.6, 54, 57.6) },
    { plein: p3.plein, bords: p3.bords, mailles: p3.mailles + galerie(20.8, 115.4, 119, 2.4),
      dalles: bloc(21.6, 112, 115.4) },
    { plein: p4.plein, bords: p4.bords, mailles: p4.mailles,
      dalles: bloc(9.4, 194, 198) },
    { plein: "", bords: `M${P(0, 296)}L${P(0, 330)}`, mailles: galerie(7.4, 276, 281, 2.4),
      dalles: bloc(6, 271, 273.4, 8.8) + bloc(8.8, 273.4, 276) + bloc(5, 281, 287) + bloc(3.6, 287, 292, 1.6) + bloc(1.2, 292, 300, .7) }
  ];
  const svg = $("#tour");
  let dessin = `<rect class="montparnasse" x="14.5" y="-29" width="7" height="29"/><g class="pierre"><path d="${[-1, 1].map(s => `M${P(s * 64.5, -1)}L${P(s * 61, 4)}L${P(s * 36.6, 4)}L${P(s * 34.6, -1)}Z`).join("")}"/></g>`;
  ETAGES.forEach((n, i) => {
    const traits = `<path class="plein" d="${n.plein}"/><path class="mailles" d="${n.mailles}"/><path class="bords" d="${n.bords}"/><path class="dalles" d="${n.dalles}"/>`;
    dessin += `<g class="fer">${traits}</g><g class="or" data-e="${[1, 2, 3, 3, 4][i]}">${traits}</g>`;
  });
  // les petites lumières qui scintillent
  let graine = 7; const alea = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
  let eclats = "";
  for (let k = 0; k < 90; k++) {
    const h = 6 + 266 * Math.pow(alea(), 1.35), e = lire(EXT, h), i = lire(INT, h);
    const x = (i + (e - i) * alea()) * (alea() < .5 ? -1 : 1);
    eclats += `<circle cx="${f(x)}" cy="${f(-h)}" r="${f(.8 + alea() * .9)}" style="animation-delay:${f(-alea() * 1.8)}s;animation-duration:${f(.7 + alea() * 1.1)}s"/>`;
  }
  svg.innerHTML = dessin + `<g class="eclats">${eclats}</g>`;

  /* ------------------------------------------------------------------ */
  /* L'état : lettres lues, cadeau choisi, réponses                      */
  /* ------------------------------------------------------------------ */
  const CLE = "pour-kim-2";
  let etat = { lu: 0, fini: false, cadeau: "", q: {}, mot: "", numero: "" };
  try { etat = { ...etat, ...JSON.parse(localStorage.getItem(CLE) || "{}") }; } catch { /* navigation privée */ }
  const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch { /* tant pis */ } };

  // Le numéro n'est pas dans ce fichier public : il arrive codé à la fin du lien, après le #.
  const code = location.hash.slice(1);
  if (/^[0-9a-z]{6,9}$/.test(code)) {
    const n = parseInt(code, 36);
    if (n > 1e9 && n < 1e13) { etat.numero = "+" + n; garder(); }
  }

  const NOMS = ["", "le parvis", "le 1er étage", "le 2e étage", "le sommet"];
  const boutons = $$(".etages button");
  const annonce = $("#annonce");
  const dire = t => { annonce.textContent = ""; requestAnimationFrame(() => { annonce.textContent = t; }); };
  const questions = $$(".question");
  const dit = (el, t) => { el.textContent = ""; requestAnimationFrame(() => { el.textContent = t; }); };

  function maj() {
    const b = document.body, oui = (etat.q.q1 || "").startsWith("Oui");
    b.dataset.etape = etat.fini ? (oui ? 5 : 4) : Math.min(etat.lu, 3);
    b.dataset.fini = etat.fini ? "oui" : "";
    $$("#tour .or").forEach(g => g.classList.toggle("allume", +g.dataset.e <= etat.lu));
    boutons.forEach(btn => {
      const n = +btn.dataset.n, lue = n <= etat.lu, ouverte = n === etat.lu + 1;
      btn.dataset.etat = lue ? "lue" : ouverte ? "prete" : "fermee";
      btn.setAttribute("aria-disabled", String(!lue && !ouverte));
      $("small", btn).textContent = lue ? "relire" : ouverte ? "à ouvrir" : "";
      $("use", btn).setAttribute("href", lue ? "#env-ouverte" : "#env");
    });
    $("#accueil").hidden = etat.fini;
    $("#fin").hidden = !etat.fini;
    const t = $("#fin-titre"); t.textContent = oui ? t.dataset.oui : t.dataset.autre;
    if (!etat.fini) b.dataset.vue = "lettres";
  }

  /* ------------------------------------------------------------------ */
  /* Le cadeau et les questions à cocher                                 */
  /* ------------------------------------------------------------------ */
  $$(".question label").forEach(l => {
    const input = $("input", l), texte = l.textContent.trim();
    l.textContent = "";
    l.append(input);
    l.insertAdjacentHTML("beforeend", `<svg viewBox="0 0 30 30" aria-hidden="true"><path class="case" d="M4.500 6C11 4.600 19 5.200 25 4.500 25.700 11 25.100 18.500 25.500 25 18 25.900 11 25 4.900 25.500 3.900 19 4.900 12 4.500 6Z"/><path class="coche" d="M15 24C6 17.500 3.500 11.500 6.500 7.500 9.500 3.800 14 6 15 10.500 16.500 5 22.500 2.500 26 6 29.500 10.500 25 17.500 15 24Z"/></svg><span></span>`);
    $("span", l).textContent = texte;
  });
  const cadeaux = $$('input[name="cadeau"]'), mot = $("#mot");
  cadeaux.forEach(c => {
    c.checked = c.value === etat.cadeau;
    c.addEventListener("change", () => { etat.cadeau = c.value; garder(); dit($("#cadeau-note"), "C’est noté. On remonte ?"); });
  });
  if (etat.cadeau) $("#cadeau-note").textContent = "C’est noté. On remonte ?";
  questions.forEach(f => $$("input", f).forEach(c => {
    c.checked = c.value === etat.q[f.id];
    c.addEventListener("change", () => { etat.q = { ...etat.q, [f.id]: c.value }; garder(); f.classList.remove("manque"); $("#questions-note").textContent = ""; });
  }));
  mot.value = etat.mot;
  mot.addEventListener("input", () => { etat.mot = mot.value; garder(); });
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
  // Sur iPhone, clavier ouvert, un appui peut être lu à côté : il ferme d'abord le clavier et ne coche rien
  if (ios) {
    const page = $("#lettre-4"); let attente = 0;
    mot.addEventListener("focus", () => { clearTimeout(attente); page.classList.add("ecrit"); });
    mot.addEventListener("blur", () => { attente = setTimeout(() => page.classList.remove("ecrit"), 450); });
    page.addEventListener("pointerup", e => { if (!e.target.closest("#mot, .mot")) mot.blur(); });
  }

  /* ------------------------------------------------------------------ */
  /* Ouvrir et fermer une lettre                                         */
  /* ------------------------------------------------------------------ */
  const boite = $("#boite"), pli = $("#pli"), rabat = $("#rabat"), sceau = $("#sceau");
  let courant = 0, occupe = false, hauteur = 0;
  const feuille = n => $("#lettre-" + n);

  /* Le film : un carton, la tour Eiffel, la voiture, puis les derniers mots */
  const film = $("#lettre-3"), films = [$("#film-1"), $("#film-2")], son = $("#son"), lecture = $("#lecture"), lumiere = $("#ambiance").getContext("2d");
  const minutes = $$("[data-film]", film).map(p => ({ p, film: +p.dataset.film, de: +p.dataset.de, a: +p.dataset.a }));
  let actif = 0, muet = false;
  const effacer = () => { minutes.forEach(q => q.p.classList.remove("actif")); film.classList.remove("pres"); };
  const reglerSon = m => { muet = m; films.forEach(v => { v.muted = m; }); son.textContent = m ? "Activer le son" : "Couper le son"; };
  const arreter = () => films.forEach(v => v.pause());
  async function jouer() {
    lecture.hidden = true;
    const v = films[actif];
    try { await v.play(); }
    catch (e) {
      if (e.name === "AbortError") return;
      reglerSon(true);                           // le téléphone refuse le son : on continue sans
      try { await v.play(); } catch (e2) { if (e2.name !== "AbortError") lecture.hidden = false; }
    }
  }
  function choisir(k) { actif = k; film.dataset.actif = k + 1; effacer(); }
  function carton() { arreter(); choisir(0); lecture.hidden = true; film.dataset.phase = "carton"; }
  function lancer() {
    films.forEach(v => { if (!v.src) v.src = v.dataset.src; if (v.readyState) v.currentTime = 0; });
    reglerSon(muet); choisir(0); film.dataset.phase = "film"; jouer();
  }
  function suivre() {
    const v = films[actif];
    if (v.paused || v.ended) return;
    const t = v.currentTime;
    minutes.forEach(q => q.p.classList.toggle("actif", q.film === actif + 1 && t >= q.de && t < q.a));
    film.classList.toggle("pres", actif === 0 && t > 2.9 && t < 5.6);
    if (!calme) lumiere.drawImage(v, 0, 0, 32, 18);
    requestAnimationFrame(suivre);
  }
  films.forEach((v, k) => {
    v.addEventListener("playing", () => requestAnimationFrame(suivre));
    v.addEventListener("ended", () => {
      effacer();
      if (k === 0) { choisir(1); jouer(); return; }
      film.dataset.phase = "fin";
      setTimeout(() => { if (boite.open && film.dataset.phase === "fin") $("[data-monter]", film).focus({ preventScroll: true }); }, 700);
    });
  });
  $("#ecran").addEventListener("click", () => {
    if (film.dataset.phase !== "film") return;
    if (films[actif].paused) jouer(); else { arreter(); lecture.hidden = false; }
  });
  lecture.addEventListener("click", jouer);
  $("#lancer").addEventListener("click", lancer);
  $("#revoir").addEventListener("click", lancer);
  son.addEventListener("click", () => reglerSon(!muet));

  // charge les images de la prochaine lettre pendant qu'elle lit la précédente
  function preparer(n) {
    if (n > 4) return;
    $$("img[data-src]", feuille(n)).forEach(i => { i.src = i.dataset.src; i.removeAttribute("data-src"); });
    if (n === 3) films.forEach(v => { if (!v.src) { v.preload = "auto"; v.src = v.dataset.src; } });
  }

  async function ouvrir(btn) {
    if (occupe) return;
    const n = +btn.dataset.n;
    if (n > etat.lu + 1) {
      dire(`Lis d’abord la lettre : ${NOMS[etat.lu + 1]}.`);
      if (!calme) btn.animate([{ transform: "none" }, { transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "none" }], { duration: 260 });
      return;
    }
    occupe = true; courant = n; annonce.textContent = "";
    $$(".feuille, .film").forEach(x => { x.hidden = x.id !== "lettre-" + n; });
    const page = feuille(n);
    preparer(n);
    if (n === 3) film.dataset.phase = "noir";
    // la lettre 4 défile avec la page (voir style.css) : on garde le décor en place derrière
    hauteur = scrollY; document.body.style.setProperty("--haut", -hauteur + "px");
    document.body.dataset.lecture = n; boite.showModal(); boite.scrollTop = 0; if (n === 4) scrollTo(0, 0);
    if (!calme) {
      pli.style.display = "block";
      page.style.opacity = 0;
      const a = $("svg", btn).getBoundingClientRect(), b = pli.getBoundingClientRect();
      const dx = a.x + a.width / 2 - (b.x + b.width / 2), dy = a.y + a.height / 2 - (b.y + b.height / 2);
      await pli.animate([{ transform: `translate(${dx}px,${dy}px) scale(${a.width / b.width})` }, { transform: "none" }], { duration: 460, easing: "cubic-bezier(.2,.8,.25,1)" }).finished;
      sceau.animate([{ transform: "none", opacity: 1 }, { transform: "scale(1.18)", opacity: 0 }], { duration: 240, delay: 120, fill: "both", easing: "ease-in" });
      await rabat.animate([{ transform: "rotateX(0deg)" }, { transform: "rotateX(180deg)" }], { duration: 420, delay: 260, fill: "both", easing: "cubic-bezier(.45,0,.3,1)" }).finished;
      pli.animate([{ transform: "none", opacity: 1 }, { transform: "translateY(45vh)", opacity: 0 }], { duration: 480, delay: 120, fill: "both", easing: "ease-in" });
      const entree = n === 3 ? [{ opacity: 0 }, { opacity: 1 }]
        : [{ transform: "translateY(24vh) scale(.62)", opacity: 0 }, { opacity: 1, offset: .35 }, { transform: "none", opacity: 1 }];
      await page.animate(entree, { duration: n === 3 ? 900 : 640, easing: "cubic-bezier(.2,.75,.25,1)" }).finished;
      page.style.opacity = "";
      pli.style.display = "none";
      [pli, rabat, sceau].forEach(x => x.getAnimations().forEach(y => y.cancel()));
    }
    preparer(n + 1);
    if (n === 3) { carton(); await pause(60); }
    $("h2", page).focus({ preventScroll: true });
    occupe = false;
  }

  async function fermer(lue) {
    if (occupe || !boite.open) return false;
    occupe = true;
    const n = courant, nouvelle = lue && n > etat.lu;
    arreter(); mot.blur();
    if (!calme) await feuille(n).animate([{ transform: "none", opacity: 1 }, { transform: "translateY(6vh)", opacity: 0 }], { duration: 240, easing: "ease-in" }).finished;
    boite.close(); delete document.body.dataset.lecture; if (n === 4) scrollTo(0, hauteur);
    if (nouvelle) {
      if (!calme) await pause(220);
      etat.lu = n; garder(); maj();
      const suite = boutons.find(b => +b.dataset.n === n + 1);
      if (suite) { suite.focus({ preventScroll: true }); dire(`La tour s’allume. Lettre suivante : ${NOMS[n + 1]}.`); }
    }
    occupe = false;
    return true;
  }

  boutons.forEach(b => b.addEventListener("click", () => ouvrir(b)));
  $$("[data-monter]").forEach(b => b.addEventListener("click", () => {
    if (courant === 1 && !etat.cadeau) {
      dit($("#cadeau-note"), "Choisis d’abord ton cadeau.");
      $("#cadeaux").scrollIntoView({ block: "center", behavior: calme ? "auto" : "smooth" });
      return;
    }
    fermer(true);
  }));
  // fermer avant la fin ne compte pas : le cadeau et les réponses restent à donner
  const quitter = () => fermer(courant === 2 || courant === 3 || (courant === 1 && !!etat.cadeau));
  $("#fermer").addEventListener("click", quitter);
  boite.addEventListener("cancel", e => { e.preventDefault(); quitter(); });

  /* ------------------------------------------------------------------ */
  /* Ses réponses : on vérifie, puis on prépare le message               */
  /* ------------------------------------------------------------------ */
  // ce qui part, c'est toujours ce qui est coché à l'écran
  function relever() {
    questions.forEach(f => { const c = $("input:checked", f); if (c) etat.q = { ...etat.q, [f.id]: c.value }; });
    etat.mot = mot.value; garder();
  }
  $("#valider").addEventListener("click", async () => {
    relever();
    const vides = questions.filter(f => !etat.q[f.id]);
    questions.forEach(f => f.classList.toggle("manque", vides.includes(f)));
    if (vides.length) {
      dit($("#questions-note"), vides.length === 1 ? "Il manque une réponse." : `Il manque ${vides.length} réponses.`);
      vides[0].scrollIntoView({ block: "center", behavior: calme ? "auto" : "smooth" });
      return;
    }
    if (!await fermer(false)) return;
    etat.lu = 4; etat.fini = true; garder();
    document.body.dataset.vue = "fin"; $("#note").textContent = "";
    maj();
    $("#fin-titre").focus({ preventScroll: true });
    if (etat.q.q1.startsWith("Oui")) feux();
  });

  function message() {
    const l = ["Mes réponses à ta lettre ❤️", "", `🎁 Mon cadeau de Noël : ${etat.cadeau || "à choisir"}`];
    questions.forEach((f, i) => l.push("", `${i + 1}) ${f.dataset.sujet} : ${etat.q[f.id]}`));
    if (etat.mot.trim()) l.push("", `💬 Mon petit mot : ${etat.mot.trim()}`);
    l.push("", "Kim");
    return l.join("\n");
  }
  async function copier() {
    relever();
    try { await navigator.clipboard.writeText(message()); dit($("#note"), "Message copié. Colle-le dans ta conversation avec Melvin."); }
    catch { dit($("#note"), "Impossible de copier ici. Appuie sur « Envoyer mes réponses »."); }
  }
  $("#envoyer").addEventListener("click", () => {
    relever();
    if (ios || /Android/i.test(navigator.userAgent)) location.href = `sms:${etat.numero}${ios ? "&" : "?"}body=${encodeURIComponent(message())}`;
    else copier();
  });
  $("#copier").addEventListener("click", copier);
  $("#changer").addEventListener("click", () => ouvrir(boutons[3]));
  $("#relire").addEventListener("click", () => { document.body.dataset.vue = "lettres"; setTimeout(() => boutons[0].focus({ preventScroll: true }), 80); });
  $("#retour").addEventListener("click", () => { document.body.dataset.vue = "fin"; });
  $("#debut").addEventListener("click", () => {
    etat = { lu: 0, fini: false, cadeau: "", q: {}, mot: "", numero: etat.numero }; garder();
    $$("#boite input").forEach(c => { c.checked = false; }); mot.value = ""; $("#cadeau-note").textContent = ""; $("#questions-note").textContent = "";
    fusees = []; etincelles = []; finFeux = 0; maj();
    boutons[0].focus({ preventScroll: true });
  });

  /* ------------------------------------------------------------------ */
  /* La neige, puis le feu d'artifice de minuit                          */
  /* ------------------------------------------------------------------ */
  const toile = $("#ciel-anime"), c = toile.getContext("2d");
  let L = 0, H = 0, flocons = [], fusees = [], etincelles = [], finFeux = 0, dernier = 0, prochaine = 0;
  const COULEURS = ["#ffcf6b", "#ffefc2", "#3fd49a", "#ff6b6b", "#9ecbff"];
  function tailler() {
    const d = Math.min(devicePixelRatio || 1, 2);
    L = innerWidth; H = innerHeight;
    toile.width = L * d; toile.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.round(Math.min(80, 20 + L * H / 16000));
    flocons = Array.from({ length: n }, () => ({ x: Math.random() * L, y: Math.random() * H, r: .7 + Math.random() * 1.9, v: 14 + Math.random() * 26, p: Math.random() * 6.3 }));
    if (calme) neige(0);
  }
  function neige(dt) {
    c.fillStyle = "#fff"; c.globalAlpha = .82; c.beginPath();
    for (const q of flocons) {
      q.y += q.v * dt; q.p += dt; q.x += Math.sin(q.p) * 9 * dt;
      if (q.y > H + 4) { q.y = -4; q.x = Math.random() * L; }
      c.moveTo(q.x + q.r, q.y); c.arc(q.x, q.y, q.r, 0, 6.3);
    }
    c.fill(); c.globalAlpha = 1;
  }
  function feux() { if (!calme) { finFeux = performance.now() + 14000; prochaine = 0; } }
  function artifice(t, dt) {
    if (t < finFeux && t > prochaine) {
      prochaine = t + 420 + Math.random() * 520;
      fusees.push({ x: L * (.08 + Math.random() * .84), y: H * .86, vy: -H * (.62 + Math.random() * .16), but: H * (.1 + Math.random() * .3), k: COULEURS[Math.floor(Math.random() * COULEURS.length)] });
    }
    fusees = fusees.filter(q => {
      q.y += q.vy * dt; c.fillStyle = "#ffe7b0"; c.fillRect(q.x - 1, q.y, 2, 7);
      if (q.y > q.but) return true;
      const n = 60, v0 = Math.min(190, L * .3) * (.75 + Math.random() * .5);
      for (let i = 0; i < n; i++) {
        const a = i / n * 6.283, v = v0 * (i % 3 ? .82 + Math.random() * .28 : .4 + Math.random() * .3);
        etincelles.push({ x: q.x, y: q.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vie: 1, d: .55 + Math.random() * .35, k: Math.random() < .2 ? "#fff6dc" : q.k });
      }
      return false;
    });
    c.lineWidth = 2; c.lineCap = "round";
    etincelles = etincelles.filter(q => {
      q.vie -= dt * q.d; q.vx *= 1 - 1.3 * dt; q.vy = q.vy * (1 - 1.3 * dt) + 46 * dt; q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.vie <= 0) return false;
      c.globalAlpha = Math.min(1, q.vie * 1.6); c.strokeStyle = q.k;
      c.beginPath(); c.moveTo(q.x - q.vx * .075, q.y - q.vy * .075); c.lineTo(q.x, q.y); c.stroke();
      return true;
    });
    c.globalAlpha = 1;
  }
  function boucle(t) {
    const dt = Math.min(.05, (t - dernier) / 1000 || 0); dernier = t;
    if (!document.hidden && !boite.open) { c.clearRect(0, 0, L, H); neige(dt); artifice(t, dt); }
    requestAnimationFrame(boucle);
  }

  addEventListener("resize", tailler);
  document.body.dataset.vue = etat.fini ? "fin" : "lettres";
  tailler(); maj();
  if (etat.lu < 4) addEventListener("load", () => preparer(etat.lu + 1));
  if (!calme) requestAnimationFrame(boucle);
})();
