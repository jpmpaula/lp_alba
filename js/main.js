/* Alba Design Arquitetura — interações */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const isDesktop = () => innerWidth > 900;
  const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

  $$('.js-year').forEach(el => (el.textContent = new Date().getFullYear()));

  /* ---------- Lenis + GSAP ---------- */
  let lenis = null;
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothTouch: false });
    if (hasGsap) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  const scrollToHash = (hash) => {
    const el = hash && hash.length > 1 ? $(hash) : null;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: hash === '#inicio' ? 0 : -60, duration: 1.4 });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const h = a.getAttribute('href');
    if (h.length < 2) return;
    e.preventDefault();
    closeMenu();
    scrollToHash(h);
  }));

  /* ---------- nav ---------- */
  const nav = $('[data-nav]');
  let lastY = 0;
  const onScrollNav = (y) => {
    nav.classList.toggle('is-solid', y > 40);
    const goingDown = y > lastY && y > 400;
    if (!menu.classList.contains('is-open')) nav.classList.toggle('is-hidden', goingDown);
    lastY = y;
    wpp.classList.toggle('is-on', y > innerHeight * .8);
  };
  const wpp = $('.wpp');
  const menu = $('#menu');
  const burger = $('.nav__burger');
  function closeMenu() {
    if (!menu.classList.contains('is-open')) return;
    menu.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Abrir menu');
    lenis && lenis.start();
    setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 800);
  }
  burger.addEventListener('click', () => {
    if (menu.classList.contains('is-open')) return closeMenu();
    menu.hidden = false;
    requestAnimationFrame(() => menu.classList.add('is-open'));
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Fechar menu');
    nav.classList.remove('is-hidden');
    lenis && lenis.stop();
  });
  if (lenis) lenis.on('scroll', ({ scroll }) => onScrollNav(scroll));
  else addEventListener('scroll', () => onScrollNav(scrollY), { passive: true });
  onScrollNav(scrollY);

  /* nav: seção ativa */
  if ('IntersectionObserver' in window) {
    const links = $$('.nav__links a');
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      links.forEach(l => l.classList.toggle('is-active', l.getAttribute('href') === '#' + en.target.id));
    }), { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(l => { const s = $(l.getAttribute('href')); s && io.observe(s); });
  }

  /* ---------- cursor ---------- */
  if (finePointer && !reduce) {
    root.classList.add('has-cursor');
    const cur = $('.cursor'), label = $('.cursor__label');
    let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
    addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
    const loop = () => {
      cx += (mx - cx) * .2; cy += (my - cy) * .2;
      cur.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener('pointerover', e => {
      const lab = e.target.closest('[data-cursor]');
      const link = e.target.closest('a, button, summary, input, .cities li, .map__pt');
      cur.classList.toggle('is-label', !!lab);
      label.textContent = lab ? lab.dataset.cursor : '';
      cur.classList.toggle('is-link', !lab && !!link);
    });
    document.addEventListener('pointerleave', () => cur.classList.add('is-hidden'));
    document.addEventListener('pointerenter', () => cur.classList.remove('is-hidden'));
  }

  /* ---------- botões magnéticos ---------- */
  if (finePointer && !reduce) {
    $$('.magnetic').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * .28;
        const y = (e.clientY - r.top - r.height / 2) * .4;
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.transition = 'transform .7s cubic-bezier(.22,1,.36,1), background .5s, color .5s, border-color .5s';
        el.style.transform = '';
        setTimeout(() => (el.style.transition = ''), 700);
      });
    });
  }

  /* ---------- hero: parallax do mouse ---------- */
  const heroImg = $('.hero__img');
  if (finePointer && !reduce && heroImg) {
    const media = $('.hero__media');
    let tx = 0, ty = 0, px = 0, py = 0;
    $('.hero').addEventListener('pointermove', e => {
      tx = (e.clientX / innerWidth - .5) * -18;
      ty = (e.clientY / innerHeight - .5) * -12;
    });
    const hl = () => { px += (tx - px) * .06; py += (ty - py) * .06; media.style.translate = `${px}px ${py}px`; requestAnimationFrame(hl); };
    hl();
  }

  /* ---------- chat de pré-atendimento (nativo; mesmo roteiro e mesmo webhook do Typebot) ---------- */
  const chat = $('#chat-projeto');
  const log = $('.chat__log', chat);
  const form = $('.chat__form', chat);
  const input = $('.chat__input', chat);
  const WEBHOOK = 'https://webhooks.techjg.com.br/webhook/alba-typebot'; // n8n "ALBA - Forms -> Planilha"
  const WHATS = '5531998513617';
  const isPhone = () => matchMedia('(max-width: 600px)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

  // UTMs da visita (guardadas na sessão para não se perderem ao navegar pela página)
  const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
  try {
    const qs = new URLSearchParams(location.search);
    if (UTM_KEYS.some(k => qs.get(k))) sessionStorage.setItem('alba_utm', JSON.stringify(Object.fromEntries(UTM_KEYS.map(k => [k, qs.get(k) || '']))));
  } catch (e) {}
  const utms = () => { try { return JSON.parse(sessionStorage.getItem('alba_utm')) || {}; } catch (e) { return {}; } };

  const scrollEnd = () => { log.scrollTop = log.scrollHeight; };
  const add = (el) => { log.appendChild(el); scrollEnd(); return el; };
  const bubble = (html, cls = 'msg--bot') => { const d = document.createElement('div'); d.className = 'msg ' + cls; d.innerHTML = html; return add(d); };
  const say = async (text, extra = '') => {
    const t = add(Object.assign(document.createElement('div'), { className: 'typing', innerHTML: '<i></i><i></i><i></i>' }));
    t.setAttribute('aria-hidden', 'true');
    await wait(Math.min(320 + text.length * 7, 900));
    t.remove();
    return bubble(fmt(text), 'msg--bot ' + extra);
  };
  const image = (src, alt) => {
    const d = bubble('', 'msg--bot msg--img');
    const img = new Image(); img.alt = alt; img.src = src; img.width = 540; img.height = 720;
    img.addEventListener('load', scrollEnd);
    d.appendChild(img);
  };
  const choose = options => new Promise(resolve => {
    const box = add(Object.assign(document.createElement('div'), { className: 'chat__choices' }));
    options.forEach(o => {
      const b = Object.assign(document.createElement('button'), { type: 'button', className: 'chat__choice', textContent: o });
      b.addEventListener('click', () => { box.remove(); bubble(esc(o), 'msg--me'); resolve(o); });
      box.appendChild(b);
    });
    if (!isPhone()) box.querySelector('button').focus({ preventScroll: true });
  });
  const ask = ({ placeholder, type = 'text', inputmode, autocomplete, validate, mask }) => new Promise(resolve => {
    Object.assign(input, { type, placeholder, value: '' });
    input.setAttribute('inputmode', inputmode || 'text');
    input.setAttribute('autocomplete', autocomplete || 'off');
    input.oninput = mask ? () => { input.value = mask(input.value); } : null;
    form.hidden = false;
    scrollEnd();
    input.focus({ preventScroll: true });
    form.onsubmit = async e => {
      e.preventDefault();
      const v = input.value.trim();
      if (!v) return input.focus();
      const erro = validate ? validate(v) : '';
      bubble(esc(v), 'msg--me');
      input.value = '';
      if (erro) { await say(erro); input.focus(); return; }
      form.hidden = true;
      resolve(v);
    };
  });

  // telefone BR com máscara; aceita +DDI para número de fora
  const maskFone = v => {
    if (v.trim().startsWith('+')) return '+' + v.replace(/[^\d ]/g, '');
    const d = v.replace(/\D/g, '').slice(0, 11);
    if (d.length <= 2) return d.length ? '(' + d : '';
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  };
  const foneE164 = v => {
    const d = v.replace(/\D/g, '');
    if (v.trim().startsWith('+')) return d.length >= 8 ? '+' + d : '';
    return (d.length === 10 || d.length === 11) ? '+55' + d : '';
  };
  const FONE_ERRO = 'Hmm, esse número não parece válido. Pode conferir o DDD e os dígitos?';

  // mesmo evento que o bloco "Envio" do Typebot empurrava para o GTM (Meta)
  const pushLead = (nome, telefone) => {
    if (window.__albaMetaCadastroEnviado) return;
    const n = nome.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z\s]/g, '').replace(/\s+/g, ' ').trim();
    const dados = {};
    const ph = telefone.replace(/\D/g, '');
    if (/^55\d{10,11}$/.test(ph)) dados.ph = ph;
    const partes = n ? n.split(' ') : [];
    if (partes.length) dados.fn = partes[0];
    if (partes.length > 1) dados.ln = partes.slice(1).join(' ');
    const id = 'alba_' + (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + '_' + Math.random().toString(36).slice(2));
    window.__albaMetaCadastroEnviado = true;
    (window.dataLayer = window.dataLayer || []).push({ event: 'typebot_lead', alba_event_id: id, alba_meta: dados });
  };
  // o Typebot carregava o GTM da Alba ao abrir; o chat nativo faz o mesmo
  const loadGTM = () => {
    if (document.querySelector('script[src*="googletagmanager.com/gtm.js?id=GTM-NWXGX2S5"]')) return;
    (window.dataLayer = window.dataLayer || []).push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-NWXGX2S5';
    document.head.appendChild(s);
  };
  const enviar = async corpo => {
    for (let i = 0; i < 2; i++) {
      try {
        const r = await fetch(WEBHOOK, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo), keepalive: true });
        if (r.ok) return true;
      } catch (e) {}
      await wait(800);
    }
    return false;
  };

  let started = false;
  const conversa = async () => {
    image('/img/chat-antes-depois-1.webp', 'Antes e depois de uma obra da Alba: estrutura em construção e a casa pronta');
    await say('👋 Olá! Somos da ALBA Design e Arquitetura.');
    await say('Responda 4 perguntas rápidas e já te mostramos como transformar seu projeto em realidade.');
    await say('Que tipo de projeto você tem em mente?');
    const tipo = await choose(['Casa nova', 'Comercial', 'Interiores', 'Reforma']);
    await say('Boa escolha! 👋 E qual o **tamanho aproximado** do projeto?');
    const area = await choose(['Até 100m²', '100m² a 300m²', '300m² a 500m²', 'Acima de 500m²']);
    await say('Perfeito. E **onde fica o terreno**?');
    const local = await choose(['Belo Horizonte - MG', 'Nova Lima - MG', 'Santa Luzia - MG', 'Outro']);
    await say('Última pergunta de projeto: qual **faixa de investimento** você pretende destinar?');
    const investimento = await choose(['Até R$ 500.000,00', 'De R$ 500 mil a R$ 1 milhão', 'De R$ 1 a 5 milhões', 'Acima de R$ 5 milhões', 'Ainda não defini']);
    await say('Show! Já temos o que precisamos para entender seu projeto. 🙌');
    await say('Como posso te chamar?');
    const nome = await ask({ placeholder: 'Digite seu nome', autocomplete: 'name' });
    const link = document.createElement('link'); link.rel = 'preconnect'; link.href = 'https://webhooks.techjg.com.br'; document.head.appendChild(link);
    await say(`Prazer, ${nome}! 😊`);
    await say('Para qual número nosso time pode enviar a proposta e tirar suas dúvidas?');
    const fone = await ask({ placeholder: 'WhatsApp com DDD', type: 'tel', inputmode: 'tel', autocomplete: 'tel', mask: maskFone, validate: v => foneE164(v) ? '' : FONE_ERRO });
    const telefone = foneE164(fone);
    const t = add(Object.assign(document.createElement('div'), { className: 'typing', innerHTML: '<i></i><i></i><i></i>' }));
    const u = utms();
    // corpo idêntico ao do bloco Webhook do Typebot — o nó "monta linha" lê estas chaves
    const ok = await enviar({
      full_name: nome, phone_number: telefone, email: '', local, area, tipo, quando: '', investimento,
      utm_source: u.utm_source || '', utm_medium: u.utm_medium || '', utm_campaign: u.utm_campaign || '', utm_content: u.utm_content || ''
    });
    t.remove();
    if (ok) {
      pushLead(nome, telefone);
      image('/img/chat-antes-depois-2.webp', 'Antes e depois de outra obra da Alba: fachada em construção e concluída');
      await say(`Pronto, ${nome}! ✅`);
      await say('Nossa equipe vai analisar seu projeto e te chama no WhatsApp em até 24 horas.');
    } else {
      const txt = `Olá! Sou ${nome}. Projeto: ${tipo}, ${area}, ${local}, investimento ${investimento}. Meu WhatsApp: ${fone}`;
      await say('Não consegui enviar por aqui agora. 😕');
      bubble(`Toque para mandar suas respostas direto no <a href="https://wa.me/${WHATS}?text=${encodeURIComponent(txt)}" target="_blank" rel="noopener">WhatsApp da Alba</a>.`);
    }
  };

  const openProjeto = () => {
    closeMenu();
    chat.hidden = false;
    void chat.offsetWidth; // garante a transição de entrada
    chat.classList.add('is-open');
    root.classList.add('chat-open');
    if (isPhone()) lenis && lenis.stop();
    loadGTM();
    ['/img/chat-antes-depois-1.webp', '/img/chat-antes-depois-2.webp'].forEach(src => { new Image().src = src; });
    if (!started) { started = true; conversa(); }
    else if (!form.hidden) input.focus({ preventScroll: true });
    (window.dataLayer = window.dataLayer || []).push({ event: 'abrir_pre_atendimento' });
    if (typeof window.fbq === 'function') window.fbq('track', 'Lead');
  };
  const closeChat = () => {
    chat.classList.remove('is-open');
    root.classList.remove('chat-open');
    lenis && lenis.start();
    setTimeout(() => { if (!chat.classList.contains('is-open')) chat.hidden = true; }, 500);
  };
  $$('.js-projeto').forEach(b => b.addEventListener('click', openProjeto));
  $('.chat__close', chat).addEventListener('click', closeChat);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && chat.classList.contains('is-open')) closeChat(); });

  const lightbox = $('#lightbox');
  [lightbox].forEach(d => {
    $('.modal__close', d).addEventListener('click', () => d.close());
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => lenis && lenis.start());
  });

  /* ---------- lightbox ---------- */
  let downX = 0;
  document.addEventListener('pointerdown', e => (downX = e.clientX));
  $$('[data-full]').forEach(el => el.addEventListener('click', e => {
    if (Math.abs(e.clientX - downX) > 8) return; // foi arraste
    const img = $('img', lightbox);
    img.src = el.dataset.full;
    img.alt = ($('img', el) || {}).alt || '';
    lightbox.showModal();
    lenis && lenis.stop();
  }));

  /* ---------- traço → obra (arraste) ---------- */
  const compare = $('.compare');
  const range = $('.compare__range');
  const setP = v => compare.style.setProperty('--p', v + '%');
  range.addEventListener('input', () => setP(range.value));

  /* ---------- mapa das regiões ---------- */
  buildMap();

  if (!hasGsap || reduce) {
    $$('.js-count').forEach(el => (el.textContent = el.dataset.to));
    return;
  }

  /* ==================== GSAP ==================== */
  root.classList.add('js-motion');

  /* marquee reativo à velocidade da rolagem */
  const track = $('.marquee__track');
  if (track) {
    let x = 0, vel = 0, half = 0;
    const measure = () => (half = track.scrollWidth / 2);
    measure(); addEventListener('resize', measure);
    if (lenis) lenis.on('scroll', e => (vel = e.velocity));
    gsap.ticker.add(() => {
      x -= .55 + Math.min(Math.abs(vel), 40) * .25;
      vel *= .9;
      if (-x >= half) x += half;
      track.style.transform = `translate3d(${x}px,0,0)`;
    });
  }

  /* hero: parallax na saída */
  gsap.to('.hero__media', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__inner', { yPercent: -14, opacity: .15, ease: 'none', scrollTrigger: { trigger: '.hero', start: '40% top', end: 'bottom top', scrub: true } });

  /* manifesto: palavras acendem com a rolagem */
  const mt = $('.js-words');
  if (mt) {
    mt.innerHTML = mt.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
    gsap.to($$('.w', mt), {
      opacity: 1, stagger: .1, ease: 'none',
      scrollTrigger: { trigger: mt, start: 'top 78%', end: 'bottom 45%', scrub: .6 }
    });
  }

  /* contadores */
  $$('.js-count').forEach(el => {
    const to = +el.dataset.to;
    const from = to > 1000 ? to - 18 : 0;
    const o = { v: from };
    el.textContent = from;
    ScrollTrigger.create({
      trigger: el, start: 'top 88%', once: true,
      onEnter: () => gsap.to(o, { v: to, duration: 1.8, ease: 'power3.out', onUpdate: () => (el.textContent = Math.round(o.v)) })
    });
  });

  /* reveals genéricos */
  const revealSel = '.sec-head > *, .traco__text > *, .andre__text > *, .svc__item, .office, .cities li, .faq details, .footer__top > *, .footer__cols > div, .cta__inner > *';
  $$(revealSel).forEach(el => el.classList.add('reveal'));
  ScrollTrigger.batch('.reveal', {
    start: 'top 90%', once: true,
    onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', stagger: .08, overwrite: true })
  });

  const mm = gsap.matchMedia();

  /* traço → obra: rolagem revela a obra */
  mm.add('(min-width: 901px)', () => {
    const st = { p: 100 };
    setP(100); range.value = 100;
    gsap.timeline({
      scrollTrigger: { trigger: '.traco', start: 'top top', end: '+=120%', pin: '.traco__pin', scrub: .8, anticipatePin: 1 }
    })
      .to(st, { p: 0, ease: 'power1.inOut', onUpdate: () => { setP(st.p); range.value = st.p; } });
  });
  mm.add('(max-width: 900px)', () => {
    const st = { p: 100 };
    setP(100);
    gsap.to(st, { p: 50, ease: 'power2.out', onUpdate: () => { setP(st.p); range.value = st.p; },
      scrollTrigger: { trigger: compare, start: 'top 80%', end: 'center 45%', scrub: .6 } });
  });

  /* André: parallax da foto */
  gsap.fromTo('.andre__frame img', { yPercent: -9 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.andre__frame', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.andre__frame', { clipPath: 'inset(18% 12% 18% 12%)', duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.andre__frame', start: 'top 80%', once: true } });

  /* projetos: galeria horizontal fixada */
  mm.add('(min-width: 901px)', () => {
    const tr = $('.projetos__track');
    const dist = () => tr.scrollWidth - innerWidth;
    const tween = gsap.to(tr, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '.projetos', start: 'top top', end: () => '+=' + dist(), pin: '.projetos__pin', scrub: .9, invalidateOnRefresh: true, anticipatePin: 1 }
    });
    $$('.card__img img', tr).forEach(img => {
      gsap.fromTo(img, { xPercent: -6 }, { xPercent: 6, ease: 'none',
        scrollTrigger: { trigger: img.closest('.card'), containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
    });
    $$('.card', tr).forEach(card => {
      gsap.from(card, { y: 60, opacity: 0, duration: 1, ease: 'expo.out',
        scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left 95%', once: true } });
    });
  });

  /* sede: parallax do mosaico */
  mm.add('(min-width: 901px)', () => {
    $$('.m[data-speed]').forEach(m => {
      const s = parseFloat(m.dataset.speed);
      gsap.to(m, { yPercent: s * 100 * -1, ease: 'none', scrollTrigger: { trigger: '.mosaic', start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.from($('img', m), { scale: 1.25, duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: m, start: 'top 85%', once: true } });
    });
  });

  /* processo: linha de progresso */
  const steps = $('.steps');
  const items = $$('li', steps);
  ScrollTrigger.create({
    trigger: steps, start: 'top 75%', end: 'bottom 55%', scrub: true,
    onUpdate: s => {
      steps.style.setProperty('--prog', s.progress.toFixed(3));
      items.forEach((li, i) => li.classList.toggle('is-on', s.progress >= i / items.length));
    }
  });
  gsap.from(items, { opacity: 0, y: 30, stagger: .1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: steps, start: 'top 80%', once: true } });

  /* mapa: entrada */
  const route = $('.map__route');
  if (route && route.getTotalLength) {
    const len = route.getTotalLength();
    gsap.fromTo(route, { strokeDashoffset: len, strokeDasharray: `5 7` }, { strokeDashoffset: 0, duration: 2.2, ease: 'power2.inOut', scrollTrigger: { trigger: '.map', start: 'top 75%', once: true } });
  }
  gsap.from('.map__pt', { opacity: 0, scale: .4, transformOrigin: 'center', stagger: .08, duration: .9, ease: 'back.out(2)', scrollTrigger: { trigger: '.map', start: 'top 75%', once: true } });
  gsap.from('.map__rings circle', { opacity: 0, scale: .6, transformOrigin: 'center', stagger: .15, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.map', start: 'top 75%', once: true } });

  /* CTA: parallax */
  gsap.fromTo('.cta__bg', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'bottom top', scrub: true } });

  addEventListener('load', () => ScrollTrigger.refresh());

  /* ==================== mapa ==================== */
  function buildMap() {
    const svg = $('.map__svg');
    if (!svg) return;
    const NS = 'http://www.w3.org/2000/svg';
    const mk = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent && parent.appendChild(n); return n; };
    // projeção simples (equiretangular corrigida pela latitude ~20°S)
    const LNG0 = -45.05, LAT0 = -19.52, KX = 740.7, KY = 788;
    const P = (lat, lng) => [(lng - LNG0) * KX, (LAT0 - lat) * KY];
    const pts = [
      { id: 'dv', name: 'Divinópolis', sub: 'Sede', lat: -20.139, lng: -44.884, hq: true, side: 'r' },
      { id: 'bh', name: 'Belo Horizonte', sub: 'Sede', lat: -19.917, lng: -43.935, hq: true },
      { id: 'nl', name: 'Nova Lima', lat: -19.986, lng: -43.847 },
      { id: 'li', name: 'Lagoa dos Ingleses', lat: -20.165, lng: -43.955 },
      { id: 'ls', name: 'Lagoa Santa', lat: -19.627, lng: -43.890 },
      { id: 'sl', name: 'Santa Luzia', lat: -19.770, lng: -43.851 },
      { id: 'vp', name: 'Alphaville Vespasiano', lat: -19.692, lng: -43.923 }
    ];
    const grid = $('.map__grid', svg);
    for (let x = 0; x <= 1000; x += 50) mk('line', { x1: x, y1: 0, x2: x, y2: 600 }, grid);
    for (let y = 0; y <= 600; y += 50) mk('line', { x1: 0, y1: y, x2: 1000, y2: y }, grid);
    const [bx, by] = P(pts[1].lat, pts[1].lng);
    const kmPx = KY / 111;
    const rings = $('.map__rings', svg);
    [25, 50].forEach(km => {
      mk('circle', { cx: bx, cy: by, r: km * kmPx }, rings);
      const t = mk('text', { x: bx - km * kmPx * .7071 - 6, y: by + km * kmPx * .7071 + 18, 'text-anchor': 'end', class: 'map__label-km' }, rings);
      t.textContent = km + ' km';
    });
    const [dx, dy] = P(pts[0].lat, pts[0].lng);
    const mx = (dx + bx) / 2, my = Math.min(dy, by) - 140;
    $('.map__route', svg).setAttribute('d', `M${dx} ${dy} Q${mx} ${my} ${bx} ${by}`);
    const apexY = .25 * dy + .5 * my + .25 * by;
    const km = mk('text', { x: mx, y: apexY - 14, 'text-anchor': 'middle', class: 'map__label-km' }, svg); km.textContent = 'Divinópolis ↔ BH · ≈ 120 km';
    const g = $('.map__pts', svg);
    pts.forEach(p => {
      const [x, y] = P(p.lat, p.lng);
      const grp = mk('g', { class: 'map__pt' + (p.hq ? ' is-hq' : ''), 'data-city': p.id, tabindex: 0, role: 'button', 'aria-label': p.name }, g);
      mk('circle', { class: 'halo', cx: x, cy: y, r: 12 }, grp);
      mk('circle', { class: 'core', cx: x, cy: y, r: p.hq ? 7 : 5 }, grp);
      const right = p.side === 'r';
      const t = mk('text', { x: right ? x + 18 : x - 18, y: y + 5, 'text-anchor': right ? 'start' : 'end' }, grp); t.textContent = p.name;
      if (p.sub) { const s = mk('text', { x: right ? x + 18 : x - 18, y: y + 24, 'text-anchor': right ? 'start' : 'end', class: 'sub' }, grp); s.textContent = p.sub; }
    });
    // ligação mapa <-> lista
    const lis = $$('.cities li');
    const setActive = id => {
      lis.forEach(li => li.classList.toggle('is-active', li.dataset.city === id));
      $$('.map__pt', svg).forEach(n => n.classList.toggle('is-active', n.dataset.city === id));
    };
    lis.forEach(li => li.addEventListener('pointerenter', () => setActive(li.dataset.city)));
    $$('.map__pt', svg).forEach(n => {
      n.addEventListener('pointerenter', () => setActive(n.dataset.city));
      n.addEventListener('focus', () => setActive(n.dataset.city));
    });
    $('.cities').addEventListener('pointerleave', () => setActive(null));
  }
})();
