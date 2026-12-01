import { el, externalLink, loadJSON, mount, renderError } from '../data-loader.js';
import { initCommon } from '../main.js';

document.addEventListener('DOMContentLoaded', async () => {
  const common = await initCommon();
  const root = document.getElementById('home-root');

  if (!common) {
    renderError(root, new Error('Impossible de charger profile.json ou contact.json.'));
    return;
  }

  try {
    const [experience, projects] = await Promise.all([
      loadJSON('data/experience.json'),
      loadJSON('data/projects.json')
    ]);

    renderHome(common.profile, common.contact, experience, projects);
  } catch (err) {
    renderError(root, err);
  }
});

function renderHome(profile, contact, experience, projects) {
  renderHero(profile, contact);
  renderPillars(profile.pillars || []);
  renderExperiencePreview(experience);
  renderProjectsPreview(projects);
}

function renderHero(profile, contact) {
  const statusWrap = document.getElementById('hero-status');
  if (statusWrap && profile.status) {
    mount(
      statusWrap,
      el('span', { className: 'status-tag' }, [
        el('span', { className: 'status-dot', 'aria-hidden': 'true' }),
        profile.status
      ])
    );
  }

  const nameEl = document.getElementById('hero-name');
  if (nameEl) nameEl.textContent = profile.name;

  const roleEl = document.getElementById('hero-role');
  if (roleEl) roleEl.textContent = profile.title;

  const introEl = document.getElementById('hero-intro');
  if (introEl) introEl.textContent = profile.about;

  const dossierHead = document.getElementById('dossier-version');
  if (dossierHead && profile.meta?.version) {
    dossierHead.textContent = `REV ${profile.meta.version} · ${profile.meta.updated || ''}`;
  }

  const portraitContainer = document.getElementById('hero-portrait');
  if (portraitContainer && profile.avatar?.src) {
    mount(
      portraitContainer,
      el('div', { className: 'portrait-frame' }, [
        el('img', {
          src: profile.avatar.src,
          alt: profile.avatar.alt || profile.name,
          width: profile.avatar.width || 400,
          height: profile.avatar.height || 399
        })
      ]),
      el('div', {}, [
        el('div', { className: 'portrait-caption-name' }, [profile.name]),
        el('div', { className: 'portrait-caption-handle' }, [`@${profile.handle}`])
      ])
    );
  }

  const specList = document.getElementById('hero-spec-list');
  if (specList) {
    const githubLink = contact.links?.find((l) => l.id === 'github');
    const rows = [
      { key: 'Statut', val: profile.status },
      { key: 'Parcours', val: profile.experienceSummary },
      { key: 'Localisation', val: contact.location },
      {
        key: 'GitHub',
        valNode: githubLink ? externalLink(githubLink.handle, githubLink.url) : null
      },
      {
        key: 'Contact',
        valNode: contact.email
          ? el('a', { className: 'ext-link', href: `mailto:${contact.email}` }, [contact.email])
          : null
      }
    ];

    const specNodes = rows
      .filter((r) => r.val || r.valNode)
      .map((r) =>
        el('div', { className: 'spec-row' }, [
          el('dt', { className: 'spec-key' }, [r.key]),
          el('dd', { className: 'spec-val' }, [r.valNode || r.val])
        ])
      );

    mount(specList, ...specNodes);
  }
}

function renderPillars(pillars) {
  const container = document.getElementById('home-pillars');
  if (!container) return;

  const nodes = pillars.map((p) =>
    el('article', { className: 'pillar-item' }, [
      el('div', { className: 'pillar-code' }, [p.code]),
      el('h3', { className: 'pillar-title' }, [p.title]),
      el('p', { className: 'pillar-desc' }, [p.description])
    ])
  );

  mount(container, ...nodes);
}

function renderExperiencePreview(experiences) {
  const container = document.getElementById('home-experience');
  if (!container) return;

  const nodes = experiences.map((exp) =>
    el('article', { className: 'exp-summary-item' }, [
      el('div', { className: 'exp-summary-meta' }, [
        el('span', {}, [`${exp.initials} · ${exp.contract || ''}`]),
        el('span', {}, [exp.period])
      ]),
      el('h3', { className: 'exp-summary-role' }, [exp.role]),
      el('div', { className: 'exp-summary-company' }, [exp.company]),
      el(
        'ul',
        { className: 'exp-summary-points' },
        (exp.description || []).slice(0, 3).map((item) => el('li', {}, [item]))
      ),
      el('div', { className: 'token-list' }, (exp.environment || []).slice(0, 5).map((t) => el('span', { className: 'token' }, [t])))
    ])
  );

  mount(container, ...nodes);
}

function renderProjectsPreview(projects) {
  const container = document.getElementById('home-projects');
  if (!container) return;

  const featured = projects.filter((p) => p.featured);
  const rows = featured.map((proj) =>
    el('a', { className: 'index-row', href: `projects.html#${proj.id}` }, [
      el('span', { className: 'index-id' }, [proj.id]),
      el('span', { className: 'index-year' }, [proj.year]),
      el('span', { className: 'index-title' }, [proj.title]),
      el('span', { className: 'index-summary' }, [proj.summary]),
      el('span', { className: 'index-action' }, ['Détails →'])
    ])
  );

  mount(container, ...rows);
}
