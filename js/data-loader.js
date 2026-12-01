/**
 * Chargement sécurisé des données JSON et utilitaires DOM sans innerHTML.
 */

const jsonCache = new Map();

/**
 * Valide qu'une URL utilise un schéma sûr (http, https, mailto, tel ou chemin relatif).
 * @param {string} url
 * @returns {boolean}
 */
export function isSafeUrl(url) {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') || trimmed.startsWith('./') || trimmed.startsWith('../') || trimmed.startsWith('assets/')) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return ['https:', 'http:', 'mailto:', 'tel:'].includes(parsed.protocol);
  } catch {
    return false;
  }
}

/**
 * Crée un élément DOM de manière sûre (aucune injection HTML).
 * @param {string} tag
 * @param {Record<string, unknown>} [attrs]
 * @param {Array<Node|string|null|undefined>} [children]
 * @returns {HTMLElement}
 */
export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);

  for (const [key, value] of Object.entries(attrs)) {
    if (value === null || value === undefined || value === false) continue;

    if (key === 'className') {
      node.className = String(value);
    } else if (key === 'href' || key === 'src') {
      const strVal = String(value);
      if (isSafeUrl(strVal)) {
        node.setAttribute(key, strVal);
      }
    } else if (key.startsWith('on') && typeof value === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (key === 'dataset' && typeof value === 'object') {
      for (const [dKey, dVal] of Object.entries(value)) {
        node.dataset[dKey] = String(dVal);
      }
    } else {
      node.setAttribute(key, String(value));
    }
  }

  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    if (child instanceof Node) {
      node.appendChild(child);
    } else {
      node.appendChild(document.createTextNode(String(child)));
    }
  }

  return node;
}

/**
 * Crée un lien externe sécurisé avec rel="noopener noreferrer".
 * @param {string} label
 * @param {string} url
 * @param {string} [className]
 * @returns {HTMLElement}
 */
export function externalLink(label, url, className = 'ext-link') {
  if (!isSafeUrl(url)) {
    return el('span', { className }, [label]);
  }
  return el(
    'a',
    {
      className,
      href: url,
      target: '_blank',
      rel: 'noopener noreferrer'
    },
    [`${label} ↗`]
  );
}

/**
 * Charge un fichier JSON relatif avec mise en cache mémoire.
 * @param {string} path
 * @returns {Promise<any>}
 */
export async function loadJSON(path) {
  if (jsonCache.has(path)) {
    return jsonCache.get(path);
  }

  const response = await fetch(path, {
    headers: { Accept: 'application/json' }
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} lors du chargement de ${path}`);
  }

  const data = await response.json();
  jsonCache.set(path, data);
  return data;
}

/**
 * Remplace le contenu d'un conteneur en toute sécurité.
 * @param {HTMLElement|null} container
 * @param {...Node} nodes
 */
export function mount(container, ...nodes) {
  if (!container) return;
  container.replaceChildren(...nodes);
}

/**
 * Affiche un message d'erreur structuré si le chargement JSON échoue.
 * @param {HTMLElement|null} container
 * @param {Error} error
 */
export function renderError(container, error) {
  if (!container) return;
  const isFileProtocol = window.location.protocol === 'file:';
  const hint = isFileProtocol
    ? 'Les fichiers JSON nécessitent un serveur HTTP(S) (ex. GitHub Pages ou python3 -m http.server).'
    : error.message;

  mount(
    container,
    el('div', { className: 'status-panel status-panel--error', role: 'alert' }, [
      el('p', {}, ['Erreur de chargement des données.']),
      el('p', { className: 'text-muted' }, [hint])
    ])
  );
}
