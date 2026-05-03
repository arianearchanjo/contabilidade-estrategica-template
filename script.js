/**
 * Nome da Empresa — script.js
 * Menu, scroll, animações, validação, parallax
 */

document.addEventListener('DOMContentLoaded', () => {

  /* ── 1. NAVBAR SCROLL EFFECT + ACTIVE LINK ──────────────── */
  const header = document.querySelector('header');
  const navbar = document.getElementById('navbar');

  const updateNavbar = () => {
    header.classList.toggle('scrolled', window.scrollY > 20);

    // Active nav highlight
    const sections = document.querySelectorAll('section[id]');
    const offset = navbar.offsetHeight + 30;
    let current = '';

    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - offset) current = sec.id;
    });

    document.querySelectorAll('.site-nav-link').forEach(link => {
      const href = link.getAttribute('href').replace('#', '');
      link.classList.toggle('active', href === current);
    });
  };

  window.addEventListener('scroll', updateNavbar, { passive: true });
  updateNavbar();

  /* ── 2. SMOOTH SCROLL ───────────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      e.preventDefault();

      const offset = navbar.offsetHeight + 12;
      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY - offset,
        behavior: 'smooth'
      });

      // Close Bootstrap collapse on mobile
      const bsCollapse = document.getElementById('navMenu');
      if (bsCollapse.classList.contains('show')) {
        bootstrap.Collapse.getInstance(bsCollapse)?.hide();
      }
    });
  });

  /* ── 3. HERO REVEAL ANIMATIONS ─────────────────────────── */
  // Trigger on page load (not scroll)
  const heroRevealEls = document.querySelectorAll('.reveal-up, .reveal-right');
  setTimeout(() => {
    heroRevealEls.forEach(el => el.classList.add('animated'));
  }, 120);

  /* ── 4. SCROLL REVEAL (Intersection Observer) ───────────── */
  const srObserver = new IntersectionObserver(
    entries => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // Stagger siblings in same row
          const siblings = entry.target.parentElement?.querySelectorAll('.scroll-reveal') ?? [];
          let delay = 0;
          siblings.forEach((sib, idx) => {
            if (sib === entry.target) delay = idx * 80;
          });

          setTimeout(() => {
            entry.target.classList.add('visible');
          }, delay);

          srObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.scroll-reveal').forEach(el => srObserver.observe(el));

  /* ── 5. HERO PARALLAX (subtle mouse movement) ───────────── */
  const heroSection = document.querySelector('.site-hero');
  if (heroSection) {
    heroSection.addEventListener('mousemove', e => {
      const { clientX, clientY } = e;
      const { innerWidth, innerHeight } = window;
      const xPct = (clientX / innerWidth  - 0.5);
      const yPct = (clientY / innerHeight - 0.5);

      document.querySelectorAll('.geo-block').forEach((el, i) => {
        const f = (i + 1) * 14;
        el.style.transform = `rotate(${i === 0 ? 20 : -15}deg) translate(${xPct * f}px, ${yPct * f}px)`;
      });

      document.querySelectorAll('.geo-ring').forEach((el, i) => {
        const f = (i + 1) * 8;
        el.style.transform = `translate(${-xPct * f}px, ${-yPct * f}px)`;
      });
    });
  }

  /* ── 6. FORM VALIDATION & SUBMISSION ───────────────────── */
  const form       = document.getElementById('contactForm');
  const btnSubmit  = document.getElementById('btnSubmit');
  const successMsg = document.getElementById('successMsg');

  if (!form) return;

  const fNome  = document.getElementById('fNome');
  const fEmail = document.getElementById('fEmail');
  const fMsg   = document.getElementById('fMsg');

  const errNome  = document.getElementById('err-nome');
  const errEmail = document.getElementById('err-email');
  const errMsg   = document.getElementById('err-msg');

  const showErr  = (input, errEl, msg) => { errEl.textContent = msg; input.classList.add('invalid'); };
  const clearErr = (input, errEl)       => { errEl.textContent = '';  input.classList.remove('invalid'); };
  const isEmail  = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  // Inline live validation
  fNome.addEventListener('input',  () => { if (fNome.value.trim().length >= 3)  clearErr(fNome, errNome); });
  fEmail.addEventListener('input', () => { if (isEmail(fEmail.value.trim()))    clearErr(fEmail, errEmail); });
  fMsg?.addEventListener('input',  () => { if (fMsg.value.trim().length >= 10)  clearErr(fMsg, errMsg); });

  form.addEventListener('submit', e => {
    e.preventDefault();

    const nome  = fNome.value.trim();
    const email = fEmail.value.trim();
    const msg   = fMsg?.value.trim() ?? '';

    clearErr(fNome, errNome);
    clearErr(fEmail, errEmail);
    if (fMsg) clearErr(fMsg, errMsg);

    let valid = true;

    if (nome.length < 3) {
      showErr(fNome, errNome, 'Por favor, insira seu nome completo.');
      valid = false;
    }
    if (!isEmail(email)) {
      showErr(fEmail, errEmail, 'Informe um e-mail válido.');
      valid = false;
    }
    if (fMsg && msg.length < 10) {
      showErr(fMsg, errMsg, 'A mensagem deve ter pelo menos 10 caracteres.');
      valid = false;
    }

    if (!valid) return;

    // Simulate async send
    btnSubmit.disabled = true;
    btnSubmit.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status"></span> Enviando…';

    setTimeout(() => {
      form.reset();
      btnSubmit.disabled = false;
      btnSubmit.innerHTML = '<i class="bi bi-send"></i> Enviar mensagem';
      successMsg.classList.add('visible');

      setTimeout(() => successMsg.classList.remove('visible'), 6000);
    }, 1400);
  });

  /* ── 7. PHONE MASK (light) ──────────────────────────────── */
  const fTel = document.getElementById('fTel');
  if (fTel) {
    fTel.addEventListener('input', () => {
      let v = fTel.value.replace(/\D/g, '').slice(0, 11);
      if (v.length > 6) {
        v = `(${v.slice(0,2)}) ${v.slice(2,7)}-${v.slice(7)}`;
      } else if (v.length > 2) {
        v = `(${v.slice(0,2)}) ${v.slice(2)}`;
      }
      fTel.value = v;
    });
  }

});