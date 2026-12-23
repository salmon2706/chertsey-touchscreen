/* On-screen enquiry form for the stand. Posts to the same Google Sheet as
   https://enquire.instarinse.com/, so one list holds both QR and screen enquiries.
   The thank-you only shows once the sheet has confirmed the row. */
(function () {
  var SHEET = "https://script.google.com/macros/s/AKfycbyhj-tV8_bQt96dzRbJNfl-nskAH7F90pPj-3UeCOz4Jp-g7V3CozgBI6XnQ9KA6Uzv/exec";
  var EVENT = "Compass Group HQ Chertsey screen";
  var THANKS_MS = 10 * 1000;

  var box = document.getElementById("enq");
  var panel = document.getElementById("enq-panel");
  var thanks = document.getElementById("enq-thanks");
  var err = document.getElementById("enq-err");
  var send = document.getElementById("enq-send");
  var fieldEls = Array.prototype.slice.call(box.querySelectorAll(".enq-field"));
  var values = {};
  var active = 0;
  var sending = false;
  var thanksTimer = null;
  var keyboard = null;

  function names() { return fieldEls.map(function (f) { return f.dataset.name; }); }
  function current() { return names()[active]; }

  function paint() {
    fieldEls.forEach(function (f, i) {
      var v = values[f.dataset.name] || "";
      f.classList.toggle("on", i === active);
      f.classList.toggle("empty", !v);
      f.querySelector(".enq-text").textContent = v;
    });
    var isEmail = current() === "email";
    var v = values[current()] || "";
    var wordStart = v === "" || /\s$/.test(v);
    var sentenceStart = v === "" || /[.!?]\s$/.test(v);
    var capital = current() === "comments" ? sentenceStart : wordStart;
    keyboard.setShift(capital, !isEmail);
    send.disabled = sending;
  }

  function setActive(i) {
    active = Math.max(0, Math.min(fieldEls.length - 1, i));
    paint();
  }

  function showError(message) {
    err.textContent = message || "";
    err.hidden = !message;
  }

  function onKey(ch) {
    var n = current();
    var v = values[n] || "";
    if (n === "email") ch = ch.toLowerCase();
    if (n === "email" && ch === " ") return;
    values[n] = (v + ch).slice(0, n === "comments" ? 400 : 120);
    showError("");
    paint();
  }

  function onBack() {
    var n = current();
    values[n] = (values[n] || "").slice(0, -1);
    paint();
  }

  function onNext() { setActive((active + 1) % fieldEls.length); }

  function validEmail(value) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value); }

  function payload() {
    return JSON.stringify({
      name: (values.name || "").trim(),
      email: (values.email || "").trim(),
      site: (values.site || "").trim() || "(not given)",
      event: EVENT,
      comments: (values.comments || "").trim() || "(not given)"
    });
  }

  function post() {
    return fetch(SHEET, {
      method: "POST",
      mode: "cors",
      headers: { "Content-Type": "text/plain" },
      body: payload()
    }).then(function (response) {
      return response.json().catch(function () { return {}; }).then(function (json) {
        if (!response.ok || json.ok === false) throw new Error(json.error || "sheet " + response.status);
      });
    });
  }

  function onSend() {
    if (sending) return;
    if (!(values.name || "").trim()) { setActive(0); showError("Please add your name."); return; }
    if (!validEmail((values.email || "").trim())) { setActive(1); showError("Please add a valid email."); return; }
    sending = true;
    showError("");
    send.textContent = "Sending";
    paint();
    post().then(function () {
      panel.hidden = true;
      thanks.hidden = false;
      clearTimeout(thanksTimer);
      thanksTimer = setTimeout(close, THANKS_MS);
    }).catch(function () {
      showError("That did not send. Please try again, or scan the code with your phone.");
    }).then(function () {
      sending = false;
      send.textContent = "Send enquiry";
      paint();
    });
  }

  function reset() {
    values = {};
    active = 0;
    sending = false;
    clearTimeout(thanksTimer);
    showError("");
    send.textContent = "Send enquiry";
    panel.hidden = false;
    thanks.hidden = true;
    paint();
  }

  function open() {
    reset();
    box.classList.add("on");
    box.setAttribute("aria-hidden", "false");
    window.armIdle && window.armIdle();
  }

  function close() {
    box.classList.remove("on");
    box.setAttribute("aria-hidden", "true");
    reset();
  }

  window.closeEnquiry = close;
  window.enquiryOpen = function () { return box.classList.contains("on"); };

  keyboard = window.IrKeyboard.mount(document.getElementById("kb"), { onKey: onKey, onBack: onBack, onNext: onNext });
  fieldEls.forEach(function (f, i) {
    f.addEventListener("pointerdown", function (e) { e.preventDefault(); setActive(i); });
  });
  send.addEventListener("click", onSend);
  document.getElementById("enq-close").addEventListener("click", close);
  document.getElementById("enq-done").addEventListener("click", close);
  document.querySelectorAll("[data-enquire]").forEach(function (el) { el.addEventListener("click", open); });
  paint();
})();
