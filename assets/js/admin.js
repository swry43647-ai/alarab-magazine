// لوحة تحرير مجلة العرب — إدارة محلية في المتصفح (localStorage)
(function () {
  var KEY = 'alarab-cms';
  var data = null;
  function save() { localStorage.setItem(KEY, JSON.stringify(data)); }
  function esc(s) { var d = document.createElement('div'); d.textContent = s || ''; return d.innerHTML; }
  function catName(slug) {
    var c = (data.categories || []).find(function (x) { return x.slug === slug; });
    return c ? c.name : slug;
  }
  function statusLabel(s) {
    return { published: 'منشور', draft: 'مسودة', hidden: 'مخفي', scheduled: 'مجدول' }[s] || s || 'منشور';
  }

  function renderStats() {
    var arts = data.articles || [];
    var comments = JSON.parse(localStorage.getItem('alarab-comments') || '[]');
    var news = JSON.parse(localStorage.getItem('alarab-newsletter') || '[]');
    var stats = [
      ['مقال', arts.length],
      ['منشور', arts.filter(function (a) { return (a.status || 'published') === 'published'; }).length],
      ['مسودة/مخفي', arts.filter(function (a) { return ['draft', 'hidden'].indexOf(a.status) > -1; }).length],
      ['قسم', (data.categories || []).length],
      ['تعليق بانتظار المراجعة', comments.filter(function (c) { return c.status === 'pending'; }).length],
      ['مشترك نشرة محلي', news.length]
    ];
    document.getElementById('stats').innerHTML = stats.map(function (s) {
      return '<div class="stat"><b>' + s[1] + '</b>' + s[0] + '</div>';
    }).join('');
  }

  function renderArticles(filter) {
    var tb = document.getElementById('articles-body');
    tb.innerHTML = '';
    (data.articles || []).forEach(function (a, i) {
      if (filter && a.title.indexOf(filter) === -1) return;
      var tr = document.createElement('tr');
      tr.innerHTML = '<td><strong></strong></td><td>' + esc(catName(a.category)) + '</td><td>' + esc(a.author) + '</td>'
        + '<td><span class="badge ' + esc(a.status || 'published') + '">' + statusLabel(a.status) + '</span></td>'
        + '<td class="actions"><button class="small-btn" data-edit="' + i + '">تحرير</button>'
        + '<button class="small-btn del" data-del="' + i + '">حذف</button></td>';
      tr.querySelector('strong').textContent = a.title;
      tb.appendChild(tr);
    });
    tb.querySelectorAll('[data-edit]').forEach(function (b) {
      b.addEventListener('click', function () { openEditor(+b.getAttribute('data-edit')); });
    });
    tb.querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = +b.getAttribute('data-del');
        if (confirm('حذف مقال «' + data.articles[i].title + '» من نسختك المحلية؟')) {
          data.articles.splice(i, 1); save(); renderAll();
        }
      });
    });
  }

  function openEditor(idx) {
    var form = document.getElementById('editor');
    var card = document.getElementById('editor-card');
    card.hidden = false;
    document.getElementById('editor-title').textContent = idx === -1 ? 'مقال جديد' : 'تحرير مقال';
    form.reset();
    document.getElementById('image-preview').hidden = true;
    form.idx.value = idx;
    if (idx > -1) {
      var a = data.articles[idx];
      form.title.value = a.title || ''; form.subtitle.value = a.subtitle || '';
      form.excerpt.value = a.excerpt || ''; form.category.value = a.category || '';
      form.author.value = a.author || ''; form.status.value = a.status || 'published';
      form.date.value = (a.date || '').replace(' ', 'T');
      form.image.value = a.image || '';
      form.tags.value = (a.tags || []).join('، ');
      form.body.value = (a.body || []).join('\n');
      form.sources.value = (a.sources || []).join('\n');
      form.featured.checked = !!a.featured;
      if (a.image) {
        var img = document.getElementById('image-preview');
        img.src = a.image.indexOf('data:') === 0 || /^https?:/.test(a.image) ? a.image : '../' + a.image;
        img.hidden = false;
      }
    }
    card.scrollIntoView({ behavior: 'smooth' });
  }

  function renderBreaking() {
    var ul = document.getElementById('breaking-list');
    ul.innerHTML = '';
    (data.breaking || []).forEach(function (text, i) {
      var li = document.createElement('li');
      li.innerHTML = '<span style="flex:1"></span><button class="small-btn del">حذف</button>';
      li.querySelector('span').textContent = text;
      li.querySelector('button').addEventListener('click', function () {
        data.breaking.splice(i, 1); save(); renderBreaking();
      });
      ul.appendChild(li);
    });
  }

  function renderComments() {
    var box = document.getElementById('comments-admin');
    var comments = JSON.parse(localStorage.getItem('alarab-comments') || '[]');
    if (!comments.length) { box.innerHTML = '<p class="hint">لا تعليقات محلية بعد. التعليقات التي تُكتب من هذا المتصفح تظهر هنا للمراجعة.</p>'; return; }
    box.innerHTML = '';
    comments.forEach(function (c, i) {
      var div = document.createElement('div');
      div.className = 'comment-admin';
      div.innerHTML = '<strong></strong> <span class="badge">' + (c.status === 'approved' ? 'منشور' : 'بانتظار المراجعة') + '</span>'
        + ' <span class="hint"></span><p></p>'
        + '<button class="small-btn" data-ok>اعتماد ونشر</button> <button class="small-btn del" data-no>حذف</button>';
      div.querySelector('strong').textContent = c.name;
      div.querySelector('.hint').textContent = 'على مقال: ' + c.article + ' — ' + c.date;
      div.querySelector('p').textContent = c.text;
      div.querySelector('[data-ok]').addEventListener('click', function () {
        comments[i].status = 'approved';
        localStorage.setItem('alarab-comments', JSON.stringify(comments));
        renderComments(); renderStats();
      });
      div.querySelector('[data-no]').addEventListener('click', function () {
        comments.splice(i, 1);
        localStorage.setItem('alarab-comments', JSON.stringify(comments));
        renderComments(); renderStats();
      });
      box.appendChild(div);
    });
  }

  function renderNewsletter() {
    var news = JSON.parse(localStorage.getItem('alarab-newsletter') || '[]');
    document.getElementById('newsletter-admin').innerHTML = news.length
      ? '<ul class="admin-list">' + news.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ul>'
      : '<p class="hint">لا مشتركين من هذا المتصفح بعد.</p>';
  }

  function renderAds() {
    var form = document.getElementById('ads-form');
    var ads = data.ads || {};
    form.adsense.value = ads.adsense || ''; form.ad_top.value = ads.top || '';
    form.ad_mid.value = ads.mid || ''; form.ad_article.value = ads.article || '';
    form.ad_side.value = ads.side || '';
  }

  function renderAll() {
    renderStats(); renderArticles(document.getElementById('filter').value.trim());
    renderBreaking(); renderComments(); renderNewsletter(); renderAds();
    var sel = document.getElementById('cat-select');
    sel.innerHTML = (data.categories || []).map(function (c) {
      return '<option value="' + esc(c.slug) + '">' + esc(c.name) + '</option>';
    }).join('');
  }

  function init(d) {
    data = d;
    if (!data.ads) data.ads = {};
    renderAll();
  }

  var saved = localStorage.getItem(KEY);
  if (saved) { try { init(JSON.parse(saved)); } catch (e) { saved = null; } }
  if (!saved) {
    fetch('../assets/data.json').then(function (r) { return r.json(); }).then(function (d) {
      d.articles.forEach(function (a) { if (!a.status) a.status = 'published'; });
      init(d); save();
    }).catch(function () {
      document.getElementById('articles-body').innerHTML = '<tr><td colspan="5">تعذر تحميل بيانات الموقع.</td></tr>';
    });
  }

  document.getElementById('filter').addEventListener('input', function () { renderArticles(this.value.trim()); });
  document.getElementById('new-article').addEventListener('click', function () { openEditor(-1); });
  document.getElementById('cancel-edit').addEventListener('click', function () {
    document.getElementById('editor-card').hidden = true;
  });
  document.getElementById('image-file').addEventListener('change', function () {
    var file = this.files[0]; if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      document.getElementById('editor').image.value = reader.result;
      var img = document.getElementById('image-preview');
      img.src = reader.result; img.hidden = false;
    };
    reader.readAsDataURL(file);
  });
  document.getElementById('editor').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var f = ev.target, idx = +f.idx.value;
    var article = {
      slug: idx > -1 ? data.articles[idx].slug : 'article-' + Date.now(),
      category: f.category.value, title: f.title.value.trim(), subtitle: f.subtitle.value.trim(),
      excerpt: f.excerpt.value.trim(), author: f.author.value.trim(), status: f.status.value,
      date: f.date.value ? f.date.value.replace('T', ' ') : new Date().toISOString().slice(0, 16).replace('T', ' '),
      image: f.image.value.trim() || 'assets/img/hero.svg',
      tags: f.tags.value.split(/[،,]/).map(function (t) { return t.trim(); }).filter(Boolean),
      body: f.body.value.split('\n').map(function (p) { return p.trim(); }).filter(Boolean),
      sources: f.sources.value.split('\n').map(function (p) { return p.trim(); }).filter(Boolean),
      featured: f.featured.checked
    };
    if (idx > -1) data.articles[idx] = article; else data.articles.unshift(article);
    save(); renderAll();
    document.getElementById('editor-msg').hidden = false;
  });
  document.getElementById('breaking-form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    data.breaking = data.breaking || [];
    data.breaking.unshift(ev.target.text.value.trim());
    save(); renderBreaking(); ev.target.reset();
  });
  document.getElementById('ads-form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var f = ev.target;
    data.ads = { adsense: f.adsense.value.trim(), top: f.ad_top.value, mid: f.ad_mid.value,
      article: f.ad_article.value, side: f.ad_side.value };
    save(); alert('حُفظت الإعلانات في متصفحك ودخلت في ملف التصدير.');
  });
  document.getElementById('export').addEventListener('click', function () {
    var blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'alarab-magazine-content.json';
    a.click();
    URL.revokeObjectURL(a.href);
  });
  document.getElementById('import').addEventListener('change', function () {
    var file = this.files[0]; if (!file) return;
    file.text().then(function (text) {
      var d = JSON.parse(text);
      if (!Array.isArray(d.articles)) throw new Error('bad');
      init(d); save(); alert('تم استيراد المحتوى إلى لوحتك المحلية.');
    }).catch(function () { alert('ملف JSON غير صالح.'); });
  });
  document.getElementById('reset').addEventListener('click', function () {
    if (!confirm('استعادة محتوى الموقع الأصلي وحذف تعديلاتك المحلية؟')) return;
    localStorage.removeItem(KEY);
    location.reload();
  });
})();
