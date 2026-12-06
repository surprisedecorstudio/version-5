/* Surprise Decor Studio — copy-4 "booking desk": home → occasion → package → 4-step booking → WhatsApp
   Uses PACKAGES, GALLERY, ADDONS, AREAS from data.js. Routes: #/  #/c/<occasion>  #/p/<package-slug> */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const T = (k, fb) => (window.I18N ? window.I18N.t(k, fb) : fb);
  const wa = (text) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  const rupees = (n) => "₹" + n.toLocaleString("en-IN");
  const slug = (s) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pc = (n) => (n === 1 && (!window.I18N || window.I18N.lang === "en") ? "1 package" : T("pkg.count", "{n} packages").replace("{n}", n));
  const thumb = (src) => src.replace("images/", "images/thumbs/");
  const track = (name, params) => {
    try {
      if (window.gtag) window.gtag("event", name, params || {});
      (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: name }, params || {}));
    } catch (e) { /* optional */ }
  };
  const view = $("#view");

  /* ---------- Occasions (the store's departments) ---------- */
  const OCCASIONS = [
    { id: "birthday", short: "Birthday", name: "Birthday", icon: "🎂", cover: "images/birthday-066.webp", line: "Balloons, neon names, kids themes and milestone birthdays" },
    { id: "anniversary", short: "Anniversary", name: "Anniversary", icon: "💞", cover: "images/anniversary-019.webp", line: "Balloon rings, hearts and couple name boards" },
    { id: "couples", short: "Proposal", name: "Proposal & room", icon: "💍", cover: "images/couples-103.webp", line: "Marry-me setups, romantic rooms and bride-to-be nights" },
    { id: "baby", short: "Baby", name: "Baby shower & naming", icon: "👶", cover: "images/baby-106.webp", line: "Baby shower, welcome home and naming ceremony" },
    { id: "haldi", short: "Haldi", name: "Haldi & mehndi", icon: "💛", cover: "images/haldi-010.webp", line: "Marigold backdrops, umbrellas, seating and swings" },
    { id: "pooja", short: "Festivals", name: "Navratri & Ganpati", icon: "🪔", cover: "images/pooja-213.webp", line: "Mata ki chowki, mandap and floral darbar" },
    { id: "custom", short: "Office", name: "Office & corporate", icon: "🏢", cover: "images/birthday-126.webp", line: "Your company name and colours, at your office or banquet" },
  ];
  const occ = (id) => OCCASIONS.find((o) => o.id === id);
  PACKAGES.forEach((p) => { p.slug = slug(p.name); });
  const inOcc = (id) => PACKAGES.filter((p) => p.category === id);
  const fromPrice = (list) => { const ps = list.filter((p) => p.price).map((p) => p.price); return ps.length ? Math.min(...ps) : null; };
  const priceText = (p) => (p.price ? rupees(p.price) : T("On request", "On request"));
  const photoFor = (p) => p.image || (GALLERY.find((g) => g.cat === p.category) || {}).src || "images/birthday-126.webp";

  /* ---------- Booking state (kept for the visit, shared across packages) ---------- */
  const SLOTS = [["morning", "Morning", "8 am – 12 pm"], ["afternoon", "Afternoon", "12 – 4 pm"], ["evening", "Evening", "4 – 8 pm"], ["night", "Night", "8 – 11 pm"]];
  const VENUES = ["🏠 Home", "🏨 Hotel room", "☕ Café / restaurant", "🏢 Office", "🏛️ Banquet hall", "🌳 Society / outdoor"];
  const blank = { date: "", slot: "", area: "", venue: "", backdrop: "", colours: "", addons: [], name: "", phone: "", notes: "" };
  let B = Object.assign({}, blank);
  try { B = Object.assign({}, blank, JSON.parse(sessionStorage.getItem("sds4-booking") || "{}")); } catch (e) { /* ignore */ }
  const save = () => { try { sessionStorage.setItem("sds4-booking", JSON.stringify(B)); } catch (e) { /* ignore */ } };

  /* ---------- Shared bits ---------- */
  function setTitle(t) { document.title = t + " | Surprise Decor Studio Ahmedabad"; }
  function crumbs(items) {
    return `<nav class="crumbs" aria-label="Breadcrumb"><ol>${items.map((c, i) => i < items.length - 1
      ? `<li><a href="${c[1]}">${esc(c[0])}</a></li>` : `<li aria-current="page">${esc(c[0])}</li>`).join("")}</ol></nav>`;
  }
  function card(p) {
    return `<li class="pcard">
      <a href="#/p/${p.slug}" class="pcard-link">
        <span class="pcard-pic"><img src="${thumb(photoFor(p))}" alt="" loading="lazy" width="440" height="440" />${p.badge ? `<span class="tag">${esc(p.badge)}</span>` : ""}</span>
        <span class="pcard-body">
          <span class="pcard-kind">${esc(p.label)}</span>
          <span class="pcard-name">${esc(p.name)}</span>
          <span class="pcard-price">${p.price ? `<small>Starting from</small> ${rupees(p.price)}` : `<small>Price</small> ${T("On request", "On request")}`}</span>
        </span>
      </a></li>`;
  }

  /* ---------- Home ---------- */
  function home() {
    setTitle("Book a Decoration");
    const min = fromPrice(PACKAGES);
    const picks = PACKAGES.filter((p) => p.badge === "Bestseller" || p.badge === "Trending").slice(0, 4);
    view.innerHTML = `
      <section class="intro">
        <div class="wrap intro-grid">
          <div>
            <h1>Book a surprise decoration in four steps.</h1>
            <p class="intro-sub">Choose the occasion, pick a package, tell us when and where. Your booking goes to us on WhatsApp and we confirm the design and final price there.</p>
            <ol class="mini-steps">
              <li><b>1</b> Occasion</li><li><b>2</b> Package</li><li><b>3</b> Date &amp; area</li><li><b>4</b> Send on WhatsApp</li>
            </ol>
          </div>
          <div class="intro-ticket" aria-hidden="true">
            <div class="ticket ticket-demo">
              <p class="t-head">Your booking</p>
              <dl><dt>Package</dt><dd>Neon Name Backdrop Decor</dd><dt>Date</dt><dd>Sat, evening</dd><dt>Area</dt><dd>Bopal · Home</dd></dl>
              <div class="t-tear"></div>
              <p class="t-total"><span>Starting from</span> <strong>₹3,499</strong></p>
            </div>
          </div>
        </div>
      </section>
      <section class="wrap sec" aria-labelledby="occH">
        <h2 id="occH">What are we celebrating?</h2>
        <ul class="occ-grid">${OCCASIONS.map((o) => {
          const list = inOcc(o.id); const f = fromPrice(list);
          return `<li><a class="occ-tile" href="#/c/${o.id}">
            <img src="${thumb(o.cover)}" alt="" loading="lazy" width="440" height="550" />
            <span class="occ-info"><span class="occ-name">${o.icon} ${esc(o.name)}</span>
            <span class="occ-line">${esc(o.line)}</span>
            <span class="occ-meta">${pc(list.length)}${f ? ` · ${T("from", "from")} ${rupees(f)}` : ""}</span></span>
          </a></li>`;
        }).join("")}</ul>
      </section>
      <section class="wrap sec" aria-labelledby="popH">
        <h2 id="popH">Customers often start with these</h2>
        <ul class="pgrid">${picks.map(card).join("")}</ul>
      </section>
      <section class="sec band">
        <div class="wrap band-grid">
          <div><h2>Good to know before you book</h2></div>
          <ul class="facts">
            <li><b>${T("facts.start", "Packages start at {p}.").replace("{p}", rupees(min))}</b> Colours, names and theme can be changed in every package.</li>
            <li><b>Setup and cleanup are done by our team.</b> Most room and balloon setups take 1–2 hours.</li>
            <li><b>Book 2–3 days ahead</b> for weekends and festivals. Same-day is often possible — ask on WhatsApp.</li>
            <li><b>Your date is blocked once the advance is received.</b> We confirm design and price on WhatsApp first.</li>
          </ul>
        </div>
      </section>
      <section class="wrap sec" aria-labelledby="workH">
        <h2 id="workH">Recent setups</h2>
        <ul class="strip" tabindex="0" aria-labelledby="workH">${GALLERY.filter((_, i) => i % 9 === 0).slice(0, 10).map((g) => `<li><img src="${thumb(g.src)}" alt="${esc(g.title)}" loading="lazy" width="440" height="550" /></li>`).join("")}</ul>
        <p><a class="link" href="https://www.instagram.com/surprise_decor_studio_amd/" target="_blank" rel="noopener">See more on Instagram</a></p>
      </section>`;
  }

  /* ---------- Occasion listing ---------- */
  const BUDGETS = [["all", "Any budget", 0, 1e9], ["u2", "Under ₹2,000", 0, 1999], ["2to4", "₹2,000 – ₹4,000", 2000, 4000], ["4plus", "Above ₹4,000", 4001, 1e9]];
  function listing(id) {
    const o = occ(id);
    if (!o) return home();
    setTitle(o.name + " Decoration");
    const all = inOcc(id);
    view.innerHTML = `
      <section class="wrap sec">
        ${crumbs([["Home", "#/"], [o.name, ""]])}
        <div class="list-head">
          <div><h1>${o.icon} ${esc(o.name)}</h1><p class="intro-sub">${esc(o.line)}</p></div>
        </div>
        <div class="filters" role="group" aria-label="Budget">
          ${BUDGETS.map((b, i) => `<button type="button" class="chip" data-b="${b[0]}" aria-pressed="${i === 0}">${b[1]}</button>`).join("")}
        </div>
        <p class="count" id="count" aria-live="polite"></p>
        <ul class="pgrid" id="plist"></ul>
        <div class="custom-ask">
          <p><b>Don't see what you want?</b> Send us a photo or idea and we'll quote it.</p>
          <a class="btn btn-wa" target="_blank" rel="noopener" href="${wa(`Hi Surprise Decor Studio! I'm looking for a ${o.name} decoration. Here is my idea:`)}">Send my idea on WhatsApp</a>
        </div>
        <h2 class="other-h">Other occasions</h2>
        <ul class="other">${OCCASIONS.filter((x) => x.id !== id).map((x) => `<li><a href="#/c/${x.id}">${x.icon} ${esc(x.name)}</a></li>`).join("")}</ul>
      </section>`;
    const draw = (bid) => {
      const b = BUDGETS.find((x) => x[0] === bid);
      const list = all.filter((p) => bid === "all" || (p.price && p.price >= b[2] && p.price <= b[3]));
      $("#plist").innerHTML = list.length ? list.map(card).join("") : `<li class="none">No package in this budget yet — send us your idea on WhatsApp and we'll suggest one.</li>`;
      $("#count").textContent = pc(list.length);
      window.I18N && window.I18N.refresh(view);
    };
    $(".filters").addEventListener("click", (e) => {
      const c = e.target.closest(".chip"); if (!c) return;
      $$(".chip", e.currentTarget).forEach((x) => x.setAttribute("aria-pressed", String(x === c)));
      draw(c.dataset.b);
    });
    draw("all");
  }

  /* ---------- Package page with booking steps ---------- */
  function product(s) {
    const p = PACKAGES.find((x) => x.slug === s);
    if (!p) return home();
    const o = occ(p.category);
    setTitle(p.name);
    const extra = GALLERY.filter((g) => g.cat === p.category && g.src !== p.image).slice(0, 4);
    const pics = [{ src: photoFor(p), title: p.name }].concat(extra);
    const today = new Date(); const iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    view.innerHTML = `
      <section class="wrap sec">
        ${crumbs([["Home", "#/"], [o.name, "#/c/" + o.id], [p.name, ""]])}
        <div class="pdp">
          <div class="pdp-main">
            <div class="pdp-top">
              <div class="pdp-gallery">
                <img class="pdp-hero" id="pdpHero" src="${pics[0].src}" alt="${esc(pics[0].title)}" width="640" height="800" />
                <ul class="pdp-thumbs">${pics.map((g, i) => `<li><button type="button" data-src="${g.src}" data-alt="${esc(g.title)}" aria-pressed="${i === 0}" aria-label="Show photo ${i + 1}"><img src="${thumb(g.src)}" alt="" loading="lazy" /></button></li>`).join("")}</ul>
                ${extra.length ? `<p class="note">Photo 1 is this package. The others are more setups like it by our team.</p>` : ""}
              </div>
              <div class="pdp-info">
                <p class="pcard-kind">${esc(p.label)}${p.badge ? ` <span class="tag tag-inline">${esc(p.badge)}</span>` : ""}</p>
                <h1>${esc(p.name)}</h1>
                <p class="pdp-price">${p.price ? `<small>Starting from</small> <strong>${rupees(p.price)}</strong>` : `<small>Price</small> <strong>${T("On request", "On request")}</strong>`}</p>
                <h2 class="h-small">What's included</h2>
                <ul class="incl">${p.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
                <h2 class="h-small">Good to know</h2>
                <ul class="know">
                  <li>Colours, theme and name can be changed.</li>
                  <li>Setup and cleanup by our team.</li>
                  <li>Final price depends on size and add-ons. We confirm it on WhatsApp before you pay.</li>
                </ul>
                <button type="button" class="btn btn-dark" id="toSteps">Book this package</button>
              </div>
            </div>

            <form class="steps" id="book-steps" novalidate>
              <h2>Book this package</h2>
              <fieldset class="step" id="st1">
                <legend><b>1</b> When?</legend>
                <label class="field">Event Date*<input type="date" name="date" min="${iso}" value="${esc(B.date)}" required /></label>
                <p class="field-label" id="slotL">Preferred time</p>
                <div class="slots" role="radiogroup" aria-labelledby="slotL">${SLOTS.map((x) => `<label class="slot"><input type="radio" name="slot" value="${x[0]}" ${B.slot === x[0] ? "checked" : ""} /><span><b>${x[1]}</b><small>${x[2]}</small></span></label>`).join("")}</div>
                <p class="hint">We confirm the exact time on WhatsApp.</p>
              </fieldset>
              <fieldset class="step" id="st2">
                <legend><b>2</b> Where?</legend>
                <label class="field">Area / Location*
                  <select name="area" required><option value="">Select area</option>${AREAS.map((a) => `<option value="${a}" ${B.area === a ? "selected" : ""}>${a}</option>`).join("")}<option value="Other area" ${B.area === "Other area" ? "selected" : ""}>Other area</option></select>
                </label>
                <p class="field-label" id="venueL">Where should we set it up?</p>
                <div class="venues" role="radiogroup" aria-labelledby="venueL">${VENUES.map((v) => `<label class="venue"><input type="radio" name="venue" value="${v.replace(/^\S+\s/, "")}" ${B.venue === v.replace(/^\S+\s/, "") ? "checked" : ""} /><span>${v}</span></label>`).join("")}</div>
              </fieldset>
              <fieldset class="step" id="st3">
                <legend><b>3</b> Make it yours</legend>
                <div class="two">
                  <label class="field">Name or age on the backdrop<input type="text" name="backdrop" value="${esc(B.backdrop)}" placeholder="e.g. Happy 25th Priya" /></label>
                  <label class="field">Colours you like<input type="text" name="colours" value="${esc(B.colours)}" placeholder="e.g. Pink & gold" /></label>
                </div>
                <p class="field-label">Add-ons <small>(price shared on WhatsApp)</small></p>
                <div class="addons">${ADDONS.map((a) => { const v = a.replace(/^\S+\s/, ""); return `<label class="addon"><input type="checkbox" name="addons" value="${v}" ${B.addons.includes(v) ? "checked" : ""} /><span>${a}</span></label>`; }).join("")}</div>
              </fieldset>
              <fieldset class="step" id="st4">
                <legend><b>4</b> Your details</legend>
                <div class="two">
                  <label class="field">Your Name*<input type="text" name="name" value="${esc(B.name)}" autocomplete="name" placeholder="e.g. Priya Shah" required /></label>
                  <label class="field">Phone Number*<input type="tel" name="phone" value="${esc(B.phone)}" inputmode="numeric" maxlength="10" autocomplete="tel-national" placeholder="10-digit mobile" required /></label>
                </div>
                <label class="field">Anything else?<textarea name="notes" rows="3" placeholder="Surprise time, gate or parking details, cake message...">${esc(B.notes)}</textarea></label>
              </fieldset>
              <p class="form-error" id="formError" role="alert"></p>
            </form>
          </div>

          <aside class="pdp-side" aria-label="Your booking">
            <div class="ticket" id="ticket"></div>
          </aside>
        </div>
      </section>
      <div class="buybar" id="buybar">
        <p><small>Starting from</small> <strong>${priceText(p)}</strong></p>
        <button type="button" class="btn btn-wa" id="buyBtn">Continue booking</button>
      </div>`;

    // gallery thumbs
    $(".pdp-thumbs").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      $("#pdpHero").src = b.dataset.src; $("#pdpHero").alt = b.dataset.alt;
      $$(".pdp-thumbs button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    });

    const form = $("#book-steps");
    $("#toSteps").addEventListener("click", () => { $("#st1").scrollIntoView({ behavior: "smooth", block: "start" }); setTimeout(() => form.elements.date.focus({ preventScroll: true }), 400); });
    const read = () => {
      const f = form.elements;
      B.date = f.date.value; B.slot = (form.querySelector("[name=slot]:checked") || {}).value || "";
      B.area = f.area.value; B.venue = (form.querySelector("[name=venue]:checked") || {}).value || "";
      B.backdrop = f.backdrop.value; B.colours = f.colours.value;
      B.addons = $$("[name=addons]:checked", form).map((x) => x.value);
      B.name = f.name.value; B.phone = f.phone.value; B.notes = f.notes.value;
      save();
    };
    const missing = () => {
      const m = [];
      if (!B.date) m.push("date"); if (!B.area) m.push("area");
      if (!B.name.trim()) m.push("name"); if (!/^[6-9]\d{9}$/.test(B.phone.trim())) m.push("phone");
      return m;
    };
    const prettyDate = (d, loc) => new Date(d + "T00:00").toLocaleDateString(loc || "en-IN", { weekday: "short", day: "numeric", month: "short" });
    const slotName = () => { const s = SLOTS.find((x) => x[0] === B.slot); return s ? s[1] : ""; };
    const dd = (label, val) => `<dt>${label}</dt><dd${val ? "" : ' class="empty"'}>${val ? esc(val) : "—"}</dd>`;

    $("#ticket").innerHTML = `<div id="tBody"></div>
        <button type="button" class="btn btn-wa btn-full" id="sendBtn">Send booking on WhatsApp</button>
        <p class="t-note">Add-on prices and the final total are confirmed on WhatsApp.</p>`;
    $("#sendBtn").addEventListener("click", send);
    function ticket() {
      const req = [!!B.date, !!B.area, !!(B.name.trim() && /^[6-9]\d{9}$/.test(B.phone.trim()))];
      const mine = !!(B.backdrop.trim() || B.colours.trim() || B.addons.length) || req.every(Boolean); // step 3 is optional
      const done = req.filter(Boolean).length + (mine ? 1 : 0);
      const loc = { hi: "hi-IN", gu: "gu-IN" }[window.I18N ? window.I18N.lang : "en"] || "en-IN";
      $("#tBody").innerHTML = `
        <p class="t-head">Your booking</p>
        <p class="t-pkg">${esc(p.name)}</p>
        <dl>
          ${dd(T("Date", "Date"), B.date ? prettyDate(B.date, loc) + (B.slot ? ", " + T(slotName(), slotName()).toLowerCase() : "") : "")}
          ${dd(T("Area", "Area"), B.area ? T(B.area, B.area) + (B.venue ? " · " + T(B.venue, B.venue) : "") : "")}
          ${dd(T("Backdrop", "Backdrop"), B.backdrop)}
          ${dd(T("Add-ons", "Add-ons"), B.addons.map((a) => T(a, a)).join(", "))}
        </dl>
        <div class="t-tear" aria-hidden="true"></div>
        <p class="t-total"><span>Starting from</span> <strong>${priceText(p)}</strong></p>
        <p class="t-progress"><span>${T("st.done", "{n} of 4 steps done").replace("{n}", done)}</span><span class="meter"><i style="width:${done * 25}%"></i></span></p>`;
      const ready = missing().length === 0;
      $("#buyBtn").textContent = ready ? T("Send booking on WhatsApp", "Send booking on WhatsApp") : T("Continue booking", "Continue booking");
      window.I18N && window.I18N.refresh($("#tBody"));
    }
    function send() {
      read();
      const m = missing();
      $$(".invalid", form).forEach((x) => x.classList.remove("invalid"));
      if (m.length) {
        m.forEach((k) => form.elements[k].classList.add("invalid"));
        $("#formError").textContent = m.length === 1 && m[0] === "phone" && B.phone ? T("form.phone", "Please enter a valid 10-digit mobile number.") : T("form.required", "Please fill in all the required details (*).");
        form.elements[m[0]].focus();
        return;
      }
      $("#formError").textContent = "";
      const lines = [
        "Hi Surprise Decor Studio! I'd like to book:",
        `Package: ${p.name}` + (p.price ? ` (starting ${rupees(p.price)})` : ""),
        `Date: ${new Date(B.date + "T00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}` + (B.slot ? ` – ${slotName()} (${SLOTS.find((x) => x[0] === B.slot)[2]})` : ""),
        `Area: ${B.area}` + (B.venue ? ` – ${B.venue}` : ""),
      ];
      if (B.backdrop.trim()) lines.push(`Name on backdrop: ${B.backdrop.trim()}`);
      if (B.colours.trim()) lines.push(`Colours: ${B.colours.trim()}`);
      if (B.addons.length) lines.push(`Add-ons: ${B.addons.join(", ")}`);
      lines.push(`Name: ${B.name.trim()}`, `Phone: ${B.phone.trim()}`);
      if (B.notes.trim()) lines.push(`Note: ${B.notes.trim()}`);
      track("booking_send", { pkg: p.name });
      window.open(wa(lines.join("\n")), "_blank", "noopener");
    }
    form.addEventListener("input", () => { read(); ticket(); });
    form.addEventListener("change", () => { read(); ticket(); });
    form.addEventListener("submit", (e) => { e.preventDefault(); send(); });
    $("#buyBtn").addEventListener("click", () => {
      read();
      const m = missing();
      if (!m.length) return send();
      const target = { date: "st1", area: "st2", name: "st4", phone: "st4" }[m[0]];
      $("#" + target).scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(() => form.elements[m[0]].focus({ preventScroll: true }), 400);
    });
    ticket();
    // show the bottom bar only once the summary is out of view (phones)
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((en) => { const bb = $("#buybar"); if (!bb) return io.disconnect(); bb.classList.toggle("hide", en[0].isIntersecting); });
      io.observe($("#ticket"));
    }
  }

  /* ---------- Router ---------- */
  function route() {
    const h = location.hash.replace(/^#\/?/, "");
    if (h === "" || h === "/") home();
    else if (h.startsWith("c/")) listing(h.slice(2));
    else if (h.startsWith("p/")) product(h.slice(2));
    else if (view.innerHTML.trim()) return; // in-page anchors such as #view
    else home();
    $$("#barNav a").forEach((a) => a.setAttribute("aria-current", String(a.getAttribute("href") === "#/" + h.replace(/^p\/.*/, (m) => { const p = PACKAGES.find((x) => "p/" + x.slug === m); return p ? "c/" + p.category : m; }))));
    window.scrollTo(0, 0);
    if (window.I18N) window.I18N.refresh(view);
    track("page_view", { route: h || "home" });
  }
  let first = true;
  window.addEventListener("hashchange", () => { route(); if (!first) view.focus({ preventScroll: true }); });

  /* ---------- Static parts ---------- */
  $("#barNav").innerHTML = OCCASIONS.map((o) => `<a href="#/c/${o.id}">${esc(o.short)}</a>`).join("");
  $("#footAreas").textContent = AREAS.join(", ");
  $("#year").textContent = new Date().getFullYear();
  $("#waFloat").href = wa("Hi Surprise Decor Studio! I'd like to book a decoration. Please share details.");

  document.addEventListener("langchange", () => { const y = window.scrollY; route(); window.scrollTo(0, y); });
  route();
  first = false;
  if (window.I18N) window.I18N.init();
})();
