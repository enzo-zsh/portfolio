import { el, loadJSON, mount, renderError } from '../data-loader.js';
import { initCommon } from '../main.js';

document.addEventListener('DOMContentLoaded', async () => {
  await initCommon();
  const container = document.getElementById('experience-list');

  try {
    const experiences = await loadJSON('data/experience.json');
    renderExperiences(container, experiences);
  } catch (err) {
    renderError(container, err);
  }
});

function renderExperiences(container, experiences) {
  if (!container) return;

  const entries = experiences.map((exp) => {
    const metricsBar =
      Array.isArray(exp.metrics) && exp.metrics.length > 0
        ? el(
            'div',
            { className: 'exp-metrics-bar' },
            exp.metrics.map((metric) => el('span', { className: 'exp-metric' }, [metric]))
          )
        : null;

    const missionsList = el(
      'ul',
      { className: 'exp-missions' },
      (exp.description || []).map((item) => el('li', {}, [item]))
    );

    const envSection =
      Array.isArray(exp.environment) && exp.environment.length > 0
        ? el('div', {}, [
            el('div', { className: 'exp-env-label' }, ['Environnement technique']),
            el(
              'div',
              { className: 'token-list' },
              exp.environment.map((tech) => el('span', { className: 'token' }, [tech]))
            )
          ])
        : null;

    return el('article', { className: 'exp-entry', id: exp.id }, [
      el('div', { className: 'exp-rail' }, [
        el('div', { className: 'exp-badge-row' }, [
          el('span', { className: 'exp-monogram', 'aria-hidden': 'true' }, [exp.initials]),
          el('span', { className: 'exp-period' }, [exp.period])
        ]),
        el('div', { className: 'exp-company-name' }, [exp.company]),
        exp.contract ? el('div', { className: 'exp-contract' }, [`${exp.id} · ${exp.contract}`]) : null
      ]),
      el('div', {}, [
        el('h2', { className: 'exp-body-title' }, [exp.role]),
        metricsBar,
        missionsList,
        envSection
      ])
    ]);
  });

  mount(container, ...entries);
}
