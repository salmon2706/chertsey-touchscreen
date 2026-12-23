/* On-screen keyboard for the stand. The page draws its own keys so it never
   depends on the TV's browser showing a system keyboard.
   IrKeyboard.mount(el, handlers) draws the keys. handlers.onKey(char),
   onBack(), onNext() are called as keys are pressed. */
(function () {
  var ROWS = [
    "1234567890".split(""),
    "qwertyuiop".split(""),
    "asdfghjkl".split(""),
    "zxcvbnm".split("")
  ];
  var REPEAT_DELAY = 420;
  var REPEAT_EVERY = 70;

  function key(label, cls, flex) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "key " + (cls || "");
    b.style.flex = String(flex || 1);
    b.innerHTML = label;
    b.setAttribute("tabindex", "-1");
    return b;
  }

  function mount(el, handlers) {
    var shifted = false;
    var letters = [];
    var shiftKey;
    var enabled = { shift: true };

    function paintCase() {
      letters.forEach(function (k) {
        k.el.textContent = shifted ? k.ch.toUpperCase() : k.ch;
      });
      shiftKey.classList.toggle("on", shifted);
      shiftKey.disabled = !enabled.shift;
    }

    function press(el2, fn, repeat) {
      var timer = null;
      function stop() { clearTimeout(timer); clearInterval(timer); }
      el2.addEventListener("pointerdown", function (e) {
        e.preventDefault();
        fn();
        if (repeat) {
          timer = setTimeout(function () { timer = setInterval(fn, REPEAT_EVERY); }, REPEAT_DELAY);
        }
      });
      ["pointerup", "pointerleave", "pointercancel"].forEach(function (t) { el2.addEventListener(t, stop); });
    }

    function typeChar(ch) {
      var out = ch;
      if (/[a-z]/.test(ch) && shifted) out = ch.toUpperCase();
      handlers.onKey(out);
      if (shifted && enabled.shift) { shifted = false; paintCase(); }
    }

    ROWS.forEach(function (chars, rowIndex) {
      var row = document.createElement("div");
      row.className = "kb-row";
      if (rowIndex === 3) {
        shiftKey = key('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l8 9h-5v7H9v-7H4z"/></svg>', "key-fn", 1.5);
        shiftKey.setAttribute("aria-label", "Shift");
        press(shiftKey, function () { shifted = !shifted; paintCase(); });
        row.appendChild(shiftKey);
      }
      chars.forEach(function (ch) {
        var k = key(ch, /[0-9]/.test(ch) ? "key-num" : "");
        press(k, function () { typeChar(ch); });
        if (/[a-z]/.test(ch)) letters.push({ el: k, ch: ch });
        row.appendChild(k);
      });
      if (rowIndex === 2) {
        var next = key("Next", "key-fn key-next", 1.7);
        press(next, function () { handlers.onNext(); });
        row.appendChild(next);
      }
      if (rowIndex === 3) {
        var back = key('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11v12H9l-6-6z"/><path d="M12.5 9.5l5 5M17.5 9.5l-5 5"/></svg>', "key-fn", 1.5);
        back.setAttribute("aria-label", "Delete");
        press(back, function () { handlers.onBack(); }, true);
        row.appendChild(back);
      }
      el.appendChild(row);
    });

    var bottom = document.createElement("div");
    bottom.className = "kb-row";
    [["@", 1], [",", 1], [".", 1], ["", 5], ["-", 1], ["'", 1], [".com", 1.7]].forEach(function (spec) {
      var isSpace = spec[0] === "";
      var k = key(isSpace ? "space" : spec[0], isSpace ? "key-space" : "key-sym", spec[1]);
      press(k, function () {
        if (isSpace) handlers.onKey(" ");
        else if (spec[0] === ".com") handlers.onKey(".com");
        else handlers.onKey(spec[0]);
      }, isSpace);
      bottom.appendChild(k);
    });
    el.appendChild(bottom);

    paintCase();

    return {
      /* Capitals start a name, a site and each sentence. Email is lower case. */
      setShift: function (on, allowed) {
        enabled.shift = allowed;
        shifted = allowed && on;
        paintCase();
      }
    };
  }

  window.IrKeyboard = { mount: mount };
})();
