import { el, externalLink, loadJSON, mount, renderError } from '../data-loader.js';
import { initCommon } from '../main.js';

document.addEventListener('DOMContentLoaded', async () => {
  const common = await initCommon();
  const container = document.getElementById('about-content');

  if (!common) {
    renderError(container, new Error('Impossible de charger profile.json ou contact.json.'));
    return;
  }

  try {
    const skills = await loadJSON('data/skills.json');
    renderAbout(common.profile, common.contact, skills);
  } catch (err) {
    renderError(container, err);
  }
});

function renderAbout(profile, contact, skills) {
  const sidebar = document.getElementById('about-sidebar');
  if (sidebar) {
    const githubLink = contact.links?.find((l) => l.id === 'github');
    const linkedinLink = contact.links?.find((l) => l.id === 'linkedin');

    const portraitBox = el('div', { className: 'about-portrait-box' }, [
      profile.avatar?.src
        ? el('img', {
            src: profile.avatar.src,
            alt: profile.avatar.alt || profile.name,
            width: profile.avatar.width || 400,
            height: profile.avatar.height || 399
          })
        : null,
      el('div', { className: 'portrait-caption-name' }, [profile.name]),
      el('div', { className: 'portrait-caption-handle' }, [profile.title]),
      el('dl', { className: 'spec-list spec-list--spaced' }, [
        el('div', { className: 'spec-row' }, [
          el('dt', { className: 'spec-key' }, ['Lieu']),
          el('dd', { className: 'spec-val' }, [contact.location])
        ]),
        el('div', { className: 'spec-row' }, [
          el('dt', { className: 'spec-key' }, ['Statut']),
          el('dd', { className: 'spec-val' }, [profile.status])
        ]),
        githubLink
          ? el('div', { className: 'spec-row' }, [
              el('dt', { className: 'spec-key' }, ['GitHub']),
              el('dd', { className: 'spec-val' }, [externalLink(githubLink.handle, githubLink.url)])
            ])
          : null,
        linkedinLink
          ? el('div', { className: 'spec-row' }, [
              el('dt', { className: 'spec-key' }, ['LinkedIn']),
              el('dd', { className: 'spec-val' }, [externalLink(linkedinLink.handle, linkedinLink.url)])
            ])
          : null
      ])
    ]);

    mount(sidebar, portraitBox);
  }

  const content = document.getElementById('about-content');
  if (!content) return;

  const pillarsNodes = (profile.pillars || []).map((pillar) =>
    el('div', { className: 'pillar-item' }, [
      el('div', { className: 'pillar-code' }, [pillar.code]),
      el('h3', { className: 'pillar-title' }, [pillar.title]),
      el('p', { className: 'pillar-desc' }, [pillar.description])
    ])
  );

  const traitsNodes = (skills.soft || []).map((trait) => el('li', { className: 'trait-row' }, [trait]));

  mount(
    content,
    el('section', { className: 'about-section-block' }, [
      el('h2', { className: 'about-subtitle' }, ['Positionnement professionnel']),
      el('p', { className: 'prose' }, [profile.about]),
      el('p', { className: 'prose' }, [
        `Fort de ${profile.experienceSummary.toLowerCase()}, j'interviens sur la sécurisation des systèmes, la détection d'incidents et l'administration d'infrastructures ouvertes, de la couche réseau jusqu'aux postes de travail.`
      ])
    ]),
    el('section', { className: 'about-section-block' }, [
      el('h2', { className: 'about-subtitle' }, ['Axes techniques']),
      el('div', { className: 'pillars-stack' }, pillarsNodes)
    ]),
    el('section', { className: 'about-section-block' }, [
      el('h2', { className: 'about-subtitle' }, ['Qualités & méthode de travail']),
      el('ul', { className: 'traits-inline' }, traitsNodes)
    ])
  );
}
