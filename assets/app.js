/* Lightning + grid overlay for every banner (hero and page-head).
   Injected here so all pages share one definition; styling lives in the CSS. */
(function () {
  var svg =
    '<svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMin slice">' +
    '<path class="bolt bolt-1" d="M842 -40 L806 150 L850 160 L792 322 L824 330 L748 512" />' +
    '<path class="bolt bolt-1" d="M824 330 L770 402" />' +
    '<path class="bolt bolt-2" d="M372 -40 L346 128 L382 136 L336 268 L366 276 L316 400" />' +
    '</svg>';
  document.querySelectorAll('.hero, .page-head').forEach(function (banner) {
    if (banner.querySelector('.hero-lightning')) return;
    var wrap = document.createElement('div');
    wrap.className = 'hero-lightning';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML = '<div class="hero-flash"></div>' + svg;
    banner.insertBefore(wrap, banner.firstChild);
  });
})();

/* Nav toggle */
document.addEventListener('click', function (e) {
  var t = e.target.closest('.nav-toggle');
  if (t) {
    document.querySelector('.menu').classList.toggle('open');
    return;
  }
  var rm = e.target.closest('.readmore-btn');
  if (rm) {
    var card = rm.closest('.collapsible');
    var open = card.classList.toggle('open');
    var lbl = rm.querySelector('.rm-label');
    if (lbl) lbl.textContent = open ? 'Read less' : 'Read more';
  }
});

/* Deterministic gradient avatars from initials */
(function () {
  var palettes = [
    ['#1a4d8f', '#2f6fd0'],
    ['#0f766e', '#22b8cf'],
    ['#7c3a00', '#f4a531'],
    ['#3b2f8f', '#6d5fd0'],
    ['#0b1f3a', '#1a4d8f'],
    ['#9a3412', '#f97316'],
    ['#155e75', '#06b6d4'],
    ['#4a1d6e', '#a855f7'],
    ['#134e2f', '#2fb673']
  ];
  function hash(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) >>> 0; }
    return h;
  }
  document.querySelectorAll('.avatar[data-name]').forEach(function (el) {
    var name = el.getAttribute('data-name').trim();
    var parts = name.split(/\s+/);
    var initials = (parts[0][0] || '') + (parts.length > 1 ? parts[parts.length - 1][0] : '');
    el.textContent = initials.toUpperCase();
    var p = palettes[hash(name) % palettes.length];
    el.style.background = 'linear-gradient(135deg,' + p[0] + ',' + p[1] + ')';

    // Render photo when available; fall back to the monogram if it fails to load.
    var src = el.getAttribute('data-img');
    if (src) {
      var img = new Image();
      img.className = 'avatar-photo';
      img.alt = name;
      img.decoding = 'async';
      img.onload = function () { el.classList.add('has-photo'); el.appendChild(img); };
      img.onerror = function () { /* keep monogram */ };
      img.src = src;
    }
  });
})();

/* De-spam email links: the address is split across two data attributes
   so it never appears as plain text (not even once JS runs) in either the
   page source or the rendered page -- only inside the mailto: href, which
   basic scrapers/crawlers generally don't parse. The visible label stays
   the obscured "user 'at' domain" text already in the HTML. */
(function () {
  document.querySelectorAll('[data-email-user]').forEach(function (el) {
    var user = el.getAttribute('data-email-user');
    var domain = el.getAttribute('data-email-domain');
    if (!user || !domain) return;
    el.setAttribute('href', 'mailto:' + user + '@' + domain);
  });
})();

/* Scrolling photo strip: repeat the photo set until it is wider than the
   strip, then append one full copy (hidden from screen readers) so sliding
   the track left by 50% loops seamlessly. Speed scales with the photo count. */
(function () {
  document.querySelectorAll('.photo-marquee').forEach(function (box) {
    var track = box.querySelector('.photo-marquee-track');
    if (!track) return;
    var originals = Array.prototype.slice.call(track.children);
    if (!originals.length) return;
    var itemW = originals[0].getBoundingClientRect().width + 14 || 344;
    var setW = itemW * originals.length, copies = 1;
    while (setW * copies < box.clientWidth) copies++;
    function addCopy() {
      originals.forEach(function (el) {
        var c = el.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        c.alt = '';
        track.appendChild(c);
      });
    }
    for (var k = 1; k < copies * 2; k++) addCopy();
    box.style.setProperty('--marquee-duration', Math.round(setW * copies / 40) + 's');
    box.classList.add('ready');
  });
})();

/* Photo viewer: click any image in a news gallery (or article figure) to see
   it full size. Arrow keys / buttons step through the gallery; Esc or a click
   on the backdrop closes it. */
(function () {
  var sel = '.news-gallery img, .article-figure img, .prose .blocks-gallery-grid img, .photo-marquee img:not([aria-hidden])';
  var imgs = Array.prototype.slice.call(document.querySelectorAll(sel));
  if (!imgs.length) return;
  var box = document.createElement('div');
  box.className = 'lightbox';
  box.innerHTML = '<button class="lb-close" aria-label="Close">×</button>' +
    '<button class="lb-prev" aria-label="Previous photo">‹</button>' +
    '<img alt=""><button class="lb-next" aria-label="Next photo">›</button>';
  document.body.appendChild(box);
  var big = box.querySelector('img'), i = 0;
  function show(n) {
    i = (n + imgs.length) % imgs.length;
    big.src = imgs[i].currentSrc || imgs[i].src;
    big.alt = imgs[i].alt;
    box.classList.add('open');
    box.classList.toggle('single', imgs.length < 2);
  }
  function close() { box.classList.remove('open'); }
  imgs.forEach(function (im, n) {
    im.style.cursor = 'zoom-in';
    im.addEventListener('click', function (e) { e.preventDefault(); show(n); });
  });
  box.addEventListener('click', function (e) {
    if (e.target.closest('.lb-prev')) show(i - 1);
    else if (e.target.closest('.lb-next')) show(i + 1);
    else if (e.target !== big) close();
  });
  document.addEventListener('keydown', function (e) {
    if (!box.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(i - 1);
    if (e.key === 'ArrowRight') show(i + 1);
  });
})();
