import { el, loadJSON, mount, renderError } from '../data-loader.js';
import { initCommon } from '../main.js';

document.addEventListener('DOMContentLoaded', async () => {
  await initCommon();
  const container = document.getElementById('education-list');

  try {
    const education = await loadJSON('data/education.json');
    renderEducation(container, education);
  } catch (err) {
    renderError(container, err);
  }
});

function renderEducation(container, education) {
  if (!container) return;

  const rows = education.map((edu) =>
    el('article', { className: 'edu-row', id: edu.id }, [
      el('div', { className: 'edu-period' }, [edu.period]),
      el('div', { className: 'edu-level' }, [edu.level || edu.id]),
      el('h2', { className: 'edu-degree' }, [edu.degree]),
      el('div', { className: 'edu-school' }, [edu.school])
    ])
  );

  mount(container, ...rows);
}
