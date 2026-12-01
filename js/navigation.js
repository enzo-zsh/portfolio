/**
 * Navigation multi-pages, menu mobile accessible et bascule de thème.
 */

export function initNavigation() {
  initActiveNavLink();
  initMobileMenu();
  initThemeToggle();
}

function initActiveNavLink() {
  const currentFile = window.location.pathname.split('/').pop() || 'index.html';
  const links = document.querySelectorAll('.nav-link');

  links.forEach((link) => {
    const href = link.getAttribute('href') || '';
    const isMatch = href === currentFile || (currentFile === '' && href === 'index.html');
    if (isMatch) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

function initMobileMenu() {
  const toggle = document.getElementById('menu-toggle');
  const nav = document.getElementById('primary-nav');
  if (!toggle || !nav) return;

  const setOpen = (open) => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Fermer' : 'Menu';
  };

  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    setOpen(!isOpen);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });
}

function initThemeToggle() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;

  const labelEl = btn.querySelector('[data-theme-label]');

  const syncLabel = (theme) => {
    const nextLabel = theme === 'dark' ? 'Thème : Sombre' : 'Thème : Clair';
    btn.setAttribute('aria-pressed', String(theme === 'dark'));
    if (labelEl) {
      labelEl.textContent = nextLabel;
    }
  };

  const current = document.documentElement.getAttribute('data-theme') || 'light';
  syncLabel(current);

  btn.addEventListener('click', () => {
    const active = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    const next = active === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('portfolio-theme', next);
    } catch {
      // Stockage local indisponible en navigation restreinte
    }
    syncLabel(next);
  });
}
