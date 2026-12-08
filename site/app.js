(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var COMMON = ['password', 'password1', '12345678', '123456789', 'qwerty123', 'iloveyou', 'admin123', 'welcome1', 'letmein1', 'abc12345'];
  var TYPOS = { 'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gmail.con': 'gmail.com', 'yaho.com': 'yahoo.com', 'yahoo.con': 'yahoo.com', 'hotmial.com': 'hotmail.com', 'outlok.com': 'outlook.com' };
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/;

  function show(input, msgId, text, kind) {
    var m = $(msgId);
    m.textContent = text;
    m.className = 'msg ' + (kind || '');
    input.setAttribute('aria-invalid', kind === 'bad' ? 'true' : 'false');
    input.dataset.ok = kind === 'good' ? 'true' : 'false';
    return kind !== 'bad';
  }

  function vName() {
    var v = $('name').value.trim();
    if (!v) return show($('name'), 'name-msg', 'Enter your full name.', 'bad');
    if (v.length < 2) return show($('name'), 'name-msg', 'Use at least 2 characters.', 'bad');
    if (/[0-9<>]/.test(v)) return show($('name'), 'name-msg', 'Remove numbers and symbols from the name.', 'bad');
    return show($('name'), 'name-msg', 'Looks good.', 'good');
  }

  function vEmail() {
    var v = $('email').value.trim();
    if (!v) return show($('email'), 'email-msg', 'Enter your email address.', 'bad');
    if (v.indexOf('@') < 0) return show($('email'), 'email-msg', 'Add an @ symbol, like name@example.com.', 'bad');
    if (!EMAIL.test(v)) return show($('email'), 'email-msg', 'Use the format name@example.com.', 'bad');
    var d = v.split('@')[1].toLowerCase();
    if (TYPOS[d]) { show($('email'), 'email-msg', 'Did you mean ' + v.split('@')[0] + '@' + TYPOS[d] + '?', 'hint'); return true; }
    return show($('email'), 'email-msg', 'Valid email format.', 'good');
  }

  function vUser() {
    var v = $('username').value;
    if (!v) return show($('username'), 'username-msg', 'Choose a username.', 'bad');
    if (!/^[A-Za-z0-9._]+$/.test(v)) return show($('username'), 'username-msg', 'Use only letters, numbers, dots or underscores.', 'bad');
    if (v.length < 3 || v.length > 20) return show($('username'), 'username-msg', 'Use 3 to 20 characters.', 'bad');
    return show($('username'), 'username-msg', 'Username is available to use.', 'good');
  }

  function checks(v) {
    return {
      len: v.length >= 8, low: /[a-z]/.test(v), up: /[A-Z]/.test(v), num: /[0-9]/.test(v),
      sym: /[^A-Za-z0-9\s]/.test(v), common: v.length > 0 && COMMON.indexOf(v.toLowerCase()) < 0
    };
  }

  function vPass() {
    var v = $('password').value, c = checks(v), n = 0;
    document.querySelectorAll('#rules li').forEach(function (li) {
      var ok = c[li.dataset.rule]; li.classList.toggle('pass', ok); if (ok) n++;
    });
    var b = $('bar');
    b.style.width = (v ? n / 6 * 100 : 0) + '%';
    b.style.background = n < 4 ? 'var(--bad)' : n < 6 ? 'var(--warn)' : 'var(--ok)';
    if (/\s/.test(v)) return show($('password'), 'password-msg', 'Remove the spaces.', 'bad');
    if (!v) return show($('password'), 'password-msg', 'Create a password.', 'bad');
    if (n < 6) return show($('password'), 'password-msg', 'Meet every rule in the list to continue.', 'bad');
    return show($('password'), 'password-msg', 'Strong password.', 'good');
  }

  function vConfirm() {
    var v = $('confirm').value;
    if (!v) return show($('confirm'), 'confirm-msg', 'Type the password again.', 'bad');
    if (v !== $('password').value) return show($('confirm'), 'confirm-msg', 'The passwords do not match.', 'bad');
    return show($('confirm'), 'confirm-msg', 'Passwords match.', 'good');
  }

  var map = { name: vName, email: vEmail, username: vUser, password: vPass, confirm: vConfirm };
  var touched = {};
  Object.keys(map).forEach(function (k) {
    var el = $(k);
    el.addEventListener('blur', function () { touched[k] = true; map[k](); });
    el.addEventListener('input', function () {
      if (k === 'password') { vPass(); if ($('confirm').value) vConfirm(); }
      else if (touched[k]) map[k]();
    });
  });

  $('form').addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = null;
    Object.keys(map).forEach(function (k) { touched[k] = true; if (!map[k]() && !bad) bad = $(k); });
    var r = $('result');
    if (bad) { r.className = 'result bad'; r.textContent = 'Fix the highlighted fields, then check again.'; bad.focus(); }
    else { r.className = 'result good'; r.textContent = 'All fields are valid.'; }
  });

  $('toggle').addEventListener('click', function () {
    var p = $('password'), show = p.type === 'password';
    p.type = show ? 'text' : 'password';
    this.textContent = show ? 'Hide' : 'Show';
    this.setAttribute('aria-pressed', String(show));
  });

  $('theme').addEventListener('click', function () {
    var cur = document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    var next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('fv-theme', next); } catch (e) {}
  });

  var deferred;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; $('install').hidden = false; });
  $('install').addEventListener('click', function () {
    if (!deferred) return; deferred.prompt(); deferred = null; $('install').hidden = true;
  });
  window.addEventListener('appinstalled', function () { $('install').hidden = true; });

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      function ready(w) { $('toast').hidden = false; $('refresh').onclick = function () { w.postMessage('skip'); }; }
      if (reg.waiting && navigator.serviceWorker.controller) ready(reg.waiting);
      reg.addEventListener('updatefound', function () {
        var w = reg.installing;
        w.addEventListener('statechange', function () { if (w.state === 'installed' && navigator.serviceWorker.controller) ready(w); });
      });
    });
    var reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () { if (!reloaded) { reloaded = true; location.reload(); } });
  }
})();
