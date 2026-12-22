/* Kart görselleri: büyüt, yakınlaştır, kaydet. Güncel içerikler ve arşivdeki tüm kartlar için. */
(function () {
  var EN = document.documentElement.lang === 'en';
  var T = EN
    ? { zoom: 'Enlarge', save: 'Save', open: 'Open in new tab', close: 'Close', fit: 'Fit to screen', full: 'Actual size', prev: 'Previous', next: 'Next', hint: 'Tap the image to zoom' }
    : { zoom: 'Büyüt', save: 'Kaydet', open: 'Yeni sekmede aç', close: 'Kapat', fit: 'Ekrana sığdır', full: 'Gerçek boyut', prev: 'Önceki', next: 'Sonraki', hint: 'Yakınlaştırmak için görsele dokunun' };

  var ICON = {
    zoom: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3M11 8v6M8 11h6"/></svg>',
    save: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    open: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>'
  };

  function src(img) { return img.currentSrc || img.src; }
  function fname(img) {
    var a = img.parentNode.querySelector('a.dl');
    var n = (a && a.getAttribute('data-name')) || src(img).split('/').pop().split('?')[0];
    return decodeURIComponent(n || 'kart.png');
  }
  function title(img) {
    var li = img.closest('li');
    var s = li ? li.querySelector('summary') : null;
    var t = '';
    if (li) {
      var spans = li.querySelectorAll(':scope > span');
      if (spans.length > 1) { var c = spans[1].cloneNode(true); c.querySelectorAll('details').forEach(function (d) { d.remove(); }); t = spans[0].textContent.trim() + ' · ' + c.textContent.trim(); }
      else if (s) t = s.textContent.trim();
    }
    return (t || img.alt || '').replace(/\s+/g, ' ').trim();
  }

  function saveBtn(img, cls) {
    var a = document.createElement('a');
    a.className = cls;
    a.href = src(img);
    a.setAttribute('download', fname(img));
    a.innerHTML = ICON.save + '<span>' + T.save + '</span>';
    return a;
  }

  /* Görüntüleyici */
  var box, vimg, cap, list = [], idx = 0, full = false, lastFocus = null;
  function build() {
    box = document.createElement('div');
    box.className = 'iv';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.innerHTML =
      '<div class="iv-bar">' +
      '<p class="iv-cap"></p>' +
      '<div class="iv-act">' +
      '<button type="button" class="iv-b iv-z">' + ICON.zoom + '<span>' + T.full + '</span></button>' +
      '<a class="iv-b iv-s">' + ICON.save + '<span>' + T.save + '</span></a>' +
      '<a class="iv-b iv-o" target="_blank" rel="noopener">' + ICON.open + '<span>' + T.open + '</span></a>' +
      '<button type="button" class="iv-b iv-x" aria-label="' + T.close + '">' + ICON.close + '<span>' + T.close + '</span></button>' +
      '</div></div>' +
      '<div class="iv-stage"><img class="iv-img" alt=""></div>' +
      '<button type="button" class="iv-nav iv-p" aria-label="' + T.prev + '">' + ICON.prev + '</button>' +
      '<button type="button" class="iv-nav iv-n" aria-label="' + T.next + '">' + ICON.next + '</button>' +
      '<p class="iv-hint">' + T.hint + '</p>';
    document.body.appendChild(box);
    vimg = box.querySelector('.iv-img');
    cap = box.querySelector('.iv-cap');
    box.querySelector('.iv-x').addEventListener('click', close);
    box.querySelector('.iv-z').addEventListener('click', function () { setFull(!full); });
    vimg.addEventListener('click', function (e) { e.stopPropagation(); setFull(!full); });
    box.querySelector('.iv-p').addEventListener('click', function () { go(-1); });
    box.querySelector('.iv-n').addEventListener('click', function () { go(1); });
    box.querySelector('.iv-stage').addEventListener('click', function (e) { if (e.target === this) close(); });
    document.addEventListener('keydown', function (e) {
      if (!box.classList.contains('on')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === '+' || e.key === '=') setFull(true);
      else if (e.key === '-') setFull(false);
    });
  }
  function setFull(v) {
    full = v;
    box.classList.toggle('full', v);
    box.querySelector('.iv-z span').textContent = v ? T.fit : T.full;
    box.querySelector('.iv-stage').scrollTo(0, 0);
  }
  function show(i) {
    idx = (i + list.length) % list.length;
    var img = list[idx];
    vimg.src = src(img);
    vimg.alt = img.alt || '';
    cap.textContent = title(img);
    var s = box.querySelector('.iv-s');
    s.href = src(img);
    s.setAttribute('download', fname(img));
    box.querySelector('.iv-o').href = src(img);
    var many = list.length > 1;
    box.querySelector('.iv-p').hidden = !many;
    box.querySelector('.iv-n').hidden = !many;
    setFull(false);
  }
  function go(d) { if (list.length > 1) show(idx + d); }
  function open(img) {
    if (!box) build();
    lastFocus = document.activeElement;
    var scope = img.closest('ul') || img.closest('.ab') || document;
    list = Array.prototype.slice.call(scope.querySelectorAll('img.aimg'));
    if (list.indexOf(img) < 0) list = [img];
    show(list.indexOf(img));
    box.classList.add('on');
    document.documentElement.classList.add('iv-open');
    box.querySelector('.iv-x').focus();
  }
  function close() {
    box.classList.remove('on');
    document.documentElement.classList.remove('iv-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* Her kartın altına Büyüt ve Kaydet düğmeleri */
  function setup(img) {
    if (img.dataset.iv) return;
    img.dataset.iv = '1';
    img.setAttribute('tabindex', '0');
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', T.zoom + ': ' + (img.alt || ''));
    img.addEventListener('click', function () { open(img); });
    img.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(img); } });
    var bar = document.createElement('div');
    bar.className = 'itools';
    var z = document.createElement('button');
    z.type = 'button';
    z.className = 'it-b';
    z.innerHTML = ICON.zoom + '<span>' + T.zoom + '</span>';
    z.addEventListener('click', function () { open(img); });
    bar.appendChild(z);
    bar.appendChild(saveBtn(img, 'it-b'));
    img.insertAdjacentElement('afterend', bar);
  }
  function all() { document.querySelectorAll('.ab img.aimg').forEach(setup); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all); else all();
})();
