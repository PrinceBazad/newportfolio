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
        <span class="skill-category-icon">${escapeHtml(cat.icon || '💡')}</span>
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
      (p) => `
    <article class="project-card">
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
          ${
            p.liveUrl
              ? `<a class="project-link primary" href="${escapeHtml(p.liveUrl)}" target="_blank" rel="noopener">Live Demo →</a>`
              : ''
          }
          ${
            p.repoUrl
              ? `<a class="project-link secondary" href="${escapeHtml(p.repoUrl)}" target="_blank" rel="noopener">Source</a>`
              : ''
          }
        </div>
      </div>
    </article>`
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

function initTheme() {
  const saved = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved || (prefersDark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);
  updateThemeIcon(theme);

  $('#themeToggle').addEventListener('click', () => {
    const next =
      document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    updateThemeIcon(next);
  });
}

function updateThemeIcon(theme) {
  const icon = $('#themeIcon');
  if (icon) icon.textContent = theme === 'dark' ? '☀️' : '🌙';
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
}

document.addEventListener('DOMContentLoaded', init);