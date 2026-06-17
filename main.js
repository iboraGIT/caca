/* ============================================
   TERROIR & CARACTÈRE — Main JavaScript
   ============================================ */

'use strict';

/* --- Utility: Toast notifications --- */
function showToast(message, type = 'default') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.innerHTML = `<span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}
window.showToast = showToast;

/* --- Navigation: Scroll behavior --- */
function initNav() {
  const nav = document.querySelector('.nav');
  if (!nav) return;
  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    nav.classList.toggle('scrolled', scrollY > 50);
    lastScroll = scrollY;
  }, { passive: true });

  // Active link
  const currentPage = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

/* --- Mobile Menu --- */
function initMobileMenu() {
  const hamburger = document.querySelector('.nav__hamburger');
  const mobileNav = document.querySelector('.nav__mobile');
  if (!hamburger || !mobileNav) return;

  hamburger.addEventListener('click', () => {
    const isOpen = mobileNav.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  document.querySelectorAll('.nav__mobile-link').forEach(link => {
    link.addEventListener('click', () => {
      mobileNav.classList.remove('open');
      hamburger.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

/* --- Dark / Light Mode Toggle --- */
function initThemeToggle() {
  const btn = document.querySelector('.nav__theme-btn');
  if (!btn) return;
  const stored = localStorage.getItem('tc_theme') || 'dark';
  document.body.classList.toggle('light-mode', stored === 'light');
  updateThemeIcon(btn, stored);

  btn.addEventListener('click', () => {
    const isLight = document.body.classList.toggle('light-mode');
    const theme = isLight ? 'light' : 'dark';
    localStorage.setItem('tc_theme', theme);
    updateThemeIcon(btn, theme);
  });
}

function updateThemeIcon(btn, theme) {
  btn.innerHTML = theme === 'light'
    ? `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`
    : `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;
  btn.setAttribute('aria-label', theme === 'light' ? 'Passer en mode sombre' : 'Passer en mode clair');
}

/* --- Search Overlay --- */
function initSearchOverlay() {
  const btn = document.querySelector('.nav__search-btn');
  const overlay = document.querySelector('.search-overlay');
  const closeBtn = document.querySelector('.search-overlay__close');
  const input = document.querySelector('.search-overlay__input');
  if (!btn || !overlay) return;

  btn.addEventListener('click', () => {
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => input && input.focus(), 100);
  });

  const closeOverlay = () => {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  };

  if (closeBtn) closeBtn.addEventListener('click', closeOverlay);
  overlay.addEventListener('click', e => { if (e.target === overlay) closeOverlay(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeOverlay(); });

  if (input) {
    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      const resultsEl = document.querySelector('.search-overlay__results');
      if (!resultsEl) return;
      if (!q) { resultsEl.innerHTML = ''; return; }
      const results = window.RECIPES ? window.RECIPES.filter(r =>
        r.title.toLowerCase().includes(q) || r.category.toLowerCase().includes(q) || r.desc.toLowerCase().includes(q)
      ).slice(0, 5) : [];
      if (!results.length) {
        resultsEl.innerHTML = `<p style="color:var(--text-muted);text-align:center;font-size:.9rem;">Aucun résultat pour "${q}"</p>`;
        return;
      }
      resultsEl.innerHTML = results.map(r => `
        <div class="search-result-item" onclick="openRecipeModal(${r.id});closeSearchOverlay();" role="button" tabindex="0">
          <div class="food-img food-img-${(r.id % 10) + 1}" style="width:60px;height:60px;min-height:60px;font-size:1.8rem;border-radius:4px;flex-shrink:0;">${r.emoji}</div>
          <div>
            <h4>${r.title}</h4>
            <p>${r.category} · ${r.time}</p>
          </div>
        </div>`).join('');
    });
  }
}
window.closeSearchOverlay = function() {
  const overlay = document.querySelector('.search-overlay');
  if (overlay) overlay.classList.remove('open');
  document.body.style.overflow = '';
};

/* --- Scroll Reveal --- */
function initScrollReveal() {
  const els = document.querySelectorAll('[data-reveal]');
  if (!els.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  els.forEach(el => observer.observe(el));
}

/* --- Back to Top --- */
function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 500);
  }, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* --- FAQ Accordion --- */
function initFAQ() {
  document.querySelectorAll('.faq-question').forEach(q => {
    q.addEventListener('click', () => {
      const item = q.closest('.faq-item');
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });
}

/* --- Newsletter form --- */
function initNewsletter() {
  document.querySelectorAll('.newsletter-form-el').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      if (input && input.value) {
        showToast('✓ Inscription confirmée. Bienvenue dans la communauté.', 'success');
        input.value = '';
      }
    });
  });
}

/* --- Contact form --- */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    showToast('✓ Message envoyé. Nous vous répondrons sous 48h.', 'success');
    form.reset();
  });
}

/* --- Filters: chip toggle --- */
function initFilters() {
  document.querySelectorAll('.filter-chips').forEach(group => {
    group.querySelectorAll('.filter-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const singleSelect = group.dataset.single !== undefined;
        if (singleSelect) {
          group.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
        }
        chip.classList.toggle('active');
        if (window.filterRecipes) window.filterRecipes();
      });
    });
  });
}

/* --- Sidebar filters --- */
function initSidebarFilters() {
  document.querySelectorAll('.sidebar-filter-item').forEach(item => {
    item.addEventListener('click', () => {
      const parent = item.closest('.sidebar-filter-list');
      parent && parent.querySelectorAll('.sidebar-filter-item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      if (window.filterRecipes) window.filterRecipes();
    });
  });
}

/* --- View toggle (grid / list) --- */
function initViewToggle() {
  document.querySelectorAll('[data-view]').forEach(btn => {
    btn.addEventListener('click', () => {
      const view = btn.dataset.view;
      document.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('active', b.dataset.view === view));
      const grid = document.querySelector('.recipes-grid');
      if (grid) {
        grid.classList.toggle('list-view', view === 'list');
      }
    });
  });
}

/* --- Sort select --- */
function initSortSelect() {
  const sel = document.getElementById('sortSelect');
  if (!sel) return;
  sel.addEventListener('change', () => {
    if (window.sortRecipes) window.sortRecipes(sel.value);
  });
}

/* --- Init all --- */
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initMobileMenu();
  initThemeToggle();
  initSearchOverlay();
  initScrollReveal();
  initBackToTop();
  initFAQ();
  initNewsletter();
  initContactForm();
  initFilters();
  initSidebarFilters();
  initViewToggle();
  initSortSelect();
  if (window.initFavorites) window.initFavorites();
  if (window.initSearch) window.initSearch();
  if (window.renderRecipes) window.renderRecipes();
});
