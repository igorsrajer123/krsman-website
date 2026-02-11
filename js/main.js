(() => {
  const body = document.body;

  const getFocusable = (container) => {
    if (!container) return [];
    return [...container.querySelectorAll('a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])')]
      .filter((el) => {
        const style = window.getComputedStyle(el);
        return !el.hasAttribute('hidden') && style.display !== 'none' && style.visibility !== 'hidden';
      });
  };

  const trapFocus = (container, event) => {
    const focusable = getFocusable(container);
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const menuPanel = document.querySelector('[data-mobile-menu]');
  const menuClose = document.querySelector('[data-menu-close]');
  const menuOverlay = document.querySelector('[data-mobile-overlay]');
  let lastMenuFocus = null;

  const closeMenu = () => {
    if (!menuPanel || !menuOverlay || !menuToggle) return;
    menuPanel.classList.remove('is-open');
    menuPanel.setAttribute('aria-hidden', 'true');
    menuOverlay.classList.remove('is-open');
    menuOverlay.setAttribute('hidden', '');
    body.classList.remove('menu-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    if (lastMenuFocus) {
      lastMenuFocus.focus();
      lastMenuFocus = null;
    }
  };

  const openMenu = () => {
    if (!menuPanel || !menuOverlay || !menuToggle) return;
    lastMenuFocus = document.activeElement;
    menuOverlay.removeAttribute('hidden');
    requestAnimationFrame(() => {
      menuOverlay.classList.add('is-open');
      menuPanel.classList.add('is-open');
    });
    menuPanel.setAttribute('aria-hidden', 'false');
    body.classList.add('menu-open');
    menuToggle.setAttribute('aria-expanded', 'true');
    const first = getFocusable(menuPanel)[0];
    if (first) first.focus();
  };

  if (menuToggle && menuPanel && menuOverlay) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      if (expanded) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    menuClose?.addEventListener('click', closeMenu);
    menuOverlay.addEventListener('click', closeMenu);

    menuPanel.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
  }

  const bookingModal = document.getElementById('booking-modal');
  const modalTriggers = document.querySelectorAll('.open-booking-modal');
  let lastModalFocus = null;

  const closeModal = () => {
    if (!bookingModal) return;
    bookingModal.classList.remove('is-open');
    bookingModal.setAttribute('aria-hidden', 'true');
    body.classList.remove('modal-open');
    if (lastModalFocus) {
      lastModalFocus.focus();
      lastModalFocus = null;
    }
  };

  const openModal = () => {
    if (!bookingModal) return;
    lastModalFocus = document.activeElement;
    bookingModal.classList.add('is-open');
    bookingModal.setAttribute('aria-hidden', 'false');
    body.classList.add('modal-open');
    const first = getFocusable(bookingModal)[0];
    if (first) first.focus();
  };

  modalTriggers.forEach((trigger) => {
    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      openModal();
    });
  });

  if (bookingModal) {
    bookingModal.querySelectorAll('[data-modal-close]').forEach((closeEl) => {
      closeEl.addEventListener('click', closeModal);
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (bookingModal?.classList.contains('is-open')) closeModal();
      if (menuPanel?.classList.contains('is-open')) closeMenu();
    }

    if (event.key === 'Tab') {
      if (bookingModal?.classList.contains('is-open')) {
        trapFocus(bookingModal, event);
      }
      if (menuPanel?.classList.contains('is-open')) {
        trapFocus(menuPanel, event);
      }
    }
  });

  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );

    reveals.forEach((el) => revealObserver.observe(el));
  }

  const onScroll = () => {
    if (header) {
      header.classList.toggle('scrolled', window.scrollY > 8);
    }

    const progressBar = document.getElementById('reading-progress-bar');
    const article = document.querySelector('[data-reading-article]');

    if (progressBar && article) {
      const articleTop = article.getBoundingClientRect().top + window.scrollY;
      const articleHeight = article.offsetHeight;
      const viewport = window.innerHeight;
      const maxScroll = articleTop + articleHeight - viewport;
      const current = Math.min(Math.max(window.scrollY - articleTop, 0), Math.max(maxScroll - articleTop, 1));
      const progress = Math.max(0, Math.min((current / Math.max(maxScroll - articleTop, 1)) * 100, 100));
      progressBar.style.width = `${progress}%`;
    }
  };

  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const accordions = document.querySelectorAll('[data-accordion]');
  accordions.forEach((accordion) => {
    accordion.querySelectorAll('[data-accordion-button]').forEach((button) => {
      button.addEventListener('click', () => {
        const panelId = button.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        if (!panel) return;

        const isOpen = button.getAttribute('aria-expanded') === 'true';
        button.setAttribute('aria-expanded', String(!isOpen));
        panel.classList.toggle('open', !isOpen);
      });
    });
  });

  document.querySelectorAll('form[data-demo-form]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      let success = form.querySelector('.form-success');
      if (!success) {
        success = document.createElement('p');
        success.className = 'form-success';
        form.appendChild(success);
      }
      success.textContent = 'Thanks. Your request was captured locally (demo mode, no backend yet).';
      form.reset();
    });
  });

  const activateByQuery = ({ paramName, linkSelector, panelSelector, defaultId }) => {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get(paramName) || defaultId;

    const links = document.querySelectorAll(linkSelector);
    const panels = document.querySelectorAll(panelSelector);
    if (!links.length || !panels.length) return;

    const hasRequested = [...panels].some((panel) => panel.dataset.id === requested);
    const activeId = hasRequested ? requested : defaultId;

    links.forEach((link) => {
      const isActive = link.dataset.target === activeId;
      link.classList.toggle('active', isActive);
      link.setAttribute('aria-current', isActive ? 'true' : 'false');
      const url = new URL(link.href, window.location.origin);
      url.searchParams.set(paramName, link.dataset.target || '');
      link.href = url.pathname + url.search;
    });

    panels.forEach((panel) => {
      panel.classList.toggle('is-active', panel.dataset.id === activeId);
    });
  };

  activateByQuery({
    paramName: 'course',
    linkSelector: '[data-course-link]',
    panelSelector: '[data-course-panel]',
    defaultId: '3x3-mastery'
  });

  activateByQuery({
    paramName: 'book',
    linkSelector: '[data-book-link]',
    panelSelector: '[data-book-panel]',
    defaultId: 'strength-methodology'
  });
})();

