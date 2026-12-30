// GuitarsNStuff – phase 1 : fiches matériel
// Les données sont stockées dans le navigateur (localStorage) pour cette phase.

const KEY = 'gnsn.items.v1';
const TYPES = { guitare: 'Guitare', basse: 'Basse', ampli: 'Ampli', pedale: 'Pédale', divers: 'Divers' };
const STATES = { neuf: 'Neuf', bon: 'Bon état', usage: 'Usé', reparer: 'À réparer' };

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

function route() {
  const h = location.hash || '#/';
  const app = document.getElementById('app');
  let m;
  if (h === '#/new') return renderForm(app);
  if ((m = h.match(/^#\/edit\/(.+)$/))) return renderForm(app, m[1]);
  if ((m = h.match(/^#\/item\/(.+)$/))) return renderDetail(app, m[1]);
  renderList(app);
}

function renderList(app) {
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
          <strong>${esc(i.brand)} ${esc(i.model)}</strong>
          <span>${STATES[i.state] || ''}${i.year ? ' · ' + i.year : ''}</span>
        </a></li>`).join('') +
      `</ul>`;
  }
  app.innerHTML = html;
}

function renderDetail(app, id) {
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
      <dl>${rows}</dl>
      <h3>Réglages préférés</h3>
      <p class="notes">${esc(i.settings) || 'Aucun réglage noté.'}</p>
      <div class="actions">
        <a class="btn" href="#/edit/${i.id}">Modifier</a>
        <button class="danger" id="del" type="button">Supprimer</button>
      </div>
    </article>`;

  document.getElementById('del').addEventListener('click', () => {
    if (!confirm('Supprimer cette fiche ? Cette action est définitive.')) return;
    items = items.filter(x => x.id !== id);
    save();
    location.hash = '#/';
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
