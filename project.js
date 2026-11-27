// Project detail page: reads ?id=, loads from Firestore (fallback to sample), renders gallery.
import { fetchCollection, COLLECTIONS } from './firebase-config.js';
import { sampleData } from './sample-data.js';

const $ = (sel) => document.querySelector(sel);

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/* ---- Theme (same cycle as main site) ---- */
const THEMES = ['light', 'dark', 'neon', 'sunset', 'ocean'];
const THEME_ICONS = { light: '🌙', dark: '☀️', neon: '🌈', sunset: '🌅', ocean: '🌊' };
function initTheme() {
  const saved = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  $('#themeIcon').textContent = THEME_ICONS[saved] || '🌙';
  $('#themeToggle').addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme');
    const next = THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length];
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    $('#themeIcon').textContent = THEME_ICONS[next];
  });
}

/* ---- Custom cursor (same as main) ---- */
function initCursor() {
  const dot = $('#cursorDot');
  const ring = $('#cursorRing');
  const glow = $('#cursorGlow');
  if (!dot || !ring || !glow) return;
  if (window.matchMedia('(pointer: coarse)').matches) return;
  document.body.classList.add('custom-cursor');
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, gx = mx, gy = my;
  addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px)`;
  });
  (function loop() {
    rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
    gx += (mx - gx) * 0.06; gy += (my - gy) * 0.06;
    ring.style.transform = `translate(${rx}px, ${ry}px)`;
    glow.style.transform = `translate(${gx}px, ${gy}px)`;
    requestAnimationFrame(loop);
  })();
  const hoverSel = 'a, button, .project-gallery img';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(hoverSel)) ring.classList.add('cursor-hover');
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(hoverSel)) ring.classList.remove('cursor-hover');
  });
}

/* ---- Load projects ---- */
async function loadProjects() {
  try {
    const data = await fetchCollection(COLLECTIONS.projects);
    if (data.length) return data;
  } catch (err) {
    console.warn('Firestore unavailable, using sample', err);
  }
  return sampleData.projects.map((p, i) => ({ id: 'sample-' + i, ...p }));
}

function render(project) {
  const imgs = [];
  if (project.image) imgs.push(project.image);
  if (Array.isArray(project.images)) imgs.push(...project.images.filter(Boolean));
  const gallery = [...new Set(imgs)];

  const cover = gallery[0]
    ? `<img class="project-detail-cover" src="${escapeHtml(gallery[0])}" alt="${escapeHtml(project.title)}">`
    : `<div class="project-detail-cover project-image-placeholder">🚀</div>`;

  const thumbs = gallery
    .map(
      (src, i) =>
        `<img class="project-thumb${i === 0 ? ' active' : ''}" src="${escapeHtml(src)}" alt="Screenshot ${
          i + 1
        }" data-src="${escapeHtml(src)}">`
    )
    .join('');

  $('#projectContent').innerHTML = `
    <a href="index.html#projects" class="back-link">← Back to Projects</a>
    <div class="project-detail-header">
      <div>
        <h1 class="project-detail-title">${escapeHtml(project.title || 'Project')}</h1>
        <div class="project-tags">
          ${(project.tags || []).map((t) => `<span class="project-tag">${escapeHtml(t)}</span>`).join('')}
        </div>
      </div>
      <div class="project-detail-actions">
        ${
          project.liveUrl && project.liveUrl !== '#'
            ? `<a class="btn btn-primary" href="${escapeHtml(project.liveUrl)}" target="_blank" rel="noopener">Live Demo</a>`
            : ''
        }
        ${
          project.repoUrl
            ? `<a class="btn btn-secondary" href="${escapeHtml(project.repoUrl)}" target="_blank" rel="noopener">Source Code</a>`
            : ''
        }
      </div>
    </div>

    <p class="project-detail-desc">${escapeHtml(project.description || '')}</p>

    ${cover}
    ${
      gallery.length > 1
        ? `<div class="project-gallery">${thumbs}</div>`
        : ''
    }
  `;

  // Thumbnail click swaps the cover image
  const coverEl = $('#projectContent .project-detail-cover');
  document.querySelectorAll('.project-thumb').forEach((th) => {
    th.addEventListener('click', () => {
      document.querySelectorAll('.project-thumb').forEach((t) => t.classList.remove('active'));
      th.classList.add('active');
      if (coverEl && coverEl.tagName === 'IMG') coverEl.src = th.dataset.src;
    });
  });
}

async function init() {
  initTheme();
  initCursor();
  $('#currentYear').textContent = new Date().getFullYear();

  const id = new URLSearchParams(location.search).get('id');
  const projects = await loadProjects();
  const project = projects.find((p) => p.id === id) || projects[0];

  if (project) {
    render(project);
    document.title = (project.title || 'Project') + ' | Prince Bazad';
  } else {
    $('#projectContent').innerHTML =
      '<p>Project not found. <a href="index.html#projects" class="back-link">Back to projects</a></p>';
  }
}

document.addEventListener('DOMContentLoaded', init);