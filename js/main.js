import { el, externalLink, loadJSON, mount } from './data-loader.js';
import { initNavigation } from './navigation.js';

/**
 * Initialise les éléments partagés (navigation, identité en en-tête, pied de page, métadonnées).
 * @returns {Promise<{profile: any, contact: any} | null>}
 */
export async function initCommon() {
  initNavigation();

  try {
    const [profile, contact] = await Promise.all([
      loadJSON('data/profile.json'),
      loadJSON('data/contact.json')
    ]);

    hydrateChrome(profile, contact);
    return { profile, contact };
  } catch (err) {
    console.error('Impossible de charger les métadonnées communes:', err);
    return null;
  }
}

function hydrateChrome(profile, contact) {
  if (profile.name && document.title.includes('—') && !document.title.includes(profile.name)) {
    const pagePart = document.title.split('—')[0].trim();
    document.title = `${pagePart} — ${profile.name}`;
  }

  const brandUser = document.getElementById('brand-user');
  if (brandUser && profile.handle) {
    brandUser.textContent = profile.handle;
  }

  const metaUpdated = document.getElementById('meta-updated');
  if (metaUpdated && profile.meta?.updated) {
    metaUpdated.textContent = profile.meta.updated;
  }

  const metaLocation = document.getElementById('meta-location');
  if (metaLocation && contact.location) {
    metaLocation.textContent = contact.location;
  }

  const metaStatus = document.getElementById('meta-status');
  if (metaStatus && profile.status) {
    metaStatus.textContent = profile.status;
  }

  const footerMeta = document.getElementById('footer-meta');
  if (footerMeta) {
    const year = new Date().getFullYear();
    const version = profile.meta?.version ? `v${profile.meta.version}` : '';
    const license = profile.meta?.license ? profile.meta.license : '';
    const builtWith = profile.meta?.builtWith ? profile.meta.builtWith : '';
    const parts = [`© ${year} ${profile.name}`, version, license, builtWith].filter(Boolean);
    footerMeta.textContent = parts.join(' · ');
  }

  const footerLinks = document.getElementById('footer-links');
  if (footerLinks && Array.isArray(contact.links)) {
    const nodes = contact.links
      .filter((item) => item.id === 'github' || item.id === 'linkedin')
      .map((item) => externalLink(item.label, item.url, ''));

    if (contact.email) {
      nodes.unshift(el('a', { href: `mailto:${contact.email}` }, ['Email']));
    }
    mount(footerLinks, ...nodes);
  }
}
