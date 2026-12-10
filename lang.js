// Languages of the pages someone meets when invited or signing in: the app's own set (circuito-ios Localizable.xcstrings).
// The HTML is written in pt-BR, the source; the page sets window.I18N = { en: {...}, es: {...}, ja: {...}, 'zh-Hans': {...} }
// before loading this script. Elements carry data-i18n="key" (text) or data-i18n-html="key" (our own markup, like
// <strong>), and the <title> its own key, "title". The choice comes from ?lang=, then the one picked in the switch,
// then the browser's languages, and falls back to pt-BR.
// circuitoapp.com keeps its own choice and honors ?lang=, so links there carry the language (none for pt-BR, its default);
// a page that sets those links' href itself does it before loading this script.
(function () {
  var LANGS = [['pt-BR', 'Português'], ['en', 'English'], ['es', 'Español'], ['ja', '日本語'], ['zh-Hans', '简体中文']];
  var KEY = 'circuito.lang', dict = window.I18N || {}, source = {};

  function supported(tag) {
    tag = String(tag || '').toLowerCase();
    if (/^pt\b/.test(tag)) return 'pt-BR';
    if (/^en\b/.test(tag)) return 'en';
    if (/^es\b/.test(tag)) return 'es';
    if (/^ja\b/.test(tag)) return 'ja';
    if (/^zh\b/.test(tag)) return 'zh-Hans';
    return null;
  }
  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function store(lang) { try { localStorage.setItem(KEY, lang); } catch (e) {} }

  function pick() {
    var asked = supported(new URLSearchParams(location.search).get('lang')) || supported(stored());
    if (asked) return asked;
    var prefs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
    for (var i = 0; i < prefs.length; i++) { var l = supported(prefs[i]); if (l) return l; }
    return 'pt-BR';
  }

  // The pt-BR text stays in the HTML; it is read once so the switch can come back to it.
  function each(fn) {
    document.querySelectorAll('[data-i18n]').forEach(function (n) { fn(n, n.getAttribute('data-i18n'), false); });
    document.querySelectorAll('[data-i18n-html]').forEach(function (n) { fn(n, n.getAttribute('data-i18n-html'), true); });
  }
  each(function (n, k, html) { source[k] = html ? n.innerHTML : n.textContent; });
  source.title = document.title;

  function carry(lang) {
    document.querySelectorAll('a[href]').forEach(function (a) {
      var u = new URL(a.href);
      if (u.hostname !== 'circuitoapp.com' || !/^https?:$/.test(u.protocol)) return;
      if (lang === 'pt-BR') u.searchParams.delete('lang'); else u.searchParams.set('lang', lang);
      a.href = u.href;
    });
  }

  var current = 'pt-BR';
  function t(key) { var d = dict[current]; return d && d[key] != null ? d[key] : source[key]; }

  function apply(lang) {
    current = lang;
    document.documentElement.lang = lang;
    each(function (n, k, html) { if (html) n.innerHTML = t(k); else n.textContent = t(k); });
    document.title = t('title');
    carry(lang);
    document.querySelectorAll('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.value === lang)); });
  }

  var nav = document.querySelector('.lang');
  if (nav) LANGS.forEach(function (l) {
    var b = document.createElement('button');
    b.type = 'button'; b.value = l[0]; b.lang = l[0]; b.textContent = l[1];
    b.addEventListener('click', function () { store(l[0]); apply(l[0]); });
    nav.appendChild(b);
  });

  apply(pick());
})();
