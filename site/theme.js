(function () {
  try {
    var t = localStorage.getItem('fv-theme');
    if (t) document.documentElement.dataset.theme = t;
  } catch (e) {}
})();
