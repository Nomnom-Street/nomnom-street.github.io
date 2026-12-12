/*
 * Nomnom Street site: language choice, text filling and legal page building.
 * All text comes from data-1.js, data-2.js and data-3.js. Nothing is written by hand in the pages except the English fallback.
 */
(function () {
  "use strict";

  // Support address. While it is empty the contact link is hidden.
  var CONTACT_EMAIL = "help.seher.emir@gmail.com";
  var UPDATED = "2026-12-12";
  var STORAGE_KEY = "nomnom_site_lang";

  var UI_KEYS = ["tag", "sub", "soon", "f1t", "f1d", "f2t", "f2d", "f3t", "f3d", "f4t", "f4d", "f5t", "f5d",
    "privacy", "del", "contact", "rights", "updated", "home", "lang"];

  // Game languages plus every language of the sister site, 22 in total. Names are written in their own language.
  var LANGS = [
    { code: "en", label: "English" }, { code: "tr", label: "Türkçe" }, { code: "de", label: "Deutsch" },
    { code: "es", label: "Español" }, { code: "fr", label: "Français" }, { code: "it", label: "Italiano" },
    { code: "nl", label: "Nederlands" }, { code: "pl", label: "Polski" },
    { code: "pt-BR", label: "Português (Brasil)" }, { code: "pt-PT", label: "Português (Portugal)" },
    { code: "ru", label: "Русский" }, { code: "az", label: "Azərbaycan" }, { code: "id", label: "Bahasa Indonesia" },
    { code: "vi", label: "Tiếng Việt" }, { code: "ja", label: "日本語" }, { code: "ko", label: "한국어" },
    { code: "zh-CN", label: "简体中文" }, { code: "zh-TW", label: "繁體中文" }, { code: "hi", label: "हिन्दी" },
    { code: "ar", label: "العربية", rtl: true }, { code: "fa", label: "فارسی", rtl: true }, { code: "my", label: "မြန်မာ" }
  ];

  function langInfo(code) {
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i].code === code) return LANGS[i];
    return LANGS[0];
  }

  function matchLang(tag) {
    var c = String(tag || "").toLowerCase();
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i].code.toLowerCase() === c) return LANGS[i].code;
    if (c.indexOf("pt") === 0) return "pt-BR";
    if (c.indexOf("zh") === 0) return /(tw|hk|mo|hant)/.test(c) ? "zh-TW" : "zh-CN";
    var base = c.slice(0, 2);
    for (var j = 0; j < LANGS.length; j++) if (LANGS[j].code === base) return base;
    return null;
  }

  function currentLang() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved && matchLang(saved)) return matchLang(saved);
    } catch (e) { /* storage may be blocked */ }
    var list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
    for (var i = 0; i < list.length; i++) {
      var m = matchLang(list[i]);
      if (m) return m;
    }
    return "en";
  }

  function pack(lang) {
    return window.NN_DATA[lang] || window.NN_DATA.en;
  }

  function ui(lang, key) {
    var idx = UI_KEYS.indexOf(key);
    var own = pack(lang).ui[idx];
    return own !== undefined ? own : window.NN_DATA.en.ui[idx];
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // Text with a {mail} token becomes text plus a mail link, built from nodes so nothing is parsed as markup.
  function richText(target, text) {
    var parts = text.split("{mail}");
    target.appendChild(document.createTextNode(parts[0]));
    for (var i = 1; i < parts.length; i++) {
      if (CONTACT_EMAIL) {
        var a = el("a", null, CONTACT_EMAIL);
        a.href = "mailto:" + CONTACT_EMAIL;
        target.appendChild(a);
      }
      target.appendChild(document.createTextNode(parts[i]));
    }
  }

  function renderSections(root, sections) {
    sections.forEach(function (s) {
      var box = el("section");
      box.appendChild(el("h2", null, s[0]));
      if (Array.isArray(s[1])) {
        var list = el("ul");
        s[1].forEach(function (item) { var li = el("li"); richText(li, item); list.appendChild(li); });
        box.appendChild(list);
      } else {
        var p = el("p");
        richText(p, s[1]);
        box.appendChild(p);
      }
      root.appendChild(box);
    });
  }

  function renderLegal(lang, kind) {
    var root = document.getElementById("legal");
    if (!root) return;
    var title = ui(lang, kind === "privacy" ? "privacy" : "del");
    var sections = kind === "privacy" ? pack(lang).p : pack(lang).d;
    root.innerHTML = "";
    document.title = title + " | Nomnom Street";
    root.appendChild(el("h1", null, title));
    var meta = el("p", "meta", ui(lang, "updated") + ": ");
    var when = el("bdi", null, UPDATED);
    when.dir = "ltr";
    meta.appendChild(when);
    root.appendChild(meta);
    renderSections(root, sections);
    var back = el("a", "back", ui(lang, "home"));
    back.href = "index.html";
    root.appendChild(back);
  }

  function applyText(lang) {
    var info = langInfo(lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = info.rtl ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach(function (node) {
      node.textContent = ui(lang, node.getAttribute("data-i18n"));
    });
    var contact = document.getElementById("contact-link");
    if (contact) {
      contact.hidden = !CONTACT_EMAIL;
      if (CONTACT_EMAIL) contact.href = "mailto:" + CONTACT_EMAIL;
    }
  }

  // Own dropdown so it matches the theme (a native select opens the system list).
  function buildSelect(lang) {
    var box = document.getElementById("lang-box");
    if (!box) return;
    box.innerHTML = "";
    var button = el("button", "lang-btn");
    button.type = "button";
    button.setAttribute("aria-haspopup", "listbox");
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-label", ui(lang, "lang"));
    button.appendChild(el("span", null, langInfo(lang).label));
    button.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 7.5l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>');
    var list = el("ul", "lang-list");
    list.setAttribute("role", "listbox");
    list.hidden = true;
    LANGS.forEach(function (l) {
      var li = el("li", l.code === lang ? "is-current" : "", l.label);
      li.setAttribute("role", "option");
      li.setAttribute("tabindex", "-1");
      li.setAttribute("aria-selected", l.code === lang ? "true" : "false");
      li.setAttribute("lang", l.code);
      function choose() {
        try { localStorage.setItem(STORAGE_KEY, l.code); } catch (e) { /* ignore */ }
        render(l.code);
      }
      li.addEventListener("click", choose);
      li.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(); }
        else if (e.key === "ArrowDown" && li.nextSibling) { e.preventDefault(); li.nextSibling.focus(); }
        else if (e.key === "ArrowUp" && li.previousSibling) { e.preventDefault(); li.previousSibling.focus(); }
      });
      list.appendChild(li);
    });
    function setOpen(open) {
      list.hidden = !open;
      button.setAttribute("aria-expanded", open ? "true" : "false");
      box.classList.toggle("is-open", open);
      if (open) {
        var cur = list.querySelector(".is-current");
        if (cur) { cur.focus(); cur.scrollIntoView({ block: "center" }); }
      }
    }
    button.addEventListener("click", function (e) { e.stopPropagation(); setOpen(list.hidden); });
    list.addEventListener("click", function (e) { e.stopPropagation(); });
    box.appendChild(button);
    box.appendChild(list);
    if (!document.body.hasAttribute("data-lang-bound")) {
      document.body.setAttribute("data-lang-bound", "1");
      document.addEventListener("click", function () {
        var b = document.getElementById("lang-box");
        if (b) { var l = b.querySelector(".lang-list"); if (l && !l.hidden) { l.hidden = true; b.classList.remove("is-open"); b.querySelector(".lang-btn").setAttribute("aria-expanded", "false"); } }
      });
      document.addEventListener("keydown", function (e) {
        var b = document.getElementById("lang-box");
        if (e.key === "Escape" && b && b.classList.contains("is-open")) {
          b.querySelector(".lang-list").hidden = true; b.classList.remove("is-open"); b.querySelector(".lang-btn").focus();
        }
      });
    }
  }

  function render(lang) {
    applyText(lang);
    var kind = document.body.getAttribute("data-legal");
    if (kind) renderLegal(lang, kind);
    buildSelect(lang);
  }

  document.addEventListener("DOMContentLoaded", function () {
    render(currentLang());
    try {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) e.target.classList.add("is-visible"); });
      }, { threshold: 0.15 });
      document.querySelectorAll(".feature").forEach(function (n) { io.observe(n); });
    } catch (e) {
      document.querySelectorAll(".feature").forEach(function (n) { n.classList.add("is-visible"); });
    }
  });
})();
