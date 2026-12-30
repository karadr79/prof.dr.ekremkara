/* Kart görselleri: büyüt, yakınlaştır, kaydet. Güncel içerikler ve arşivdeki tüm kartlar için. */
(function () {
  (function(){if(document.getElementById('iv-css'))return;var st=document.createElement('style');st.id='iv-css';st.textContent='/* Kart görselleri: büyüt ve kaydet */ .ab img.aimg{cursor:zoom-in;transition:box-shadow .2s} .ab img.aimg:hover{box-shadow:0 8px 28px rgba(30,45,70,.18)} .itools{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 6px} .it-b,.iv-b{display:inline-flex;align-items:center;gap:7px;min-height:40px;padding:0 15px;border:1px solid var(--accent);border-radius:999px;background:var(--card);color:var(--accent);font-family:inherit;font-size:14px;font-weight:600;line-height:1;cursor:pointer;text-decoration:none} .it-b:hover{background:var(--accent);color:var(--on);text-decoration:none} .it-b svg,.iv-b svg,.iv-nav svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none} :is(#guncel,#current) .it-b{color:var(--accent)} html.iv-open{overflow:hidden} .iv{position:fixed;inset:0;z-index:200;display:none;flex-direction:column;background:#0d131c} .iv.on{display:flex} .iv-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 16px;padding:12px clamp(12px,3vw,24px);background:rgba(12,18,28,.75);border-bottom:1px solid rgba(255,255,255,.08)} .iv-cap{margin:0;color:#e6ecf3;font-size:14.5px;line-height:1.4;flex:1 1 280px} .iv-act{display:flex;flex-wrap:wrap;gap:8px} .iv-b{background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.28);color:#fff} .iv-b:hover{background:#fff;color:#1d2733;text-decoration:none} .iv-stage{flex:1;overflow:auto;display:flex;align-items:flex-start;justify-content:center;padding:16px;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y pinch-zoom} .iv-img{display:block;max-width:100%;max-height:calc(100vh - 120px);width:auto;height:auto;margin:auto;border-radius:8px;background:#fff;cursor:zoom-in;box-shadow:0 20px 60px rgba(0,0,0,.5)} .iv.full .iv-img{max-width:none;max-height:none;cursor:zoom-out} .iv-nav{position:absolute;top:50%;width:48px;height:48px;margin-top:-24px;display:grid;place-items:center;border:0;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;cursor:pointer} .iv-nav:hover{background:#fff;color:#1d2733} .iv-p{left:12px}.iv-n{right:12px} .iv-nav[hidden]{display:none} .iv.on .iv-img{animation:ivin .22s ease-out} @keyframes ivin{from{opacity:0;transform:scale(.9)}} @media (prefers-reduced-motion:reduce){.iv.on .iv-img{animation:none}} .iv-hint{position:absolute;left:0;right:0;bottom:10px;margin:0;text-align:center;color:rgba(255,255,255,.55);font-size:13px;pointer-events:none} @media (max-width:640px){.iv-b span{display:none}.iv-b{padding:0 12px}.iv-nav{top:auto;bottom:40px;margin:0}.iv-cap{font-size:13.5px}}  /* Açılan kart satırın tamamını kaplasın, görsel okunur büyüklükte görünsün */ :is(#guncel,#current)>.wrap>ul>li:has(details[open]),:is(#haftalik-hasta,#weekly-patient)>ul>li:has(details[open]){grid-column:1/-1} :is(#guncel,#current) li details[open] .aimg{max-width:min(100%,560px)!important} ';document.head.appendChild(st);})();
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
    box.querySelector('.iv-x').focus({ preventScroll: true });
  }
  function close() {
    box.classList.remove('on');
    document.documentElement.classList.remove('iv-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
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

/* Türkçe heceleme: iki yana yaslı metinde boşluklar açılmasın diye uzun kelimelere yumuşak tire eklenir.
   Türkçe hece kuralı: ünlüden önceki tek ünsüz yeni heceyi başlatır (ka-lem, an-ne, Türk-çe). */
(function () {
  if ((document.documentElement.lang || '').slice(0, 2) !== 'tr') return;
  var V = 'aeıioöuüâîûAEIİOÖUÜÂÎÛ', SHY = '\u00AD';
  function isV(c) { return V.indexOf(c) >= 0; }
  function isL(c) { return /[A-Za-zÇĞİÖŞÜçğıöşüÂÎÛâîû]/.test(c); }
  function heceler(w) {
    if (w.length < 8 || /[A-ZÇĞİÖŞÜ]{2}/.test(w)) return w;
    var out = '', last = 0;
    for (var i = 1; i < w.length - 1; i++) {
      // i: ünsüz, i+1: ünlü, öncesinde en az bir harf → i'den önce böl
      if (!isV(w[i]) && isL(w[i]) && isV(w[i + 1])) {
        if (i - last >= 2 && i >= 3 && w.length - i >= 3) { out += w.slice(last, i) + SHY; last = i; }
      }
    }
    return out + w.slice(last);
  }
  var SEC = '.sec p,.sec dd,.sec li,.sec figcaption span,#guncel p,footer p';
  var NO = '.ncban,.nc-case,.nc-sub,.lab,.kicker,.tagh,.pills,.tags,.chips,.fn,.src,.legend,.jl,.cv .y,.talks .y,.feat-s,.feat-k,.tv-k,.tv-t,.nb-k,.nb-t,.nb-a,.itools,.more,.sel .jr,a.go,.al,.tnav,.sb,code,pre';
  function isle(el) {
    var tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = tw.nextNode())) list.push(n);
    list.forEach(function (t) {
      if (!t.nodeValue || t.nodeValue.length < 8) return;
      var p = t.parentElement; if (p && p.closest(NO)) return;
      if (/https?:|www\.|@/.test(t.nodeValue)) return;
      t.nodeValue = t.nodeValue.replace(/[A-Za-zÇĞİÖŞÜçğıöşüÂÎÛâîû]{8,}/g, heceler);
    });
  }
  function hepsi() { document.querySelectorAll(SEC).forEach(function (el) { if (!el.closest(NO)) isle(el); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hepsi); else hepsi();
})();

/* Ziyaret istatistikleri (GoatCounter herkese açık sayaç) */
(function () {
  var box = document.querySelector('.gc-stats'); if (!box) return;
  var site = box.getAttribute('data-gc-site');
  function gun(d) { var y = d.getFullYear(), m = ('0' + (d.getMonth() + 1)).slice(-2), g = ('0' + d.getDate()).slice(-2); return y + '-' + m + '-' + g; }
  var bugun = new Date(), q = {
    d1: '?start=' + gun(bugun),
    d7: '?start=' + gun(new Date(bugun - 6 * 864e5)),
    d30: '?start=' + gun(new Date(bugun - 29 * 864e5)),
    all: ''
  };
  var tr = (document.documentElement.lang || '').slice(0, 2) === 'tr', ok = false;
  Object.keys(q).forEach(function (k) {
    var el = box.querySelector('[data-gc="' + k + '"]'); if (!el) return;
    fetch(site + '/counter/TOTAL.json' + q[k]).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      var n = parseInt(String(j.count || '0').replace(/[^0-9]/g, ''), 10) || 0;
      el.textContent = n.toLocaleString(tr ? 'tr-TR' : 'en-GB');
      if (!ok) { ok = true; var w = document.querySelector('[data-gc-wait]'); if (w) w.hidden = true; var mo = document.querySelector('[data-gc-more]'); if (mo) mo.hidden = false; }
    }).catch(function () {});
  });
})();
