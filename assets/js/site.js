/* Echocare site script: header height, language menu, contact form. No tracking, no network. */
(() => {
  const doc = document.documentElement;

  /* Header height, so the first screen fills exactly the rest of the window */
  const hdr = document.querySelector('.hdr');
  const setHdr = () => { if (hdr) doc.style.setProperty('--hdr', hdr.offsetHeight + 'px'); };
  setHdr();
  window.addEventListener('resize', setHdr);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setHdr);

  /* Keep the active menu key visible in the sideways row */
  const cur = document.querySelector('.nav [aria-current="page"]');
  const nav = document.querySelector('.nav');
  if (cur && nav && nav.scrollWidth > nav.clientWidth) {
    nav.scrollLeft = cur.offsetLeft - (nav.clientWidth - cur.offsetWidth) / 2;
  }

  /* Language menu */
  const lb = document.querySelector('.lang__btn');
  const lm = document.getElementById('lang-menu');
  if (lb && lm) {
    const items = () => Array.from(lm.querySelectorAll('a'));
    const open = (focusFirst) => {
      lm.hidden = false; lb.setAttribute('aria-expanded', 'true');
      if (focusFirst) items()[0].focus();
    };
    const close = (refocus) => {
      if (lm.hidden) return;
      lm.hidden = true; lb.setAttribute('aria-expanded', 'false');
      if (refocus) lb.focus();
    };
    lb.addEventListener('click', () => (lm.hidden ? open(false) : close(false)));
    lb.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); open(true); }
    });
    lm.addEventListener('keydown', (e) => {
      const list = items(); const i = list.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); list[(i + 1) % list.length].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); list[(i - 1 + list.length) % list.length].focus(); }
      if (e.key === 'Tab') close(false);
    });
    document.addEventListener('click', (e) => { if (!lb.contains(e.target) && !lm.contains(e.target)) close(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(true); });
    window.addEventListener('resize', () => close(false));
    lm.addEventListener('click', (e) => {
      const a = e.target.closest('a[data-lang]');
      if (!a) return;
      try { localStorage.setItem('echocare-lang', a.dataset.lang); } catch (err) { /* storage may be off */ }
      close(false);
    });
  }

  /* Remember the language: on the main home page, send a returning German reader to /de/ */
  try {
    const saved = localStorage.getItem('echocare-lang');
    const here = doc.lang;
    const alt = document.querySelector(`.lang__menu a[data-lang="${saved}"]`);
    if (saved && saved !== here && here === 'en' && document.body.dataset.page === 'home' && alt && !document.referrer.includes(location.host)) {
      location.replace(alt.href);
    }
  } catch (err) { /* storage may be off */ }

  /* Copy helper */
  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); return true; } catch (err) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.className = 'visually-hidden';
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
      ta.remove(); return ok;
    }
  };
  const flash = (el, msg) => { if (!el) return; el.textContent = msg; clearTimeout(el._t); el._t = setTimeout(() => { el.textContent = ''; }, 2600); };

  /* Contact form */
  const form = document.getElementById('cf');
  const dataEl = document.getElementById('cf-data');
  if (!form || !dataEl) {
    return;
  }
  const T = JSON.parse(dataEl.textContent);
  const steps = Array.from(form.querySelectorAll('.stp'));
  const bars = Array.from(form.querySelectorAll('.prog__bar span'));
  const progTxt = form.querySelector('.prog__txt');
  const back = form.querySelector('[data-back]');
  const next = form.querySelector('[data-next]');
  const send = form.querySelector('[data-send]');
  const done = document.getElementById('cf-done');
  let at = 0;

  const f = {
    name: form.elements.name, email: form.elements.email, message: form.elements.message, consent: form.elements.consent,
  };
  const errOf = (el) => document.getElementById(el.getAttribute('aria-describedby').split(' ')[0]);
  const setErr = (el, msg) => { el.setAttribute('aria-invalid', msg ? 'true' : 'false'); errOf(el).textContent = msg || ''; };
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  const check = (i) => {
    if (i === 0) { const ok = f.name.value.trim().length >= 2; setErr(f.name, ok ? '' : T.err.name); return ok ? null : f.name; }
    if (i === 1) { const ok = emailOk(f.email.value.trim()); setErr(f.email, ok ? '' : T.err.email); return ok ? null : f.email; }
    if (i === 2) { const ok = f.message.value.trim().length >= 10; setErr(f.message, ok ? '' : T.err.message); return ok ? null : f.message; }
    if (i === 3) { const ok = f.consent.checked; setErr(f.consent, ok ? '' : T.err.consent); return ok ? null : f.consent; }
    return null;
  };
  [f.name, f.email, f.message].forEach((el) => el.addEventListener('input', () => { if (el.getAttribute('aria-invalid') === 'true') check([f.name, f.email, f.message].indexOf(el)); }));
  f.consent.addEventListener('change', () => { if (f.consent.checked) setErr(f.consent, ''); });

  const sum = form.querySelector('[data-sum]');
  const show = (i, focus) => {
    at = i;
    steps.forEach((s, k) => { s.hidden = k !== i; });
    bars.forEach((b, k) => b.classList.toggle('on', k <= i));
    progTxt.textContent = T.stepOf.replace('{a}', i + 1).replace('{b}', steps.length);
    back.hidden = i === 0;
    next.hidden = i === steps.length - 1;
    send.hidden = i !== steps.length - 1;
    if (i === steps.length - 1) {
      sum.querySelector('[data-v="name"]').textContent = f.name.value.trim();
      sum.querySelector('[data-v="email"]').textContent = f.email.value.trim();
      sum.querySelector('[data-v="message"]').textContent = f.message.value.trim();
    }
    if (focus) { const el = steps[i].querySelector('input, textarea'); if (el) el.focus({ preventScroll: true }); }
  };
  form.classList.add('js');
  show(0, false);

  /* Topic from the link (#partner, #pricing, #investor) */
  const topic = (location.hash || '').slice(1);
  if (T.topics[topic] && !f.message.value) f.message.value = T.topics[topic];

  next.addEventListener('click', () => {
    const bad = check(at);
    if (bad) { bad.focus(); return; }
    show(at + 1, true);
  });
  back.addEventListener('click', () => show(at - 1, true));
  form.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox' && e.target.type !== 'radio' && at < steps.length - 1) {
      e.preventDefault(); next.click();
    }
  });

  let letter = null;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    for (let i = 0; i < steps.length; i += 1) {
      const bad = check(i);
      if (bad) { show(i, false); bad.focus(); return; }
    }
    const name = f.name.value.trim(); const email = f.email.value.trim(); const msg = f.message.value.trim();
    const body = `${T.hello}\n\n${msg}\n\n${T.from}: ${name}\n${email}`;
    const via = form.elements.via.value;
    letter = { subject: T.subject, body, via };
    done.querySelector('[data-l="subject"]').textContent = T.subject;
    done.querySelector('[data-l="body"]').textContent = body;
    const openBtn = done.querySelector('[data-open]');
    const q = (s) => encodeURIComponent(s);
    openBtn.href = via === 'gmail'
      ? `https://mail.google.com/mail/?view=cm&fs=1&to=${q(T.to)}&su=${q(T.subject)}&body=${q(body)}`
      : `mailto:${T.to}?subject=${q(T.subject)}&body=${q(body)}`;
    openBtn.textContent = via === 'gmail' ? T.openGmail : T.openMail;
    if (via === 'gmail') { openBtn.target = '_blank'; openBtn.rel = 'noopener'; } else { openBtn.removeAttribute('target'); openBtn.removeAttribute('rel'); }
    form.hidden = true; done.hidden = false;
    const h = done.querySelector('h2'); h.focus();
  });

  done.querySelector('[data-copy]').addEventListener('click', async () => {
    if (!letter) return;
    const ok = await copy(`${T.subjectLabel}: ${letter.subject}\n\n${letter.body}`);
    flash(done.querySelector('.status'), ok ? T.copied : '');
  });
  done.querySelector('[data-edit]').addEventListener('click', () => {
    done.hidden = true; form.hidden = false; show(2, true);
  });

  const ca = document.querySelector('[data-copy-addr]');
  if (ca) ca.addEventListener('click', async () => {
    const ok = await copy(T.to);
    flash(document.getElementById('addr-status'), ok ? T.copied : '');
  });
})();
