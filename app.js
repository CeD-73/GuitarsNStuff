// GuitarsNStuff – phase 2 : photos des fiches
// Données des fiches : localStorage. Photos : IndexedDB (stockage prévu pour les fichiers).

const KEY = 'gnsn.items.v1';
const TYPES = { guitare: 'Guitare', basse: 'Basse', ampli: 'Ampli', pedale: 'Pédale', divers: 'Divers' };
const STATES = { neuf: 'Neuf', bon: 'Bon état', usage: 'Usé', reparer: 'À réparer' };
const MAX_PHOTOS = 5;
const DB_NAME = 'gnsn-photos';
const STORE = 'photos';

let items = load();

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch (e) {
    return [];
  }
}

function save() {
  localStorage.setItem(KEY, JSON.stringify(items));
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function eur(v) {
  if (v === '' || v == null) return '—';
  return Number(v).toLocaleString('fr-BE', { style: 'currency', currency: 'EUR' });
}

function options(obj, selected) {
  return Object.entries(obj)
    .map(([k, v]) => `<option value="${k}"${k === selected ? ' selected' : ''}>${v}</option>`)
    .join('');
}

// ---------- Photos (IndexedDB) ----------

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const store = req.result.createObjectStore(STORE, { keyPath: 'id' });
      store.createIndex('itemId', 'itemId');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function dbRun(mode, action) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = action(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req ? req.result : undefined);
    tx.onerror = () => reject(tx.error);
  });
}

async function photosOf(itemId) {
  const list = await dbRun('readonly', s => s.index('itemId').getAll(itemId));
  return list.sort((a, b) => a.createdAt - b.createdAt);
}

async function addPhoto(itemId, blob) {
  await dbRun('readwrite', s => s.put({ id: crypto.randomUUID(), itemId, blob, createdAt: Date.now() }));
}

async function deletePhoto(id) {
  await dbRun('readwrite', s => s.delete(id));
}

async function deleteAllPhotos(itemId) {
  for (const p of await photosOf(itemId)) await deletePhoto(p.id);
}

// Réduit l'image (côté navigateur) pour garder des fichiers légers.
async function shrink(file) {
  const img = await createImageBitmap(file);
  const max = 1000;
  const k = Math.min(1, max / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * k);
  canvas.height = Math.round(img.height * k);
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  return new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.85));
}

// ---------- Vues ----------

function route() {
  const h = location.hash || '#/';
  const app = document.getElementById('app');
  let m;
  if (h === '#/new') return renderForm(app);
  if ((m = h.match(/^#\/edit\/(.+)$/))) return renderForm(app, m[1]);
  if ((m = h.match(/^#\/item\/(.+)$/))) return renderDetail(app, m[1]);
  renderList(app);
}

async function renderList(app) {
  if (!items.length) {
    app.innerHTML = `<section class="empty">
      <p>Ton matériel n'est pas encore enregistré.</p>
      <a class="btn" href="#/new">Ajouter le premier instrument</a>
    </section>`;
    return;
  }

  const total = items.reduce((sum, i) => sum + (Number(i.value) || 0), 0);
  let html = `<p class="total">${items.length} pièce(s) · valeur totale ${eur(total)}</p>`;

  for (const t of Object.keys(TYPES)) {
    const list = items.filter(i => i.type === t);
    if (!list.length) continue;
    html += `<h2>${TYPES[t]} <span class="count">${list.length}</span></h2>
      <ul class="cards">` +
      list.map(i => `<li><a href="#/item/${i.id}">
          <img class="thumb" data-thumb="${i.id}" alt="" hidden>
          <div>
            <strong>${esc(i.brand)} ${esc(i.model)}</strong>
            <span>${STATES[i.state] || ''}${i.year ? ' · ' + i.year : ''}</span>
          </div>
        </a></li>`).join('') +
      `</ul>`;
  }
  app.innerHTML = html;

  // Miniature : la première photo de chaque fiche.
  for (const i of items) {
    const [first] = await photosOf(i.id);
    if (!first) continue;
    const img = app.querySelector(`[data-thumb="${i.id}"]`);
    if (img) {
      img.src = URL.createObjectURL(first.blob);
      img.hidden = false;
    }
  }
}

async function renderDetail(app, id) {
  const i = items.find(x => x.id === id);
  if (!i) {
    app.innerHTML = `<p>Fiche introuvable.</p><a href="#/">← Retour à la liste</a>`;
    return;
  }

  const rows = [
    ['Type', TYPES[i.type]],
    ['Année', i.year || '—'],
    ['N° de série', i.serial || '—'],
    ['État', STATES[i.state] || '—'],
    ['Valeur actuelle', eur(i.value)],
    ["Prix d'achat", eur(i.price)]
  ].map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('');

  app.innerHTML = `<p><a href="#/">← Retour à la liste</a></p>
    <article class="detail">
      <h2>${esc(i.brand)} ${esc(i.model)}</h2>
      <p class="muted">${TYPES[i.type]}</p>
      <section class="photos" id="photos"></section>
      <label class="btn add-photo">Ajouter des photos
        <input type="file" id="pick" accept="image/*" multiple hidden>
      </label>
      <dl>${rows}</dl>
      <h3>Réglages préférés</h3>
      <p class="notes">${esc(i.settings) || 'Aucun réglage noté.'}</p>
      <div class="actions">
        <a class="btn" href="#/edit/${i.id}">Modifier</a>
        <button class="danger" id="del" type="button">Supprimer</button>
      </div>
    </article>`;

  await showPhotos(id);

  document.getElementById('pick').addEventListener('change', async e => {
    const files = [...e.target.files];
    e.target.value = '';
    if (!files.length) return;
    const have = (await photosOf(id)).length;
    if (have + files.length > MAX_PHOTOS) {
      alert(`Maximum ${MAX_PHOTOS} photos par fiche. Tu en as déjà ${have}.`);
      return;
    }
    for (const f of files) {
      await addPhoto(id, await shrink(f));
    }
    await showPhotos(id);
  });

  document.getElementById('del').addEventListener('click', async () => {
    if (!confirm('Supprimer cette fiche et ses photos ? Cette action est définitive.')) return;
    await deleteAllPhotos(id);
    items = items.filter(x => x.id !== id);
    save();
    location.hash = '#/';
  });
}

async function showPhotos(itemId) {
  const box = document.getElementById('photos');
  if (!box) return;
  const list = await photosOf(itemId);
  if (!list.length) {
    box.innerHTML = '<p class="muted">Aucune photo pour l\'instant.</p>';
    return;
  }
  box.innerHTML = list.map((p, n) => `
    <figure>
      <img src="${URL.createObjectURL(p.blob)}" alt="Photo ${n + 1}">
      ${n === 0 ? '<figcaption>Photo principale</figcaption>' : ''}
      <button class="link" data-del="${p.id}" type="button">Supprimer</button>
    </figure>`).join('');

  box.querySelectorAll('[data-del]').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!confirm('Supprimer cette photo ?')) return;
      await deletePhoto(btn.dataset.del);
      await showPhotos(itemId);
    });
  });
}

function renderForm(app, id) {
  const empty = { type: 'guitare', brand: '', model: '', year: '', serial: '', state: 'bon', value: '', price: '', settings: '' };
  const i = id ? items.find(x => x.id === id) : empty;
  if (id && !i) {
    app.innerHTML = `<p>Fiche introuvable.</p><a href="#/">← Retour à la liste</a>`;
    return;
  }
  const maxYear = new Date().getFullYear() + 1;

  app.innerHTML = `<p><a href="${id ? '#/item/' + id : '#/'}">← Annuler</a></p>
    <h2>${id ? 'Modifier la fiche' : 'Nouvelle fiche'}</h2>
    <form id="f" class="form" novalidate>
      <label>Type
        <select name="type">${options(TYPES, i.type)}</select>
      </label>
      <label>Marque *
        <input name="brand" maxlength="60" value="${esc(i.brand)}">
      </label>
      <label>Modèle *
        <input name="model" maxlength="60" value="${esc(i.model)}">
      </label>
      <label>Année
        <input name="year" type="number" inputmode="numeric" min="1900" max="${maxYear}" value="${esc(i.year)}">
      </label>
      <label>N° de série
        <input name="serial" maxlength="60" value="${esc(i.serial)}">
      </label>
      <label>État
        <select name="state">${options(STATES, i.state)}</select>
      </label>
      <label>Valeur actuelle (€)
        <input name="value" type="number" min="0" step="0.01" inputmode="decimal" value="${esc(i.value)}">
      </label>
      <label>Prix d'achat (€)
        <input name="price" type="number" min="0" step="0.01" inputmode="decimal" value="${esc(i.price)}">
      </label>
      <label class="wide">Réglages préférés
        <textarea name="settings" rows="4" maxlength="2000">${esc(i.settings)}</textarea>
      </label>
      <p class="error" id="err" role="alert"></p>
      <div class="actions">
        <button class="btn" type="submit">Enregistrer</button>
      </div>
    </form>`;

  document.getElementById('f').addEventListener('submit', e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    const errors = [];

    if (!d.brand.trim()) errors.push('La marque est obligatoire.');
    if (!d.model.trim()) errors.push('Le modèle est obligatoire.');
    if (d.year !== '' && (!Number.isInteger(+d.year) || +d.year < 1900 || +d.year > maxYear)) {
      errors.push(`L'année doit être entre 1900 et ${maxYear}.`);
    }
    if (d.value !== '' && (isNaN(+d.value) || +d.value < 0)) errors.push('La valeur doit être un montant positif.');
    if (d.price !== '' && (isNaN(+d.price) || +d.price < 0)) errors.push("Le prix d'achat doit être un montant positif.");

    if (errors.length) {
      document.getElementById('err').textContent = errors.join(' ');
      return;
    }

    const rec = {
      id: id || crypto.randomUUID(),
      type: d.type,
      brand: d.brand.trim(),
      model: d.model.trim(),
      year: d.year === '' ? '' : +d.year,
      serial: d.serial.trim(),
      state: d.state,
      value: d.value === '' ? '' : +d.value,
      price: d.price === '' ? '' : +d.price,
      settings: d.settings.trim(),
      updatedAt: Date.now()
    };

    if (id) {
      items = items.map(x => (x.id === id ? { ...x, ...rec } : x));
    } else {
      items.push({ ...rec, createdAt: Date.now() });
    }
    save();
    location.hash = '#/item/' + rec.id;
  });
}

window.addEventListener('hashchange', route);
route();
