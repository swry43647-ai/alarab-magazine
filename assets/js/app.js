// مجلة العرب — تفاعلات خفيفة
(function () {
  var root = document.documentElement;
  try {
    if (localStorage.getItem('alarab-theme') === 'dark') root.setAttribute('data-theme', 'dark');
  } catch (e) {}
  document.querySelectorAll('.theme-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var dark = root.getAttribute('data-theme') === 'dark';
      if (dark) root.removeAttribute('data-theme'); else root.setAttribute('data-theme', 'dark');
      try { localStorage.setItem('alarab-theme', dark ? 'light' : 'dark'); } catch (e) {}
    });
  });
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.sections-nav');
  if (toggle && nav) toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  // شريط العاجل: تناوب هادئ عند تعدد العناوين
  var track = document.querySelector('.breaking-track');
  if (track && track.children.length > 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var items = Array.prototype.slice.call(track.children), i = 0;
    items.forEach(function (el, idx) { el.style.display = idx === 0 ? '' : 'none'; });
    setInterval(function () {
      items[i].style.display = 'none';
      i = (i + 1) % items.length;
      items[i].style.display = '';
    }, 6000);
  }
})();

// النشرة والتعليقات: حفظ محلي في متصفح القارئ (موقع ثابت)
(function () {
  var nl = document.getElementById('nl-form');
  if (nl) nl.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var email = document.getElementById('nl-email').value.trim();
    var list = JSON.parse(localStorage.getItem('alarab-newsletter') || '[]');
    if (list.indexOf(email) === -1) list.push(email);
    localStorage.setItem('alarab-newsletter', JSON.stringify(list));
    var msg = document.getElementById('nl-msg');
    msg.hidden = false;
    msg.textContent = 'تم تسجيل اشتراكك في هذا المتصفح. أهلاً بك في نشرة مجلة العرب.';
    nl.reset();
  });
  document.querySelectorAll('.comments').forEach(function (sec) {
    var slug = sec.getAttribute('data-article');
    var listEl = sec.querySelector('.comment-list');
    function load() {
      var all = JSON.parse(localStorage.getItem('alarab-comments') || '[]');
      return all.filter(function (c) { return c.article === slug && c.status === 'approved'; });
    }
    function render() {
      var items = load();
      listEl.innerHTML = items.length ? items.map(function (c) {
        return '<div class="comment"><strong></strong> <time></time><p></p></div>';
      }).join('') : '<p style="color:var(--muted)">لا تعليقات منشورة بعد. كن أول من يعلّق.</p>';
      Array.prototype.forEach.call(listEl.children, function (el, i) {
        if (!items[i]) return;
        el.querySelector('strong').textContent = items[i].name;
        el.querySelector('time').textContent = items[i].date;
        el.querySelector('p').textContent = items[i].text;
      });
    }
    render();
    var form = sec.querySelector('.comment-form');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var all = JSON.parse(localStorage.getItem('alarab-comments') || '[]');
      all.push({ article: slug, name: form.name.value.trim(), text: form.text.value.trim(),
        date: new Date().toLocaleDateString('ar-EG'), status: 'pending' });
      localStorage.setItem('alarab-comments', JSON.stringify(all));
      form.querySelector('.flash').hidden = false;
      form.reset();
    });
  });
})();
