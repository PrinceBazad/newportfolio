// Admin panel logic: auth, CRUD tables, modal forms, seed data.
import {
  auth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  fetchCollection,
  addItem,
  updateItem,
  deleteItem,
  setItem,
  uploadImage,
  COLLECTIONS,
} from './firebase-config.js';
import { sampleData } from './sample-data.js';

const $ = (sel) => document.querySelector(sel);

// Field definitions per collection: key, label, type
const SCHEMAS = {
  skills: [
    { key: 'category', label: 'Category', type: 'text' },
    { key: 'icon', label: 'Icon (emoji)', type: 'text' },
    { key: 'iconImage', label: 'Icon Image (replaces emoji)', type: 'image' },
    { key: 'items', label: 'Items (name:level per line)', type: 'textarea' },
  ],
  projects: [
    { key: 'title', label: 'Title', type: 'text' },
    { key: 'description', label: 'Description', type: 'textarea' },
    { key: 'image', label: 'Cover Image', type: 'image' },
    { key: 'images', label: 'Gallery Images', type: 'images' },
    { key: 'tags', label: 'Tags (comma separated)', type: 'text' },
    { key: 'liveUrl', label: 'Live URL', type: 'text' },
    { key: 'repoUrl', label: 'Repo URL', type: 'text' },
  ],
  experience: [
    { key: 'title', label: 'Title / Role', type: 'text' },
    { key: 'company', label: 'Company', type: 'text' },
    { key: 'period', label: 'Period', type: 'text' },
    { key: 'description', label: 'Description', type: 'textarea' },
    { key: 'tech', label: 'Tech (comma separated)', type: 'text' },
  ],
  education: [
    { key: 'title', label: 'Degree', type: 'text' },
    { key: 'company', label: 'Institution', type: 'text' },
    { key: 'period', label: 'Period', type: 'text' },
    { key: 'description', label: 'Description', type: 'textarea' },
  ],
  testimonials: [
    { key: 'name', label: 'Name', type: 'text' },
    { key: 'role', label: 'Role', type: 'text' },
    { key: 'company', label: 'Company', type: 'text' },
    { key: 'avatar', label: 'Avatar', type: 'image' },
    { key: 'rating', label: 'Rating (1-5)', type: 'number' },
    { key: 'text', label: 'Quote', type: 'textarea' },
  ],
};

const LIST_COLLECTIONS = ['skills', 'projects', 'experience', 'education', 'testimonials', 'messages'];
const TITLES = {
  dashboard: 'Dashboard',
  personal: 'Personal Info',
  skills: 'Skills',
  projects: 'Projects',
  experience: 'Experience',
  education: 'Education',
  testimonials: 'Testimonials',
  messages: 'Messages',
};

let currentView = 'dashboard';
let authUser = null;

/* -------------------- Auth -------------------- */

function showLogin() {
  $('#loginView').hidden = false;
  $('#dashboardView').hidden = true;
}
function showDashboard() {
  $('#loginView').hidden = true;
  $('#dashboardView').hidden = false;
}

$('#loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const err = $('#loginError');
  err.style.display = 'none';
  const btn = $('#loginBtn');
  btn.disabled = true;
  btn.textContent = 'Signing in...';
  try {
    await signInWithEmailAndPassword(auth, $('#loginEmail').value, $('#loginPassword').value);
  } catch (error) {
    err.style.display = 'block';
    err.textContent = '✗ ' + (error.message || 'Login failed');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Sign In';
  }
});

$('#logoutBtn').addEventListener('click', async () => {
  await signOut(auth);
});

onAuthStateChanged(auth, (user) => {
  authUser = user;
  if (user) {
    showDashboard();
    navigate('dashboard');
  } else {
    showLogin();
  }
});

/* -------------------- Navigation -------------------- */

document.querySelectorAll('.admin-nav a').forEach((a) => {
  a.addEventListener('click', (e) => {
    e.preventDefault();
    navigate(a.dataset.view);
  });
});

function navigate(view) {
  currentView = view;
  document.querySelectorAll('.admin-nav a').forEach((a) =>
    a.classList.toggle('active', a.dataset.view === view)
  );
  $('#viewTitle').textContent = TITLES[view] || view;
  $('#addBtn').hidden = view !== 'personal' && !SCHEMAS[view];
  render();
}

/* -------------------- Rendering -------------------- */

async function render() {
  if (currentView === 'dashboard') return renderDashboard();
  if (currentView === 'personal') return renderPersonal();
  return renderList(currentView);
}

async function renderDashboard() {
  const counts = {};
  await Promise.all(
    LIST_COLLECTIONS.map(async (c) => {
      try {
        const d = await fetchCollection(c);
        counts[c] = d.length;
      } catch {
        counts[c] = 0;
      }
    })
  );
  const cards = [
    { label: 'Projects', value: counts.projects || 0 },
    { label: 'Skills Groups', value: counts.skills || 0 },
    { label: 'Experience', value: counts.experience || 0 },
    { label: 'Education', value: counts.education || 0 },
    { label: 'Testimonials', value: counts.testimonials || 0 },
    { label: 'Messages', value: counts.messages || 0 },
  ];
  $('#dashboardStats').innerHTML = cards
    .map(
      (c) => `
    <div class="stat-card">
      <div class="stat-card-value">${c.value}</div>
      <div class="stat-card-label">${c.label}</div>
    </div>`
    )
    .join('');
  $('#tableView').innerHTML =
    '<p style="padding:24px;color:var(--text-muted)">Select a section from the sidebar to manage content.</p>';
}

async function renderPersonal() {
  let info;
  try {
    const d = await fetchCollection(COLLECTIONS.personalInfo);
    info = d.length ? d[0] : null;
  } catch {
    info = null;
  }
  if (!info) {
    $('#tableView').innerHTML =
      '<p style="padding:24px;color:var(--text-muted)">No personal info yet. Click "Add New".</p>';
    return;
  }
  $('#tableView').innerHTML = `
    <div style="padding:24px">
      <pre style="white-space:pre-wrap;font-family:var(--font-mono);font-size:0.85rem;color:var(--text-muted)">${escapeHtml(
        JSON.stringify(info, null, 2)
      )}</pre>
      <button class="btn btn-primary btn-sm" id="editPersonal">Edit Personal Info</button>
    </div>`;
  $('#editPersonal').addEventListener('click', () => openPersonalModal(info));
}

async function renderList(name) {
  let items = [];
  try {
    items = await fetchCollection(name);
  } catch (err) {
    console.error(err);
  }

  const readOnly = name === 'messages';
  const schema = SCHEMAS[name] || [];
  const primaryKey = schema[0]?.key || 'name';

  if (!items.length) {
    $('#tableView').innerHTML = `<p style="padding:24px;color:var(--text-muted)">No ${
      TITLES[name]
    } yet. Click "Add New".</p>`;
    return;
  }

  const cols = readOnly
    ? ['name', 'email', 'subject', 'createdAt']
    : schema.map((f) => f.key);

  $('#tableView').innerHTML = `
    <table>
      <thead>
        <tr>
          ${cols.map((c) => `<th>${escapeHtml(c)}</th>`).join('')}
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        ${items
          .map(
            (it) => `
          <tr>
            ${cols
              .map((c) => `<td>${escapeHtml(formatCell(it[c]))}</td>`)
              .join('')}
            <td>
              <div class="table-actions">
                ${
                  readOnly
                    ? ''
                    : `<button class="btn btn-secondary btn-sm" data-edit="${it.id}">Edit</button>
                       <button class="btn btn-danger btn-sm" data-del="${it.id}">Delete</button>`
                }
              </div>
            </td>
          </tr>`
          )
          .join('')}
      </tbody>
    </table>`;

  if (!readOnly) {
    $$(`[data-edit]`).forEach((b) =>
      b.addEventListener('click', () => {
        const item = items.find((x) => x.id === b.dataset.edit);
        openModal(name, item);
      })
    );
    $$(`[data-del]`).forEach((b) =>
      b.addEventListener('click', async () => {
        if (!confirm('Delete this item?')) return;
        await deleteItem(name, b.dataset.del);
        render();
      })
    );
  }
}

function formatCell(v) {
  if (Array.isArray(v)) return v.join(', ');
  if (typeof v === 'object' && v) return JSON.stringify(v);
  return v ?? '';
}
function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

/* -------------------- Modal (add/edit) -------------------- */

function openModal(name, item = null) {
  const schema = SCHEMAS[name];
  if (!schema) return;
  $('#modalTitle').textContent = (item ? 'Edit ' : 'Add ') + (TITLES[name] || name);

  const form = $('#modalForm');
  form.innerHTML = schema
    .map((f) => {
      const val = item ? formatFieldValue(item[f.key], f) : '';
      const id = `f_${f.key}`;
      if (f.type === 'textarea') {
        return `<div class="form-group"><label for="${id}">${f.label}</label><textarea id="${id}" name="${f.key}" rows="4">${escapeHtml(
          val
        )}</textarea></div>`;
      }
      if (f.type === 'image') {
        return `<div class="form-group">
          <label for="${id}">${f.label}</label>
          <input id="${id}" name="${f.key}" type="text" value="${escapeHtml(val)}" placeholder="Paste image URL or upload a photo">
          <div class="upload-row">
            <input class="file-input" type="file" accept="image/*" data-upload="${f.key}">
            <img class="upload-preview" data-preview="${f.key}" src="${escapeHtml(val)}" alt="" ${
          val ? '' : 'hidden'
        }>
          </div>
        </div>`;
      }
      if (f.type === 'images') {
        return `<div class="form-group">
          <label for="${id}">${f.label}</label>
          <textarea id="${id}" name="${f.key}" rows="3" placeholder="One image URL per line, or upload photos below">${escapeHtml(
            val
          )}</textarea>
          <div class="upload-row">
            <input class="file-input" type="file" accept="image/*" multiple data-upload="${f.key}">
          </div>
        </div>`;
      }
      return `<div class="form-group"><label for="${id}">${f.label}</label><input id="${id}" name="${
        f.key
      }" type="${f.type}" value="${escapeHtml(val)}"></div>`;
    })
    .join('') +
    `<button type="submit" class="btn btn-primary w-full">${
      item ? 'Save Changes' : 'Add'
    }</button>`;

  wireUploads(form);

  form.onsubmit = async (e) => {
    e.preventDefault();
    const data = parseFormData(schema, form);
    if (item) await updateItem(name, item.id, data);
    else await addItem(name, data);
    closeModal();
    render();
  };

  $('#modal').hidden = false;
}

// Wire file inputs so selected photos upload to Storage and fill the URL field(s).
function wireUploads(form) {
  form.querySelectorAll('.file-input[data-upload]').forEach((input) => {
    input.addEventListener('change', async () => {
      const key = input.dataset.upload;
      const files = Array.from(input.files || []);
      if (!files.length) return;
      const urlInput = form.querySelector(`[name="${key}"]`);
      const preview = form.querySelector(`[data-preview="${key}"]`);
      input.disabled = true;
      const original = urlInput ? urlInput.value : '';
      try {
        const urls = [];
        for (const file of files) {
          const url = await uploadImage(file, key === 'avatar' ? 'avatars' : 'projects');
          if (url) urls.push(url);
        }
        if (key === 'images') {
          // append to existing newline-separated list
          const existing = (urlInput?.value || '')
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean);
          urlInput.value = [...existing, ...urls].join('\n');
        } else if (urls[0]) {
          urlInput.value = urls[0];
          if (preview) {
            preview.src = urls[0];
            preview.hidden = false;
          }
        }
      } catch (err) {
        console.error(err);
        alert('✗ Upload failed: ' + (err.message || err));
        if (urlInput) urlInput.value = original;
      } finally {
        input.disabled = false;
      }
    });
  });
}

function openPersonalModal(info) {
  $('#modalTitle').textContent = 'Edit Personal Info';
  const form = $('#modalForm');
  const fields = [
    ['name', 'Name'],
    ['role', 'Role'],
    ['tagline', 'Tagline'],
    ['bio', 'Bio'],
    ['location', 'Location'],
    ['email', 'Email'],
    ['phone', 'Phone'],
  ];
  const avatarVal = info.avatar || '';
  form.innerHTML =
    fields
      .map(([k, label]) => {
        const v = info[k] || '';
        return `<div class="form-group"><label>${label}</label><input name="${k}" value="${escapeHtml(
          v
        )}"></div>`;
      })
      .join('') +
    `<div class="form-group">
      <label>Avatar</label>
      <input name="avatar" value="${escapeHtml(avatarVal)}" placeholder="Paste image URL or upload a photo">
      <div class="upload-row">
        <input class="file-input" type="file" accept="image/*" data-upload="avatar">
        <img class="upload-preview" data-preview="avatar" src="${escapeHtml(avatarVal)}" alt="" ${
      avatarVal ? '' : 'hidden'
    }>
      </div>
    </div>` +
    `<div class="form-group"><label>Stats (projects, years, clients, satisfaction)</label>
      <input name="stats" value="${escapeHtml(
        [info.stats?.projects, info.stats?.years, info.stats?.clients, info.stats?.satisfaction]
          .map((x) => x || '')
          .join(', ')
      )}"></div>
     <div class="form-group"><label>Social (name,url,icon per line)</label>
      <textarea name="social" rows="3">${escapeHtml(
        (info.social || []).map((s) => `${s.name},${s.url},${s.icon}`).join('\n')
      )}</textarea></div>
     <button type="submit" class="btn btn-primary w-full">Save</button>`;

  wireUploads(form);

  form.onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const [projects, years, clients, satisfaction] = String(fd.get('stats') || '')
      .split(',')
      .map((s) => s.trim());
    const social = String(fd.get('social') || '')
      .split('\n')
      .filter(Boolean)
      .map((line) => {
        const [name, url, icon] = line.split(',').map((s) => s.trim());
        return { name, url, icon };
      });
    const data = {
      name: fd.get('name'),
      role: fd.get('role'),
      tagline: fd.get('tagline'),
      bio: fd.get('bio'),
      location: fd.get('location'),
      email: fd.get('email'),
      phone: fd.get('phone'),
      avatar: fd.get('avatar'),
      stats: { projects, years, clients, satisfaction },
      social,
      // keep existing rich fields
      highlights: info.highlights || sampleData.personalInfo.highlights,
      values: info.values || sampleData.personalInfo.values,
      stack: info.stack || sampleData.personalInfo.stack,
      availability: info.availability || sampleData.personalInfo.availability,
    };
    await setItem(COLLECTIONS.personalInfo, info.id || 'main', data);
    closeModal();
    render();
  };

  $('#modal').hidden = false;
}

function formatFieldValue(v, field) {
  if (field.key === 'items' && Array.isArray(v)) {
    return v.map((i) => `${i.name}:${i.level}`).join('\n');
  }
  if (field.key === 'tags' || field.key === 'tech') {
    return Array.isArray(v) ? v.join(', ') : v || '';
  }
  if (field.key === 'images') {
    return Array.isArray(v) ? v.join('\n') : v || '';
  }
  return v ?? '';
}

function parseFormData(schema, form) {
  const fd = new FormData(form);
  const out = {};
  schema.forEach((f) => {
    const raw = fd.get(f.key);
    if (f.key === 'items') {
      out.items = String(raw || '')
        .split('\n')
        .filter(Boolean)
        .map((line) => {
          const [name, level] = line.split(':');
          return { name: (name || '').trim(), level: Number(level) || 0 };
        });
    } else if (f.key === 'tags' || f.key === 'tech') {
      out[f.key] = String(raw || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (f.key === 'images') {
      out[f.key] = String(raw || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (f.type === 'number') {
      out[f.key] = Number(raw) || 0;
    } else {
      out[f.key] = raw;
    }
  });
  return out;
}

function closeModal() {
  $('#modal').hidden = true;
}
$('#modalClose').addEventListener('click', closeModal);
$('#modal').addEventListener('click', (e) => {
  if (e.target.id === 'modal') closeModal();
});

$('#addBtn').addEventListener('click', () => {
  if (currentView === 'personal') {
    openPersonalModal({});
  } else {
    openModal(currentView, null);
  }
});

/* -------------------- Seed -------------------- */

$('#seedBtn').addEventListener('click', async () => {
  if (!confirm('This will add sample data to Firestore. Continue?')) return;
  const btn = $('#seedBtn');
  btn.disabled = true;
  btn.textContent = 'Seeding...';
  try {
    await setItem(COLLECTIONS.personalInfo, 'main', sampleData.personalInfo);
    await Promise.all([
      ...sampleData.skills.map((s) => addItem(COLLECTIONS.skills, s)),
      ...sampleData.projects.map((p) => addItem(COLLECTIONS.projects, p)),
      ...sampleData.experience.map((e) => addItem(COLLECTIONS.experience, e)),
      ...sampleData.education.map((e) => addItem(COLLECTIONS.education, e)),
      ...sampleData.testimonials.map((t) => addItem(COLLECTIONS.testimonials, t)),
    ]);
    alert('✓ Sample data added!');
    render();
  } catch (err) {
    console.error(err);
    alert('✗ Seeding failed: ' + err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = '🌱 Seed Sample Data';
  }
});