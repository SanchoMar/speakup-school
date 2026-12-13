(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- Header: scroll state + burger ---------- */
  const header = $('.header'), burger = $('#burger'), menu = $('#menu');
  const onScroll = () => header.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const toggleMenu = (open = !menu.classList.contains('open')) => {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  };
  burger.addEventListener('click', () => toggleMenu());
  menu.addEventListener('click', e => { if (e.target.closest('a, button')) toggleMenu(false); });
  addEventListener('resize', () => innerWidth > 860 && toggleMenu(false));

  $('#year').textContent = new Date().getFullYear();

  /* ---------- Quiz ---------- */
  const questions = [
    { q: 'She ___ to the gym every morning.', o: ['go', 'goes', 'is going', 'going'], a: 1 },
    { q: 'Let’s ___ the plan over before we make a decision.', o: ['think', 'carry', 'bring', 'hold'], a: 0 },
    { q: 'Hardly ___ the office when the phone rang.', o: ['he had left', 'he left', 'had he left', 'did he leave'], a: 2 }
  ];
  const levels = [
    { name: 'Elementary (A1)', text: 'Начнём с фундамента: базовая грамматика, повседневные фразы и первые диалоги. Рекомендуем тариф Pro — индивидуальные уроки помогут быстро выйти на A2.' },
    { name: 'Pre-Intermediate (A2)', text: 'Вы понимаете простые фразы, но пока не хватает уверенности. Подтянем времена и лексику, добавим разговорные клубы — через 3–4 месяца реально выйти на B1.' },
    { name: 'Intermediate (B1)', text: 'Хорошая база. Теперь важно расширять лексику и отрабатывать сложные конструкции. Для цели IELTS 6.5 подойдёт Pro с упором на Speaking и Writing.' },
    { name: 'Upper-Intermediate (B2)', text: 'Отличный уровень! Следующий шаг — шлифовка нюансов и стратегии экзамена. Тариф IELTS Intensive поможет выйти на 7.5+ с пробными тестами.' }
  ];
  let step = 0, score = 0, levelResult = '';
  const el = { body: $('#quizBody'), res: $('#quizResult'), count: $('#qCount'), pct: $('#qPct'), bar: $('#qBar'), text: $('#qText'), opts: $('#qOpts') };

  function renderQuestion() {
    const { q, o } = questions[step];
    el.count.textContent = `Вопрос ${step + 1} из 3`;
    el.pct.textContent = `${Math.round(step / 3 * 100)}%`;
    el.bar.style.width = `${(step + 1) / 3 * 100}%`;
    el.text.textContent = q;
    el.opts.innerHTML = '';
    o.forEach((label, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'opt'; b.textContent = label;
      b.addEventListener('click', () => answer(i));
      el.opts.append(b);
    });
    el.body.classList.remove('fade-in'); void el.body.offsetWidth; el.body.classList.add('fade-in');
  }
  function answer(i) {
    if (i === questions[step].a) score++;
    if (++step < questions.length) return renderQuestion();
    el.pct.textContent = '100%'; el.bar.style.width = '100%';
    const lvl = levels[score];
    levelResult = lvl.name;
    $('#resLevel').textContent = lvl.name;
    $('#resText').textContent = lvl.text;
    el.body.hidden = true; el.res.hidden = false;
    el.res.classList.remove('fade-in'); void el.res.offsetWidth; el.res.classList.add('fade-in');
  }
  function resetQuiz() {
    step = 0; score = 0; levelResult = '';
    el.res.hidden = true; el.body.hidden = false; renderQuestion();
  }
  $('#resRetry').addEventListener('click', resetQuiz);
  $('#resBook').addEventListener('click', () => openModal({ level: levelResult }));
  renderQuestion();

  /* ---------- Pricing toggle ---------- */
  const sw = $('#billSwitch'), lblM = $('#lblM'), lblY = $('#lblY');
  const amounts = $$('.amount'), saves = $$('.save');
  const animate = (node, from, to) => {
    const t0 = performance.now(), d = 450;
    const tick = t => {
      const p = Math.min((t - t0) / d, 1), e = 1 - Math.pow(1 - p, 3);
      node.textContent = '$' + Math.round(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  function setBilling(yearly) {
    sw.setAttribute('aria-checked', yearly);
    lblM.classList.toggle('on', !yearly); lblY.classList.toggle('on', yearly);
    amounts.forEach(n => {
      const base = +n.dataset.price, to = yearly ? Math.round(base * .8) : base;
      animate(n, parseFloat(n.textContent.replace('$', '')), to);
    });
    saves.forEach((s, i) => {
      const base = +amounts[i].dataset.price;
      s.textContent = `Экономия за год: $${Math.round(base * 12 * .2)}`;
      s.hidden = !yearly;
    });
  }
  sw.addEventListener('click', () => setBilling(sw.getAttribute('aria-checked') !== 'true'));
  lblM.addEventListener('click', () => setBilling(false));
  lblY.addEventListener('click', () => setBilling(true));

  /* ---------- Modal ---------- */
  const modal = $('#modal'), modalForm = $('form', modal);
  let lastFocus = null;
  const ctx = { plan: '', level: '' };

  function updateMeta(form) {
    const meta = $('.form-meta', form);
    const parts = [ctx.plan && `Тариф: ${ctx.plan}`, ctx.level && `Уровень: ${ctx.level}`].filter(Boolean);
    meta.textContent = parts.join(' · '); meta.hidden = !parts.length;
  }
  function openModal({ plan = '', level = '' } = {}) {
    ctx.plan = plan || ctx.plan; ctx.level = level || levelResult || ctx.level;
    $$('.lead-form').forEach(updateMeta);
    lastFocus = document.activeElement;
    resetForm(modalForm);
    modal.hidden = false; document.body.classList.add('lock');
    setTimeout(() => $('input', modal).focus(), 50);
  }
  function closeModal() {
    modal.hidden = true; document.body.classList.remove('lock');
    lastFocus && lastFocus.focus();
  }
  $$('[data-open-modal]').forEach(b => b.addEventListener('click', () => openModal()));
  $$('[data-plan]').forEach(b => b.addEventListener('click', () => openModal({ plan: b.dataset.plan })));
  $('#mClose').addEventListener('click', closeModal);
  modal.addEventListener('mousedown', e => { if (e.target === modal) closeModal(); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
    if (e.key === 'Tab' && !modal.hidden) { // simple focus trap
      const f = $$('button, input, select, a[href]', modal).filter(x => !x.disabled && x.offsetParent);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Forms: validation + success ---------- */
  const rules = {
    name: v => v.trim().length >= 2 || 'Введите имя (минимум 2 символа)',
    contact: v => {
      v = v.trim();
      if (/^@[A-Za-z0-9_]{5,32}$/.test(v)) return true;
      if (/^\+?[\d\s()-]{10,18}$/.test(v) && v.replace(/\D/g, '').length >= 10) return true;
      return 'Укажите Telegram (@username) или номер WhatsApp';
    },
    goal: v => !!v || 'Выберите цель обучения'
  };
  function resetForm(form) {
    form.reset();
    $$('.err', form).forEach(e => e.textContent = '');
    $$('.invalid', form).forEach(i => i.classList.remove('invalid'));
    if (form._original) { form.innerHTML = form._original; delete form._original; updateMeta(form); }
  }
  function validate(form) {
    let ok = true;
    Object.entries(rules).forEach(([name, check]) => {
      const field = form.elements[name], res = check(field.value);
      const msg = res === true ? '' : res;
      field.classList.toggle('invalid', !!msg);
      field.parentElement.querySelector('.err').textContent = msg;
      if (msg) ok = false;
    });
    return ok;
  }
  $$('.lead-form').forEach(form => {
    form.addEventListener('input', e => {
      if (e.target.classList.contains('invalid')) {
        e.target.classList.remove('invalid');
        e.target.parentElement.querySelector('.err').textContent = '';
      }
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!validate(form)) { const bad = $('.invalid', form); bad && bad.focus(); return; }
      const name = form.elements.name.value.trim();
      form._original = form.innerHTML;
      form.innerHTML = `<div class="success fade-in">
        <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#D1FAE5"/><path d="M19 33l9 9 17-19" stroke="#059669" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <h3>Заявка отправлена, ${name.replace(/[<>&]/g, '')}!</h3>
        <p>Мы напишем вам в течение часа и согласуем время пробного урока.</p>
        <button type="button" class="btn btn-ghost" data-done style="margin-top:20px">Отлично</button></div>`;
      $('[data-done]', form).addEventListener('click', () => {
        resetForm(form); if (!modal.hidden && form === modalForm) closeModal();
      });
      // TODO: отправьте данные на ваш сервер/CRM: { name, contact, goal, plan: ctx.plan, level: ctx.level }
    });
  });
})();