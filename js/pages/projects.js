import { el, externalLink, loadJSON, mount, renderError } from '../data-loader.js';
import { initCommon } from '../main.js';

document.addEventListener('DOMContentLoaded', async () => {
  await initCommon();
  const container = document.getElementById('projects-list');

  try {
    const projects = await loadJSON('data/projects.json');
    renderProjects(container, projects);
  } catch (err) {
    renderError(container, err);
  }
});

function buildProjectMeta(proj) {
  return el('div', { className: 'project-meta-strip' }, [
    el('span', { className: 'project-id-badge' }, [proj.id]),
    el('span', {}, ['/']),
    el('span', {}, [proj.year]),
    el('span', {}, ['/']),
    el('span', {}, [proj.category])
  ]);
}

function buildTags(tags) {
  if (!Array.isArray(tags) || tags.length === 0) return null;
  return el(
    'div',
    { className: 'token-list' },
    tags.map((tag) => el('span', { className: 'token' }, [tag]))
  );
}

function buildBullets(items) {
  return el(
    'ul',
    { className: 'project-bullets' },
    (items || []).map((line) => el('li', {}, [line]))
  );
}

function buildLinks(links) {
  if (!Array.isArray(links) || links.length === 0) return null;
  return el(
    'div',
    { className: 'project-footer-links' },
    links.map((link) => externalLink(link.label, link.url))
  );
}

function renderArchitectureProject(proj) {
  return el('article', { className: 'project-architecture', id: proj.id }, [
    buildProjectMeta(proj),
    el('h2', { className: 'project-title-lg' }, [proj.title]),
    el('div', { className: 'project-arch-grid' }, [
      el('div', {}, [
        el('p', { className: 'prose' }, [proj.summary]),
        el('div', { className: 'project-tags-wrap' }, [buildTags(proj.tags)])
      ]),
      el('div', {}, [
        el('div', { className: 'exp-env-label' }, ['Spécifications & objectifs']),
        buildBullets(proj.description)
      ])
    ])
  ]);
}

function renderShowcaseProject(proj) {
  return el('article', { className: 'project-showcase', id: proj.id }, [
    el('div', {}, [
      buildProjectMeta(proj),
      el('h2', { className: 'project-title-lg' }, [proj.title]),
      el('p', { className: 'prose project-summary' }, [proj.summary]),
      el('div', { className: 'project-bullets-wrap' }, [buildBullets(proj.description)]),
      el('div', { className: 'project-tags-wrap' }, [buildTags(proj.tags)])
    ]),
    el('div', { className: 'project-links-panel' }, [
      el('div', { className: 'exp-env-label' }, ['Accès & ressources']),
      ...(proj.links || []).map((link) => externalLink(link.label, link.url))
    ])
  ]);
}

function renderStandardEntry(proj, variantClass) {
  return el('article', { className: variantClass, id: proj.id }, [
    el('div', {}, [
      buildProjectMeta(proj),
      el('h2', { className: 'section-title project-entry-title' }, [proj.title]),
      buildBullets(proj.description),
      el('div', { className: 'project-tags-wrap' }, [buildTags(proj.tags)])
    ]),
    buildLinks(proj.links)
  ]);
}

function renderProjects(container, projects) {
  if (!container) return;

  const nodes = [];
  const secondaryGroup = [];

  projects.forEach((proj) => {
    if (proj.layout === 'architecture') {
      nodes.push(renderArchitectureProject(proj));
    } else if (proj.layout === 'showcase') {
      nodes.push(renderShowcaseProject(proj));
    } else {
      const cls = proj.layout === 'compact' ? 'project-compact' : 'project-entry';
      secondaryGroup.push(renderStandardEntry(proj, cls));
    }
  });

  if (secondaryGroup.length > 0) {
    nodes.push(el('div', { className: 'projects-secondary-grid' }, secondaryGroup));
  }

  mount(container, ...nodes);
}
