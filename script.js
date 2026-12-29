    /* ===== Loader ===== */
    const textToType = "Daniel.";
    const loaderTextEl = document.getElementById('loaderText');
    let charIndex = 0;
    const typeWriter = setInterval(() => {
      loaderTextEl.textContent += textToType[charIndex++];
      if (charIndex === textToType.length) clearInterval(typeWriter);
    }, 1300 / textToType.length);

    window.addEventListener('load', () => {
      setTimeout(() => document.getElementById('loader').classList.add('done'), 1500);
    });

    /* ===== Year ===== */
    document.getElementById('yr').textContent = new Date().getFullYear();

    /* ===== Nav scroll state ===== */
    const header = document.getElementById('header');
    window.addEventListener('scroll', () => {
      header.classList.toggle('scrolled', window.scrollY > 40);
    });

    /* ===== Mobile menu ===== */
    const burger = document.getElementById('burger');
    const nav = document.getElementById('nav');
    const setMenu = open => {
      document.body.classList.toggle('nav-open', open);
      burger.setAttribute('aria-expanded', open);
    };
    burger.addEventListener('click', () => setMenu(!document.body.classList.contains('nav-open')));
    nav.addEventListener('click', () => setMenu(false));

    /* ===== Active link on scroll ===== */
    const sections = document.querySelectorAll('section[id]');
    const navLinks = nav.querySelectorAll('a');
    const navObserver = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => navObserver.observe(s));

    /* ===== Reveal on scroll ===== */
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealObserver.unobserve(e.target); } });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

    /* ===== Skills marquee: second set of cards for a seamless loop ===== */
    const skillsTrack = document.querySelector('.skills-track');
    [...skillsTrack.children].forEach(card => {
      const copy = card.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      skillsTrack.append(copy);
    });

    /* ===== Coffee counter ===== */
    const coffeeEl = document.getElementById('coffee');
    new IntersectionObserver((entries, obs) => {
      if (!entries.some(e => e.isIntersecting)) return;
      obs.disconnect();
      const t0 = performance.now();
      const step = now => {
        const p = Math.min((now - t0) / 1800, 1);
        coffeeEl.textContent = Math.floor(p * 1000) + (p === 1 ? '+' : '');
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 0.5 }).observe(coffeeEl);

    /* ===== Hero portrait tilt ===== */
    const tiltEl = document.querySelector('[data-tilt]');
    if (tiltEl && window.matchMedia('(pointer:fine)').matches) {
      const wrap = tiltEl.parentElement;
      wrap.addEventListener('mousemove', e => {
        const r = wrap.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        tiltEl.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
      });
      wrap.addEventListener('mouseleave', () => { tiltEl.style.transform = ''; });
    }

    /* ===== Project card spotlight ===== */
    document.querySelectorAll('.proj-card').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });

    /* ===== Contact form (Web3Forms) ===== */
    const form = document.getElementById('contactForm');
    const note = document.getElementById('formNote');
    const submitBtn = document.getElementById('submitBtn');
    const btnText = submitBtn.querySelector('.btn-text');

    const rules = {
      name: { test: v => v.length >= 2, msg: 'At least 2 characters.' },
      email: { test: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), msg: 'Enter a valid email.' },
      subject: { test: v => v.length >= 3, msg: 'At least 3 characters.' },
      message: { test: v => v.length >= 10, msg: 'At least 10 characters.' }
    };
    const fields = Object.keys(rules).map(id => document.getElementById(id));
    const isValid = el => rules[el.id].test(el.value.trim());
    const showError = (el, msg) => {
      document.getElementById(el.id + 'Err').textContent = msg;
      el.style.borderColor = msg ? 'var(--red)' : '';
    };

    fields.forEach(el => el.addEventListener('input', () => { if (isValid(el)) showError(el, ''); }));

    form.addEventListener('submit', async e => {
      e.preventDefault();
      note.textContent = ''; note.className = 'form-note';
      fields.forEach(el => showError(el, isValid(el) ? '' : rules[el.id].msg));
      if (!fields.every(isValid)) return;

      submitBtn.disabled = true;
      btnText.textContent = 'Sending...';

      try {
        const data = new FormData(form);
        data.append('access_key', '06b611bb-139f-4cc6-82a8-95f3985e9c27');
        data.append('from_name', 'Portfolio Contact Form');

        const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: data });
        const json = await res.json();
        if (!json.success) throw new Error(json.message || 'Failed');
        note.textContent = '✓ Message sent — I\'ll get back to you soon.';
        note.className = 'form-note ok';
        form.reset();
      } catch (err) {
        note.textContent = '✕ Something went wrong. Try email instead.';
        note.className = 'form-note bad';
      } finally {
        submitBtn.disabled = false;
        btnText.textContent = 'Send Message';
      }
    });
