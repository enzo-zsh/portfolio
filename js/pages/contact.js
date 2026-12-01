import { el, externalLink, mount, renderError } from '../data-loader.js';
import { initCommon } from '../main.js';

document.addEventListener('DOMContentLoaded', async () => {
  const common = await initCommon();
  const container = document.getElementById('contact-grid');

  if (!common) {
    renderError(container, new Error('Impossible de charger contact.json.'));
    return;
  }

  renderContact(container, common.profile, common.contact);
});

function createCopyButton(valueToCopy, label) {
  const btn = el('button', {
    type: 'button',
    className: 'copy-btn',
    'aria-label': `Copier ${label}`
  }, ['Copier']);

  btn.addEventListener('click', async () => {
    if (!navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(valueToCopy);
      btn.textContent = 'Copié';
      btn.dataset.copied = 'true';
      window.setTimeout(() => {
        btn.textContent = 'Copier';
        delete btn.dataset.copied;
      }, 2000);
    } catch {
      btn.textContent = 'Indisponible';
    }
  });

  return btn;
}

function renderContact(container, profile, contact) {
  if (!container) return;

  const directPanel = el('section', { className: 'contact-panel' }, [
    el('h2', { className: 'contact-panel-title' }, ['Coordonnées directes']),
    el('div', { className: 'contact-rows' }, [
      el('div', { className: 'contact-row' }, [
        el('div', {}, [
          el('span', { className: 'contact-label' }, ['Email']),
          el('a', { className: 'contact-value', href: `mailto:${contact.email}` }, [contact.email])
        ]),
        createCopyButton(contact.email, 'l’adresse email')
      ]),
      el('div', { className: 'contact-row' }, [
        el('div', {}, [
          el('span', { className: 'contact-label' }, ['Téléphone']),
          el('a', { className: 'contact-value mono', href: `tel:${contact.phone.replace(/-/g, '')}` }, [contact.phone])
        ]),
        createCopyButton(contact.phone, 'le numéro de téléphone')
      ]),
      el('div', { className: 'contact-row' }, [
        el('div', {}, [
          el('span', { className: 'contact-label' }, ['Localisation']),
          el('span', { className: 'contact-value' }, [contact.location])
        ])
      ])
    ])
  ]);

  const linksPanel = el('section', { className: 'contact-panel' }, [
    el('h2', { className: 'contact-panel-title' }, ['Profils & disponibilité']),
    el('div', { className: 'contact-rows' }, [
      el('div', { className: 'contact-row' }, [
        el('div', {}, [
          el('span', { className: 'contact-label' }, ['Disponibilité']),
          el('span', { className: 'status-tag' }, [
            el('span', { className: 'status-dot', 'aria-hidden': 'true' }),
            profile.status
          ])
        ])
      ]),
      ...(contact.links || []).map((link) =>
        el('div', { className: 'contact-row' }, [
          el('div', {}, [
            el('span', { className: 'contact-label' }, [link.label]),
            externalLink(link.handle || link.url, link.url, 'contact-value')
          ])
        ])
      )
    ])
  ]);

  mount(container, directPanel, linksPanel);
}
