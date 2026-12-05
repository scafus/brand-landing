/* =========================================================
   CONFIG — ВСЕ ЗАГЛУШКИ В ОДНОМ МЕСТЕ
   Чтобы обновить сайт, правьте значения ниже.
   Пустая строка '' = показывается аккуратная заглушка.
   Полный список того, что нужно от клиента, — в TODO.md
   ========================================================= */
const CONFIG = {
  // Название бренда — подставится во все места с BRAND (шапка, hero, подвал, <title>)
  brand: 'BRAND',

  // Логотип. Пока пусто — показывается текст brand.
  // src      — тёмная версия (для белой шапки), например 'images/logo.svg'
  // srcLight — светлая версия (для шапки поверх фото и тёмного подвала).
  //            Если не задана, тёмный логотип будет автоматически перекрашен в белый.
  logo: { src: '', srcLight: '' },

  prices: {
    dress: 'Цена скоро',      // например '7 900 ₽'
    backpack: 'Цена скоро',   // например '4 500 ₽'
  },

  dress: {
    name: 'Тильда',
    material: 'Состав уточняется',                  // например '100% хлопок, футер 240 г/м²'
    sizes: 'Размерная сетка появится скоро',        // например 'XS–XL (42–50)'
  },

  // Ссылки на соцсети. '#' или '' = ссылка-заглушка (клик ничего не делает)
  social: {
    telegram: '#',
    vk: '#',
    pinterest: '#',
    instagram: '#',
    dzen: '#',
  },

  marketplaces: {
    text: 'Скоро на Ozon и Яндекс Маркете',
  },

  // Контакты в подвале: text — что видно, href — куда ведёт ('tel:+7...', 'mailto:...', 'https://t.me/...')
  contacts: {
    phone:    { text: 'Номер появится скоро', href: '' },
    email:    { text: 'Почта появится скоро', href: '' },
    telegram: { text: 'Ссылка появится скоро', href: '' },
  },

  // Видео трансформации рюкзака. Когда будет — укажите путь, например 'images/video/transform.mp4'
  video: { src: '', poster: '' },

  form: {
    success: 'Спасибо! Мы свяжемся с вами',
  },

  // Ответы FAQ. Пустой ответ = «Ответ появится скоро»
  faqPlaceholder: 'Ответ появится скоро',
  faq: [
    { q: 'Как сушить рюкзак?', a: '' },
    { q: 'Можно ли стирать в машинке?', a: '' },
    { q: 'Подойдёт ли мужчине?', a: 'Да, рюкзак unisex.' },
    { q: 'Какие размеры у платьев?', a: '' },
    { q: 'Как доставка и оплата?', a: '' },
  ],

  // Отзывы. Пустой text = карточка-заглушка
  reviewPlaceholder: 'Здесь появится отзыв покупателя',
  reviews: [
    { text: '', author: '', product: '' },
    { text: '', author: '', product: '' },
    { text: '', author: '', product: '' },
  ],
};

/* ========================================================= */

(function () {
  'use strict';

  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mqLite = window.matchMedia('(max-width: 768px), (hover: none) and (pointer: coarse)');
  const isReduced = () => mqReduced.matches;
  const isLite = () => mqLite.matches;

  const syncModes = () => {
    root.classList.toggle('lite', isLite() && !isReduced());
    root.classList.toggle('reduced', isReduced());
  };
  syncModes();

  const get = (path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), CONFIG);
  const isPlaceholderLink = (v) => !v || v === '#';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- 1. Подстановка значений из CONFIG ---------- */
  function applyConfig() {
    $$('[data-brand]').forEach((el) => { el.textContent = CONFIG.brand; });
    document.title = document.title.replace(/BRAND/g, CONFIG.brand);
    $$('[aria-label*="BRAND"]').forEach((el) => el.setAttribute('aria-label', el.getAttribute('aria-label').replace(/BRAND/g, CONFIG.brand)));

    $$('[data-cfg]').forEach((el) => {
      const v = get(el.dataset.cfg);
      if (typeof v === 'string' && v.trim()) el.textContent = v;
    });

    $$('[data-cfg-href]').forEach((el) => {
      const v = get(el.dataset.cfgHref);
      if (isPlaceholderLink(v)) {
        el.setAttribute('href', '#');
        el.removeAttribute('target');
        el.setAttribute('title', 'Ссылка появится скоро');
        el.addEventListener('click', (e) => e.preventDefault());
      } else {
        el.setAttribute('href', v);
        el.removeAttribute('title');
      }
    });

    // Логотип-картинка
    if (CONFIG.logo && CONFIG.logo.src) {
      $$('[data-logo]').forEach((el) => {
        const dark = `<img class="logo__img logo__img--dark" src="${esc(CONFIG.logo.src)}" alt="${esc(CONFIG.brand)}">`;
        const lightSrc = CONFIG.logo.srcLight || CONFIG.logo.src;
        const light = `<img class="logo__img logo__img--light${CONFIG.logo.srcLight ? '' : ' is-inverted'}" src="${esc(lightSrc)}" alt="" aria-hidden="true">`;
        el.innerHTML = dark + light;
      });
    }

    const year = $('[data-year]');
    if (year) year.textContent = new Date().getFullYear();

    // Видео
    const video = $('[data-video]');
    if (video && CONFIG.video && CONFIG.video.src) {
      video.innerHTML = `<video src="${esc(CONFIG.video.src)}" ${CONFIG.video.poster ? `poster="${esc(CONFIG.video.poster)}"` : ''} controls playsinline preload="metadata"></video>`;
    }

    renderFaq();
    renderReviews();
  }

  function renderFaq() {
    const box = $('[data-faq]');
    if (!box) return;
    box.innerHTML = CONFIG.faq.map((item, i) => {
      const answer = (item.a || '').trim();
      return `
        <div class="acc" data-reveal="fade" style="--d:${(i * 0.06).toFixed(2)}s">
          <h3 style="margin:0">
            <button class="acc__btn" type="button" aria-expanded="false" aria-controls="faq-${i}" id="faq-btn-${i}">
              <span>${esc(item.q)}</span><span class="acc__icon" aria-hidden="true"></span>
            </button>
          </h3>
          <div class="acc__panel" id="faq-${i}" role="region" aria-labelledby="faq-btn-${i}">
            <div class="acc__inner"><p class="${answer ? '' : 'is-soon'}">${esc(answer || CONFIG.faqPlaceholder)}</p></div>
          </div>
        </div>`;
    }).join('');

    $$('.acc', box).forEach((acc) => {
      const btn = $('.acc__btn', acc);
      btn.addEventListener('click', () => {
        const open = !acc.classList.contains('is-open');
        // открыт только один вопрос: остальные плавно закрываются
        $$('.acc.is-open', box).forEach((other) => {
          if (other === acc) return;
          other.classList.toggle('is-open', false);
          $('.acc__btn', other).setAttribute('aria-expanded', 'false');
        });
        acc.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', String(open));
      });
    });
  }

  function renderReviews() {
    const box = $('[data-reviews]');
    if (!box) return;
    box.innerHTML = CONFIG.reviews.map((r, i) => {
      const empty = !(r.text || '').trim();
      const author = (r.author || '').trim() || 'Покупатель';
      return `
        <article class="card review ${empty ? 'review--empty' : ''}" data-reveal="unfold-y" style="--d:${(i * 0.12).toFixed(2)}s">
          <span class="review__quote" aria-hidden="true">“</span>
          <p class="review__text">${esc(empty ? CONFIG.reviewPlaceholder : r.text)}</p>
          <div class="review__author">
            <span class="review__avatar" aria-hidden="true">${esc(author.charAt(0))}</span>
            <div>
              <p class="review__name">${esc(author)}${r.product ? ` · <span style="font-weight:500;color:var(--ink-60)">${esc(r.product)}</span>` : ''}</p>
              <p class="review__stars" aria-hidden="true">★★★★★</p>
            </div>
          </div>
        </article>`;
    }).join('');
  }

  /* ---------- 2. Шапка и мобильное меню ---------- */
  function initHeader() {
    const header = $('.header');
    const burger = $('.burger');
    const nav = $('#nav');
    if (!header) return;

    const onScroll = () => header.classList.toggle('is-solid', window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const setOpen = (open) => {
      header.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
      document.body.style.overflow = open ? 'hidden' : '';
    };
    burger.addEventListener('click', () => setOpen(!header.classList.contains('is-open')));
    $$('a', nav).forEach((a) => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && header.classList.contains('is-open')) { setOpen(false); burger.focus(); }
    });
    window.matchMedia('(min-width: 921px)').addEventListener('change', (e) => { if (e.matches) setOpen(false); });
  }

  /* ---------- 3. Появление блоков («разворачивание ткани») ---------- */
  function initReveal() {
    const items = $$('[data-reveal]');
    const finish = (el) => el.classList.add('is-done');

    const show = (el) => {
      el.classList.add('is-in');
      const type = el.dataset.reveal;
      if (type === 'unfold' || type === 'unfold-y') {
        const delay = parseFloat(getComputedStyle(el).getPropertyValue('--d')) || 0;
        const done = (e) => {
          if (e && e.target !== el) return;
          if (e && e.propertyName !== 'clip-path') return;
          finish(el);
          el.removeEventListener('transitionend', done);
        };
        el.addEventListener('transitionend', done);
        setTimeout(() => finish(el), 1500 + delay * 1000); // страховка
      }
    };

    if (isReduced()) {
      items.forEach((el) => { el.classList.add('is-in', 'is-done'); });
      return;
    }

    // IntersectionObserver не видит элементы, полностью скрытые clip-path,
    // поэтому проверяем положение коробки элемента вручную (дёшево, через rAF).
    let pending = items.slice();
    let ticking = false;
    const check = () => {
      ticking = false;
      const vh = window.innerHeight;
      pending = pending.filter((el) => {
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) return true;
        const visible = r.top < vh + 40; // запускаем чуть раньше появления, чтобы не было пустот; выше экрана — тоже показываем
        if (visible) show(el);
        return !visible;
      });
      if (!pending.length) {
        window.removeEventListener('scroll', request);
        window.removeEventListener('resize', request);
      }
    };
    const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(check); } };
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    request();
  }

  function initHeroLoad() {
    const img = $('.hero img');
    const go = () => requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-loaded')));
    if (!img || img.complete) { go(); return; }
    img.addEventListener('load', go, { once: true });
    img.addEventListener('error', go, { once: true });
    setTimeout(go, 1800);
  }

  /* ---------- 4. Параллакс (только десктоп) ---------- */
  function initParallax() {
    const els = $$('[data-parallax]');
    if (!els.length) return;
    let ticking = false;
    let enabled = false;

    const update = () => {
      ticking = false;
      if (!enabled) return;
      const vh = window.innerHeight;
      els.forEach((el) => {
        const box = el.parentElement.getBoundingClientRect();
        if (box.bottom < -100 || box.top > vh + 100) return;
        const speed = parseFloat(el.dataset.parallax) || 0.1;
        const progress = (box.top + box.height / 2 - vh / 2) / (vh / 2 + box.height / 2); // -1..1
        const y = -progress * speed * box.height * 0.6;
        el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      });
    };
    const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };

    const sync = () => {
      enabled = !isLite() && !isReduced();
      if (!enabled) els.forEach((el) => { el.style.transform = ''; });
      else request();
    };
    sync();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    mqLite.addEventListener('change', sync);
    mqReduced.addEventListener('change', sync);
  }

  /* ---------- 5. Радиогруппы-кружки (общая логика) ---------- */
  function initRadioGroup(group, onChange) {
    const items = $$('[role="radio"]', group);
    const select = (btn, focus) => {
      items.forEach((b) => {
        const on = b === btn;
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on ? 0 : -1;
      });
      if (focus) btn.focus();
      onChange(btn);
    };
    items.forEach((b) => {
      b.tabIndex = b.getAttribute('aria-checked') === 'true' ? 0 : -1;
      b.addEventListener('click', () => select(b));
      b.addEventListener('keydown', (e) => {
        const i = items.indexOf(b);
        let n = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = items[(i + 1) % items.length];
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = items[(i - 1 + items.length) % items.length];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
  }

  /* ---------- 6. Платья «Тильда»: цвет + длина ---------- */
  function initDress() {
    const frame = $('[data-dress-frame]');
    const img = $('[data-dress-img]');
    if (!frame || !img) return;

    const RATIO = 2000 / 1116;
    // Центр модели на групповом фото (доля ширины кадра) для каждого сочетания
    const POS = {
      black:  { maxi: 0.165, midi: 0.875 },
      navy:   { maxi: 0.45,  midi: 0.735 },
      beige:  { maxi: 0.31,  midi: 0.31 },
      orange: { maxi: 0.60,  midi: 0.60 },
    };
    const NAMES = { black: 'Чёрный', navy: 'Тёмно-синий', beige: 'Бежевый', orange: 'Оранжевый' };
    const LENGTHS = { maxi: 'макси', midi: 'миди' };
    const state = { color: 'navy', length: 'maxi' };
    const label = $('[data-dress-label]');
    const colorName = $('[data-dress-color-name]');

    const render = () => {
      const w = frame.clientWidth;
      const h = frame.clientHeight;
      const imgW = h * RATIO;
      const x = POS[state.color][state.length] * imgW;
      const tx = Math.min(0, Math.max(w - imgW, w / 2 - x));
      img.style.transform = `translate3d(${tx.toFixed(1)}px, 0, 0)`;
      label.textContent = `${NAMES[state.color]} · ${LENGTHS[state.length]}`;
      colorName.textContent = NAMES[state.color];
    };

    initRadioGroup($('[data-dress-colors]'), (b) => { state.color = b.dataset.color; render(); });
    initRadioGroup($('[data-dress-lengths]'), (b) => { state.length = b.dataset.length; render(); });

    render();
    if ('ResizeObserver' in window) new ResizeObserver(render).observe(frame);
    else window.addEventListener('resize', render);
  }

  function initBackpackColors() {
    const group = $('[data-bp-colors]');
    const name = $('[data-bp-color-name]');
    if (!group) return;
    initRadioGroup(group, (b) => { name.textContent = b.getAttribute('aria-label'); });
  }

  /* ---------- 7. Рюкзак-трансформер ---------- */
  function initTransformer() {
    const scene = $('[data-tf-scene]');
    if (!scene) return;
    const slides = $$('[data-tf-slide]', scene);
    const tabs = $$('[data-tf-tab]', scene);
    const panels = $$('[data-tf-panel]', scene);
    const num = $('[data-tf-num]', scene);
    const bar = $('[data-tf-progress]', scene);
    const stage = $('.tf-stage', scene);
    const total = slides.length;
    let current = 0;
    let scrollMode = false;
    // Пока страница сама прокручивается к выбранному табу, промежуточные состояния не показываем
    let lockUntil = 0;
    let lockTimer = null;

    const setActive = (i) => {
      if (i === current || i < 0 || i >= total) return;
      slides.forEach((s) => s.classList.remove('was-active'));
      slides[current].classList.remove('is-active');
      slides[current].classList.add('was-active');
      slides[i].classList.add('is-active');
      tabs.forEach((t, k) => {
        t.classList.toggle('is-active', k === i);
        t.setAttribute('aria-selected', String(k === i));
        t.tabIndex = k === i ? 0 : -1;
      });
      panels.forEach((p, k) => p.classList.toggle('is-active', k === i));
      num.textContent = String(i + 1).padStart(2, '0');
      bar.style.transform = `scaleX(${(i + 1) / total})`;
      current = i;
    };

    // Скролл-сцена на десктопе
    const sceneRange = () => {
      const rect = scene.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      return { top, len: scene.offsetHeight - window.innerHeight };
    };
    const onScroll = () => {
      if (!scrollMode) return;
      if (Date.now() < lockUntil) {
        clearTimeout(lockTimer);
        lockTimer = setTimeout(() => { lockUntil = 0; onScroll(); }, 160);
        return;
      }
      const { top, len } = sceneRange();
      const p = Math.min(1, Math.max(0, (window.scrollY - top) / Math.max(1, len)));
      setActive(Math.min(total - 1, Math.floor(p * total * 0.999)));
    };
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; onScroll(); }); }
    }, { passive: true });

    const syncMode = () => {
      scrollMode = !isLite() && !isReduced() && window.innerWidth >= 1024 && window.innerHeight >= 640;
      root.classList.toggle('tf-scroll', scrollMode);
      onScroll();
    };
    syncMode();
    window.addEventListener('resize', syncMode);
    mqLite.addEventListener('change', syncMode);
    mqReduced.addEventListener('change', syncMode);

    const go = (i) => {
      if (scrollMode) {
        const { top, len } = sceneRange();
        lockUntil = Date.now() + 1500;
        window.scrollTo({ top: top + ((i + 0.5) / total) * len, behavior: 'smooth' });
      }
      setActive(i);
    };

    tabs.forEach((t, i) => {
      t.addEventListener('click', () => go(i));
      t.addEventListener('keydown', (e) => {
        let n = null;
        if (e.key === 'ArrowRight') n = (i + 1) % total;
        if (e.key === 'ArrowLeft') n = (i - 1 + total) % total;
        if (n !== null) { e.preventDefault(); go(n); tabs[n].focus(); }
      });
    });

    // Свайп по фото на мобильных
    let sx = 0, sy = 0;
    stage.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    stage.addEventListener('touchend', (e) => {
      if (scrollMode) return;
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        go(dx < 0 ? (current + 1) % total : (current - 1 + total) % total);
      }
    }, { passive: true });
  }

  /* ---------- 8. Галерея образов ---------- */
  function initLooks() {
    const track = $('[data-looks-track]');
    const prev = $('[data-looks-prev]');
    const next = $('[data-looks-next]');
    if (!track) return;
    const step = () => {
      const card = $('.look', track);
      return card ? card.getBoundingClientRect().width + 20 : track.clientWidth * 0.8;
    };
    const behavior = () => (isReduced() ? 'auto' : 'smooth');
    prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: behavior() }));
    next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: behavior() }));
    const sync = () => {
      prev.disabled = track.scrollLeft < 8;
      next.disabled = track.scrollLeft > track.scrollWidth - track.clientWidth - 8;
    };
    track.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    sync();
  }

  /* ---------- 9. Форма заявки (пока без отправки) ---------- */
  function initForm() {
    const form = $('[data-form]');
    if (!form) return;
    const error = $('[data-form-error]', form);
    const success = $('[data-form-success]', form);

    form.addEventListener('input', (e) => {
      const field = e.target.closest('.field');
      if (field) field.classList.remove('is-invalid');
      error.hidden = true;
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      ['name', 'contact'].forEach((n) => {
        const input = form.elements[n];
        const bad = !input.value.trim();
        input.closest('.field').classList.toggle('is-invalid', bad);
        input.setAttribute('aria-invalid', String(bad));
        if (bad && ok) { input.focus(); ok = false; }
      });
      if (!ok) { error.hidden = false; return; }

      // TODO: здесь подключить отправку (Telegram-бот, Formspree и т.п.) — см. TODO.md
      form.reset();
      success.hidden = false;
    });
  }

  /* ---------- Запуск ---------- */
  applyConfig();
  initHeader();
  initHeroLoad();
  initReveal();
  initParallax();
  initDress();
  initBackpackColors();
  initTransformer();
  initLooks();
  initForm();

  mqLite.addEventListener('change', syncModes);
  mqReduced.addEventListener('change', syncModes);
})();
