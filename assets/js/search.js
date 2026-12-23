// بحث محلي في فهرس المجلة
(function () {
  var params = new URLSearchParams(location.search);
  var input = document.getElementById('search-q');
  var box = document.getElementById('search-results');
  var meta = document.getElementById('search-meta');
  function norm(s) {
    return (s || '').toLowerCase().replace(/[ً-ٰٟ]/g, '')
      .replace(/[إأآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  }
  function run(q) {
    q = (q || '').trim();
    if (input) input.value = q;
    if (!q) { box.innerHTML = ''; meta.textContent = 'اكتب كلمة للبحث في مقالات المجلة.'; return; }
    var terms = norm(q).split(/\s+/);
    var hits = (window.SEARCH_INDEX || []).filter(function (a) {
      var hay = norm([a.title, a.subtitle, a.excerpt, a.category, a.author, (a.tags || []).join(' ')].join(' '));
      return terms.every(function (t) { return hay.indexOf(t) !== -1; });
    });
    meta.textContent = hits.length ? ('وجدنا ' + hits.length + ' نتيجة عن «' + q + '»') : ('لا نتائج عن «' + q + '». جرّب كلمة أخرى.');
    box.innerHTML = hits.map(function (a) {
      return '<article class="card"><a class="card-img" href="' + a.url + '"><img src="' + a.image + '" alt="" loading="lazy"></a>'
        + '<div class="card-body"><span class="kicker">' + a.category + '</span>'
        + '<h3><a href="' + a.url + '">' + a.title + '</a></h3><p>' + a.excerpt + '</p>'
        + '<span class="byline">' + a.author + ' · ' + a.date + '</span></div></article>';
    }).join('');
  }
  run(params.get('q') || '');
  var form = document.getElementById('search-form');
  if (form) form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    history.replaceState(null, '', '?q=' + encodeURIComponent(input.value));
    run(input.value);
  });
  if (input) input.addEventListener('input', function () { run(input.value); });
})();
