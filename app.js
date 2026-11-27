// Main portfolio app: loads data from Firestore (fallback to sample), renders, adds interactivity.
import { fetchCollection, COLLECTIONS } from './firebase-config.js';
import { sampleData } from './sample-data.js';

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Load a collection with sample fallback
async function load(name, fallback) {
  try {
    const data = await fetchCollection(name);
    return data.length ? data : fallback;
  } catch (err) {
    console.warn(`Firestore "${name}" unavailable, using sample data.`, err);
    return fallback;
  }
}

/* -------------------- Renderers -------------------- */

function renderHero(info) {
  $('#heroName').textContent = info.name || 'Your Name';
  $('#heroRole').textContent = info.role || '';
  $('#heroTagline').textContent = info.tagline || '';
  $('#heroBio').textContent = info.bio || '';
  document.querySelector('.badge-inline span:last-child').textContent =
    info.availability || 'Available for work';

  const stats = info.stats || {};
  $('#statProjects').textContent = stats.projects || '0';
  $('#statYears').textContent = stats.years || '0';
  $('#statClients').textContent = stats.clients || '0';
  $('#statSatisfaction').textContent = stats.satisfaction || '0%';

  const avatar = $('#heroAvatar');
  const placeholder = $('#avatarPlaceholder');
  if (info.avatar) {
    avatar.src = info.avatar;
    avatar.alt = info.name || 'Avatar';
    avatar.style.display = 'block';
    placeholder.style.display = 'none';
  } else {
    avatar.style.display = 'none';
    placeholder.style.display = 'block';
  }

  const social = $('#heroSocial');
  social.innerHTML = (info.social || [])
    .map(
      (s) =>
        `<a class="social-link" href="${escapeHtml(s.url)}" target="_blank" rel="noopener" aria-label="${escapeHtml(
          s.name
        )}">${escapeHtml(s.icon || '🔗')}</a>`
    )
    .join('');
}

function renderAbout(info) {
  $('#bioText').innerHTML = `<p>${escapeHtml(info.bio || '')}</p>`;

  $('#highlights').innerHTML = (info.highlights || [])
    .map(
      (h) => `
      <div class="highlight-item">
        <span class="highlight-icon">${escapeHtml(h.icon || '✨')}</span>
        <div class="highlight-text">
          <strong>${escapeHtml(h.title || '')}</strong>
          <span>${escapeHtml(h.text || '')}</span>
        </div>
      </div>`
    )
    .join('');

  $('#valuesList').innerHTML = (info.values || [])
    .map((v) => `<li>${escapeHtml(v)}</li>`)
    .join('');

  $('#stackTags').innerHTML = (info.stack || [])
    .map((t) => `<span class="stack-tag">${escapeHtml(t)}</span>`)
    .join('');
}

function renderSkills(skills) {
  $('#skillsContainer').innerHTML = skills
    .map(
      (cat) => `
    <div class="skill-category">
      <div class="skill-category-header">
        <span class="skill-category-icon">${
          cat.iconImage
            ? `<img src="${escapeHtml(cat.iconImage)}" alt="${escapeHtml(cat.category || '')}" class="skill-icon-img">`
            : escapeHtml(cat.icon || '💡')
        }</span>
        <h3>${escapeHtml(cat.category || '')}</h3>
      </div>
      <div class="skill-items">
        ${(cat.items || [])
          .map(
            (it) => `
          <div class="skill-item">
            <div class="skill-item-header">
              <span class="skill-name">${escapeHtml(it.name || '')}</span>
              <span class="skill-level">${Number(it.level) || 0}%</span>
            </div>
            <div class="progress-bar">
              <div class="progress-fill" style="--progress-width:${Number(it.level) || 0}%"></div>
            </div>
          </div>`
          )
          .join('')}
      </div>
    </div>`
    )
    .join('');
}

function renderProjects(projects) {
  $('#projectsGrid').innerHTML = projects
    .map(
      (p, i) => `
    <a class="project-card" href="project.html?id=${encodeURIComponent(p.id || 'sample-' + i)}" aria-label="View ${escapeHtml(
        p.title || 'project'
      )} details">
      ${
        p.image
          ? `<img class="project-image" src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)}">`
          : `<div class="project-image-placeholder">🚀</div>`
      }
      <div class="project-body">
        <h3 class="project-title">${escapeHtml(p.title || '')}</h3>
        <p class="project-description">${escapeHtml(p.description || '')}</p>
        <div class="project-tags">
          ${(p.tags || []).map((t) => `<span class="project-tag">${escapeHtml(t)}</span>`).join('')}
        </div>
        <div class="project-links">
          <span class="project-link primary">View Details →</span>
          ${
            p.repoUrl
              ? `<span class="project-link secondary">Source</span>`
              : ''
          }
        </div>
      </div>
    </a>`
    )
    .join('');
}

function renderTimeline(items) {
  $('#timeline').innerHTML = items
    .map(
      (e) => `
    <div class="timeline-item">
      <div class="timeline-card">
        <div class="timeline-date">
          ${escapeHtml(e.period || '')}
          <span class="timeline-type ${e.type === 'education' ? 'education' : 'experience'}">${
        e.type === 'education' ? 'Education' : 'Experience'
      }</span>
        </div>
        <div class="timeline-title">${escapeHtml(e.title || '')}</div>
        <div class="timeline-company">${escapeHtml(e.company || '')}</div>
        <p class="timeline-description">${escapeHtml(e.description || '')}</p>
        ${
          (e.tech || []).length
            ? `<div class="timeline-tech">${e.tech
                .map((t) => `<span>${escapeHtml(t)}</span>`)
                .join('')}</div>`
            : ''
        }
      </div>
    </div>`
    )
    .join('');
}

function renderTestimonials(items) {
  $('#testimonialsCarousel').innerHTML = items
    .map(
      (t) => `
    <article class="testimonial-card">
      <div class="testimonial-quote">"</div>
      <div class="testimonial-stars">${'★'.repeat(Number(t.rating) || 5)}</div>
      <p class="testimonial-text">${escapeHtml(t.text || '')}</p>
      <div class="testimonial-author">
        ${
          t.avatar
            ? `<img class="testimonial-avatar" src="${escapeHtml(t.avatar)}" alt="${escapeHtml(t.name)}">`
            : `<div class="testimonial-avatar-placeholder">${escapeHtml(
                (t.name || '?').charAt(0)
              )}</div>`
        }
        <div>
          <div class="testimonial-name">${escapeHtml(t.name || '')}</div>
          <div class="testimonial-role">${escapeHtml(t.role || '')}${
        t.company ? ' · ' + escapeHtml(t.company) : ''
      }</div>
        </div>
      </div>
    </article>`
    )
    .join('');
}

function renderContact(info) {
  const methods = [];
  if (info.email)
    methods.push({ icon: '✉️', text: info.email, href: `mailto:${info.email}` });
  if (info.phone)
    methods.push({ icon: '📞', text: info.phone, href: `tel:${info.phone}` });
  if (info.location) methods.push({ icon: '📍', text: info.location });

  $('#contactMethods').innerHTML = methods
    .map(
      (m) => `
    <a class="contact-method" ${m.href ? `href="${escapeHtml(m.href)}"` : ''}>
      <span class="contact-method-icon">${m.icon}</span>
      <span>${escapeHtml(m.text)}</span>
    </a>`
    )
    .join('');

  $('#contactSocial').innerHTML = (info.social || [])
    .map(
      (s) =>
        `<a class="social-link" href="${escapeHtml(s.url)}" target="_blank" rel="noopener" aria-label="${escapeHtml(
          s.name
        )}">${escapeHtml(s.icon || '🔗')}</a>`
    )
    .join('');
}

/* -------------------- Interactivity -------------------- */

const THEMES = [
  { id: 'light', icon: '🌙', label: 'Light' },
  { id: 'dark', icon: '☀️', label: 'Dark' },
  { id: 'neon', icon: '🌈', label: 'Neon' },
  { id: 'sunset', icon: '🌅', label: 'Sunset' },
  { id: 'ocean', icon: '🌊', label: 'Ocean' },
];

function initTheme() {
  const saved = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved || (prefersDark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);
  updateThemeIcon(theme);

  $('#themeToggle').addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const idx = THEMES.findIndex((t) => t.id === current);
    const next = THEMES[(idx + 1) % THEMES.length];
    document.documentElement.setAttribute('data-theme', next.id);
    localStorage.setItem('theme', next.id);
    updateThemeIcon(next.id);
    pulseCursor();
  });
}

function updateThemeIcon(theme) {
  const icon = $('#themeIcon');
  const meta = THEMES.find((t) => t.id === theme);
  if (icon && meta) icon.textContent = meta.icon;
}

/* -------------------- Custom animated cursor -------------------- */
function initCursor() {
  const dot = $('#cursorDot');
  const ring = $('#cursorRing');
  const glow = $('#cursorGlow');
  if (!dot || !ring || !glow) return;
  if (window.matchMedia('(pointer: coarse)').matches) return;

  document.body.classList.add('custom-cursor');

  let mx = window.innerWidth / 2;
  let my = window.innerHeight / 2;
  let rx = mx;
  let ry = my;
  let gx = mx;
  let gy = my;

  window.addEventListener('mousemove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px)`;
  });

  function loop() {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    gx += (mx - gx) * 0.06;
    gy += (my - gy) * 0.06;
    ring.style.transform = `translate(${rx}px, ${ry}px)`;
    glow.style.transform = `translate(${gx}px, ${gy}px)`;
    requestAnimationFrame(loop);
  }
  loop();

  // Grow ring when hovering interactive elements
  const hoverSel = 'a, button, input, textarea, .project-card, .testimonial-card, .skill-category';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(hoverSel)) ring.classList.add('cursor-hover');
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(hoverSel)) ring.classList.remove('cursor-hover');
  });
  document.addEventListener('mousedown', () => ring.classList.add('cursor-down'));
  document.addEventListener('mouseup', () => ring.classList.remove('cursor-down'));
}

let cursorPulseTimer = null;
function pulseCursor() {
  const ring = $('#cursorRing');
  if (!ring) return;
  ring.classList.add('cursor-pulse');
  clearTimeout(cursorPulseTimer);
  cursorPulseTimer = setTimeout(() => ring.classList.remove('cursor-pulse'), 500);
}

/* -------------------- Magnetic buttons -------------------- */
function initMagnetic() {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  document.querySelectorAll('.btn, .social-link, .icon-btn').forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
    });
  });
}

/* -------------------- 3D tilt cards -------------------- */
function initTilt() {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  document.querySelectorAll('.project-card, .testimonial-card, .stat-card').forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(800px) rotateY(${px * 8}deg) rotateX(${-py * 8}deg) translateY(-4px)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
    });
  });
}

function initMenu() {
  const toggle = $('#menuToggle');
  const links = $('#navLinks');
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    $('#hamburger').textContent = open ? '✕' : '☰';
  });
  links.addEventListener('click', (e) => {
    if (e.target.tagName === 'A') {
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      $('#hamburger').textContent = '☰';
    }
  });
}

function initReveal() {
  const els = $$('.reveal');
  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('visible'));
    return;
  }
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  els.forEach((el) => obs.observe(el));
}

function initContactForm() {
  const form = $('#contactForm');
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const status = $('#formStatus');
    const btnText = form.querySelector('.btn-text');
    const btnLoading = form.querySelector('.btn-loading');

    btnText.style.display = 'none';
    btnLoading.style.display = 'inline';
    status.style.display = 'none';

    const payload = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      subject: form.subject.value.trim(),
      message: form.message.value.trim(),
      createdAt: new Date().toISOString(),
    };

    try {
      const { addItem, COLLECTIONS: C } = await import('./firebase-config.js');
      await addItem(C.messages, payload);
      status.className = 'form-status success';
      status.textContent = '✓ Message sent! I will get back to you soon.';
      form.reset();
    } catch (err) {
      console.error(err);
      status.className = 'form-status error';
      status.textContent = '✗ Could not send. Please email me directly.';
    } finally {
      status.style.display = 'block';
      btnText.style.display = 'inline';
      btnLoading.style.display = 'none';
    }
  });
}

/* -------------------- Boot -------------------- */

async function init() {
  initTheme();
  initCursor();
  initMenu();
  initReveal();
  initContactForm();

  $('#currentYear').textContent = new Date().getFullYear();

  const [personal, skills, projects, experience, education, testimonials] =
    await Promise.all([
      load(COLLECTIONS.personalInfo, null).then((d) =>
        Array.isArray(d) && d.length ? d[0] : d || sampleData.personalInfo
      ),
      load(COLLECTIONS.skills, sampleData.skills),
      load(COLLECTIONS.projects, sampleData.projects),
      load(COLLECTIONS.experience, sampleData.experience),
      load(COLLECTIONS.education, sampleData.education),
      load(COLLECTIONS.testimonials, sampleData.testimonials),
    ]);

  renderHero(personal);
  renderAbout(personal);
  renderSkills(skills);
  renderProjects(projects);
  renderTimeline([...experience, ...education]);
  renderTestimonials(testimonials);
  renderContact(personal);

  // Re-trigger reveal after dynamic content
  initReveal();
  initMagnetic();
  initTilt();
}

document.addEventListener('DOMContentLoaded', init);