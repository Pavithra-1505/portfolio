(() => {
  const nav = document.querySelector('.nav');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 30);
  onScroll(); addEventListener('scroll', onScroll, { passive: true });

  // Scroll reveal (staggered via --d)
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .15 });
  document.querySelectorAll('.rv').forEach(el => io.observe(el));

  // Active nav link
  const links = [...document.querySelectorAll('.nav-link')];
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('section[id]').forEach(s => spy.observe(s));

  // Close mobile menu on click
  const menu = document.getElementById('menu');
  links.concat([...document.querySelectorAll('.nav .btn-ink')]).forEach(l => l.addEventListener('click', () => {
    if (menu.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(menu).hide();
  }));

  // Subtle hero parallax
  const ph = document.querySelector('.frame');
  if (ph && !matchMedia('(prefers-reduced-motion: reduce)').matches)
    addEventListener('scroll', () => { ph.style.transform = `translateY(${Math.min(scrollY, 600) * .06}px)`; }, { passive: true });

  // Contact form: no backend, so it opens the visitor's email app
  const cf = document.getElementById('cf');
  if (cf) cf.addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const body = `${f.get('message')}\n\nFrom: ${f.get('name')} (${f.get('email')})`;
    location.href = `mailto:pavithrapalraj15@gmail.com?subject=${encodeURIComponent(f.get('subject'))}&body=${encodeURIComponent(body)}`;
  });

  // Case-study screenshots: hover to scroll the full page, click to open full size
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lb = document.getElementById('lb');
  document.querySelectorAll('.bw').forEach(b => {
    const img = b.querySelector('img'), vp = b.querySelector('.vp');
    const measure = () => {
      const d = Math.max(0, img.getBoundingClientRect().height - vp.clientHeight);
      b.style.setProperty('--shift', `-${d}px`);
      b.style.setProperty('--t', `${Math.min(Math.max(d / 250, 1.5), 9)}s`);
    };
    img.addEventListener('load', measure); addEventListener('resize', measure);
    if (img.complete) measure();
    if (!calm) {
      b.addEventListener('mouseenter', () => { measure(); b.classList.add('go'); });
      b.addEventListener('mouseleave', () => b.classList.remove('go'));
    }
    if (lb) b.addEventListener('click', () => { lb.querySelector('img').src = b.dataset.full; lb.querySelector('.lb-body').scrollTop = 0; lb.showModal(); });
  });
  if (lb) {
    lb.querySelector('.lb-x').addEventListener('click', () => lb.close());
    lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  }

  // View-only document viewer (page images, no download controls)
  const dv = document.getElementById('dv');
  if (dv) {
    const img = dv.querySelector('.dv-wrap img'), wrap = dv.querySelector('.dv-wrap');
    const count = dv.querySelector('.dv-count'), prev = dv.querySelector('.prev'), next = dv.querySelector('.next');
    let slug = '', total = 0, cur = 1;
    const src = n => `images/works/${slug}/${String(n).padStart(2, '0')}.webp`;
    const show = n => {
      cur = Math.min(Math.max(n, 1), total);
      img.src = src(cur); img.alt = `${dv.querySelector('.dv-title').textContent}, page ${cur} of ${total}`;
      count.textContent = `${cur} / ${total}`; prev.disabled = cur === 1; next.disabled = cur === total;
      dv.querySelector('.dv-pg').scrollTop = 0;
      if (cur < total) new Image().src = src(cur + 1);
    };
    img.addEventListener('load', () => wrap.classList.toggle('tall', img.naturalHeight > img.naturalWidth * 1.2));
    document.querySelectorAll('.doc').forEach(d => d.addEventListener('click', () => {
      slug = d.dataset.slug; total = +d.dataset.count;
      dv.querySelector('.dv-title').textContent = d.dataset.title.replace(/&amp;/g, '&');
      show(1); dv.showModal();
    }));
    prev.addEventListener('click', () => show(cur - 1));
    next.addEventListener('click', () => show(cur + 1));
    dv.querySelector('.dv-x').addEventListener('click', () => dv.close());
    dv.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') show(cur + 1);
      if (e.key === 'ArrowLeft') show(cur - 1);
    });
    // Discourage saving: no context menu, no drag, no save/print shortcuts
    document.addEventListener('contextmenu', e => { if (e.target.closest('#dv, .doc')) e.preventDefault(); });
    document.addEventListener('dragstart', e => { if (e.target.closest('#dv, .doc')) e.preventDefault(); });
    addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && ['s', 'p'].includes(e.key.toLowerCase())) e.preventDefault(); });
  }
})();
