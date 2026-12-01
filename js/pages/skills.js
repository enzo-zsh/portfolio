import { el, loadJSON, mount, renderError } from '../data-loader.js';
import { initCommon } from '../main.js';

document.addEventListener('DOMContentLoaded', async () => {
  await initCommon();
  const domainsContainer = document.getElementById('skills-domains');
  const softContainer = document.getElementById('skills-soft');

  try {
    const skills = await loadJSON('data/skills.json');
    renderDomains(domainsContainer, skills.domains || []);
    renderSoftSkills(softContainer, skills.soft || []);
  } catch (err) {
    renderError(domainsContainer, err);
  }
});

function renderDomains(container, domains) {
  if (!container) return;

  const rows = domains.map((domain) =>
    el('div', { className: 'skill-domain-row', id: domain.id }, [
      el('div', { className: 'skill-domain-code' }, [domain.id]),
      el('div', {}, [
        el('h2', { className: 'skill-domain-name' }, [domain.name]),
        domain.summary ? el('p', { className: 'skill-domain-summary' }, [domain.summary]) : null
      ]),
      el(
        'ul',
        { className: 'skill-items-list' },
        (domain.items || []).map((item) => el('li', { className: 'skill-item' }, [item]))
      )
    ])
  );

  mount(container, ...rows);
}

function renderSoftSkills(container, softSkills) {
  if (!container) return;

  const items = softSkills.map((item) => el('li', { className: 'soft-item' }, [item]));
  mount(container, ...items);
}
