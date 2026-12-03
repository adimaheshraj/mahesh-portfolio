/* ===================================================================
   Mahesh Raj Adimulam — Portfolio interactions
   (The Three.js background lives in scene.js)
   =================================================================== */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initMobileMenu();
    initReveal();
    initTyped();
    initCertIssuers();
    initLightbox();
    initScrollEffects();
    initContactForm();
});

/* ---------- Photo viewer (click photo to enlarge) ---------- */
function initLightbox() {
    const box = document.getElementById('lightbox');
    if (!box) return;
    const img = box.querySelector('img');
    const open = (src, alt) => {
        img.src = src; img.alt = alt || '';
        box.hidden = false;
        requestAnimationFrame(() => box.classList.add('open'));
        document.body.style.overflow = 'hidden';
    };
    const close = () => {
        box.classList.remove('open');
        document.body.style.overflow = '';
        setTimeout(() => { box.hidden = true; }, 300);
    };
    document.querySelectorAll('img[data-full]').forEach((el) => {
        el.addEventListener('click', () => open(el.dataset.full, el.alt));
    });
    box.addEventListener('click', (e) => { if (e.target !== img) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !box.hidden) close(); });
}

/* ---------- Navbar ---------- */
function initNavbar() {
    const navbar = document.getElementById('navbar');
    const links = document.querySelectorAll('.nav-links a');
    const sections = [...document.querySelectorAll('header[id], section[id]')];

    const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = entry.target.id === 'achievements' ? 'education' : entry.target.id;
            links.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === '#' + id));
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => io.observe(s));

    const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
}

function initMobileMenu() {
    const btn = document.getElementById('hamburger');
    const menu = document.getElementById('navLinks');
    const close = () => { btn.classList.remove('active'); menu.classList.remove('active'); btn.setAttribute('aria-expanded', 'false'); };
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = !menu.classList.contains('active');
        btn.classList.toggle('active', open);
        menu.classList.toggle('active', open);
        btn.setAttribute('aria-expanded', String(open));
    });
    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', close));
    document.addEventListener('click', (e) => { if (!menu.contains(e.target)) close(); });
}

/* ---------- Reveal on scroll (staggered) ---------- */
function initReveal() {
    // Hero shows immediately; everything else reveals on scroll
    document.querySelectorAll('.hero .reveal').forEach((el) => el.classList.add('in'));
    const items = document.querySelectorAll('.reveal:not(.in)');
    // stagger siblings inside grids
    document.querySelectorAll('.projects-grid, .certifications-grid, .achievements-grid, .education-grid, .skills-bento, .hero-text').forEach((grid) => {
        [...grid.querySelectorAll(':scope > .reveal')].forEach((el, i) => el.style.setProperty('--d', `${Math.min(i % 6, 5) * 0.08}s`));
    });
    const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach((el) => io.observe(el));
}

/* ---------- Typed roles ---------- */
function initTyped() {
    const el = document.getElementById('typed');
    if (!el) return;
    const words = ['Software Developer', 'Project Research Scientist-I', 'Full Stack Engineer', 'Java • Spring Boot', 'React • Python'];
    if (reduceMotion) { el.textContent = words[0]; return; }
    let w = 0, c = 0, deleting = false;
    const step = () => {
        const word = words[w];
        c += deleting ? -1 : 1;
        el.textContent = word.slice(0, c);
        let delay = deleting ? 40 : 85;
        if (!deleting && c === word.length) { deleting = true; delay = 1600; }
        else if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; delay = 350; }
        setTimeout(step, delay);
    };
    setTimeout(step, 900);
}

/* ---------- Split certification issuer into a label ---------- */
function initCertIssuers() {
    document.querySelectorAll('.certification-card h4').forEach((h) => {
        const text = h.textContent;
        const i = text.indexOf(': ');
        if (i < 0) return;
        const issuer = document.createElement('span');
        issuer.className = 'issuer';
        issuer.textContent = text.slice(0, i);
        h.textContent = text.slice(i + 2);
        h.prepend(issuer);
    });
}

/* ---------- Scroll progress, timeline fill, back-to-top ---------- */
function initScrollEffects() {
    const bar = document.getElementById('scrollProgress');
    const fill = document.getElementById('timelineFill');
    const timeline = document.getElementById('timeline');
    const btt = document.getElementById('backToTop');
    const ring = btt.querySelector('circle');
    let ticking = false;

    const update = () => {
        const max = document.documentElement.scrollHeight - innerHeight;
        const p = max > 0 ? scrollY / max : 0;
        bar.style.transform = `scaleX(${p})`;
        ring.style.strokeDashoffset = String(132 * (1 - p));
        btt.classList.toggle('visible', scrollY > 500);
        if (timeline && fill) {
            const r = timeline.getBoundingClientRect();
            const prog = Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height));
            fill.style.height = `${prog * 100}%`;
        }
        ticking = false;
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();

    btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ---------- Contact form (opens mail client) ---------- */
function initContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(form));
        const subject = encodeURIComponent(data.subject || 'Portfolio Contact');
        const body = encodeURIComponent(`Name: ${data.name}\nEmail: ${data.email}\n\nMessage:\n${data.message}`);
        window.location.href = `mailto:adimulammahesh417@gmail.com?subject=${subject}&body=${body}`;
        showNotification('Message ready to send! Your email client will open.');
        form.reset();
    });
}

function showNotification(message) {
    document.querySelector('.notification')?.remove();
    const n = document.createElement('div');
    n.className = 'notification';
    n.innerHTML = '<i class="fas fa-circle-check"></i>';
    n.append(message);
    document.body.appendChild(n);
    setTimeout(() => { n.style.transition = 'opacity .4s'; n.style.opacity = '0'; setTimeout(() => n.remove(), 400); }, 3000);
}
