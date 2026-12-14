/* OhMyOption 官网交互 */

(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 导航滚动态 ---------- */

  var nav = document.getElementById('nav');

  function onScroll() {
    if (!nav) return;
    nav.classList.toggle('is-scrolled', window.scrollY > 8);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 滚动进入 ---------- */

  var revealItems = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    revealItems.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealItems.forEach(function (el) {
      el.classList.add('in');
    });
  }

  /* ---------- Hero 视差 ---------- */

  var heroVisual = document.getElementById('heroVisual');
  var heroDeck = document.getElementById('heroDeck');

  if (heroVisual && heroDeck && !reduceMotion) {
    heroVisual.addEventListener('pointermove', function (event) {
      var rect = heroVisual.getBoundingClientRect();
      var x = (event.clientX - rect.left) / rect.width - 0.5;
      var y = (event.clientY - rect.top) / rect.height - 0.5;
      heroDeck.style.transform =
        'rotateY(' + (x * 8).toFixed(2) + 'deg) rotateX(' + (-y * 6).toFixed(2) + 'deg)';
    });

    heroVisual.addEventListener('pointerleave', function () {
      heroDeck.style.transform = '';
    });
  }

  /* ---------- 功能演示：点击与键盘 ---------- */

  var tabs = Array.prototype.slice.call(document.querySelectorAll('.demo-tab'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('.demo-panel'));
  var demoSection = document.getElementById('demo');

  function activate(tab, animateKey) {
    if (!tab) return;
    var targetId = tab.getAttribute('aria-controls');

    tabs.forEach(function (item) {
      var selected = item === tab;
      item.setAttribute('aria-selected', selected ? 'true' : 'false');
      item.tabIndex = selected ? 0 : -1;
    });

    panels.forEach(function (panel) {
      var active = panel.id === targetId;
      panel.hidden = !active;
      panel.classList.remove('is-enter');
      if (active) {
        // 触发一次重绘，保证动画重放
        void panel.offsetWidth;
        panel.classList.add('is-enter');
      }
    });

    if (animateKey) {
      var keycap = tab.querySelector('.keycap');
      if (keycap) {
        keycap.classList.add('is-pressed');
        window.setTimeout(function () {
          keycap.classList.remove('is-pressed');
        }, 180);
      }
    }
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () {
      activate(tab, true);
    });

    tab.addEventListener('keydown', function (event) {
      var next = null;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
        next = tabs[(index + 1) % tabs.length];
      } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
        next = tabs[(index - 1 + tabs.length) % tabs.length];
      }
      if (!next) return;
      event.preventDefault();
      activate(next, false);
      next.focus();
    });
  });

  var shortcutMap = {
    KeyS: 'tab-shot',
    KeyC: 'tab-clip',
    KeyD: 'tab-todo',
    KeyP: 'tab-phrase',
    KeyN: 'tab-sticker',
    KeyA: 'tab-apps'
  };

  function demoInView() {
    if (!demoSection) return false;
    var rect = demoSection.getBoundingClientRect();
    return rect.bottom > 120 && rect.top < window.innerHeight - 80;
  }

  document.addEventListener('keydown', function (event) {
    if (!event.altKey || event.ctrlKey || event.metaKey) return;
    var tabId = shortcutMap[event.code];
    if (!tabId) return;
    if (!demoInView()) return;
    var tab = document.getElementById(tabId);
    if (!tab) return;
    event.preventDefault();
    activate(tab, true);
  });

  /* ---------- 界面截图灯箱 ---------- */

  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lastFocus = null;

  function openLightbox(figure) {
    var img = figure.querySelector('img');
    if (!img || !lightbox || !lightboxImg) return;
    lastFocus = document.activeElement;
    lightboxImg.src = figure.getAttribute('data-full') || img.currentSrc || img.src;
    lightboxImg.alt = img.alt || '';
    lightbox.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    lightbox.setAttribute('tabindex', '-1');
    lightbox.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  Array.prototype.forEach.call(document.querySelectorAll('.shot'), function (figure) {
    figure.addEventListener('click', function () {
      openLightbox(figure);
    });
    figure.setAttribute('tabindex', '0');
    figure.setAttribute('role', 'button');
    figure.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openLightbox(figure);
      }
    });
  });

  if (lightbox) {
    lightbox.addEventListener('click', closeLightbox);
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeLightbox();
  });
})();

/* ---------- 内测联系弹框 ---------- */

(function () {
  'use strict';

  var dialog = document.getElementById('betaDialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  var openers = document.querySelectorAll('[data-beta-open]');

  function openDialog() {
    dialog.showModal();
    document.body.style.overflow = 'hidden';
  }

  function closeDialog() {
    if (dialog.open) dialog.close();
  }

  Array.prototype.forEach.call(openers, function (el) {
    el.addEventListener('click', function (event) {
      event.preventDefault();
      openDialog();
    });
  });

  dialog.addEventListener('click', function (event) {
    if (event.target === dialog) closeDialog();
  });

  dialog.addEventListener('close', function () {
    document.body.style.overflow = '';
  });

  function fallbackCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (error) {
      ok = false;
    }
    document.body.removeChild(area);
    return ok;
  }

  Array.prototype.forEach.call(dialog.querySelectorAll('[data-copy]'), function (button) {
    var label = button.textContent;
    button.addEventListener('click', function () {
      var text = button.getAttribute('data-copy');
      var done = function () {
        button.textContent = '已复制';
        button.classList.add('is-copied');
        window.setTimeout(function () {
          button.textContent = label;
          button.classList.remove('is-copied');
        }, 1600);
      };

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, function () {
          if (fallbackCopy(text)) done();
        });
      } else if (fallbackCopy(text)) {
        done();
      }
    });
  });
})();
