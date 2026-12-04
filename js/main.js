/**
 * Sakthi Niranjana S - Portfolio Script
 * Accessible navigation drawer, theme toggling, non-zero counters, filters, and native dialog showreel
 */

(function () {
  'use strict';

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const prefersReducedMotion = () => reducedMotionQuery.matches;

  // 1. Color Scheme Management (Dark / Light)
  const initTheme = () => {
    let savedTheme = 'light';
    try {
      savedTheme = localStorage.getItem('color-scheme') || 'light';
    } catch (e) {}

    document.documentElement.setAttribute('color-scheme', savedTheme);
    updateThemeButtons(savedTheme);

    const themeToggleButtons = document.querySelectorAll('.mxd-color-switcher');
    themeToggleButtons.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const currentTheme = document.documentElement.getAttribute('color-scheme') || 'light';
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('color-scheme', newTheme);
        try {
          localStorage.setItem('color-scheme', newTheme);
        } catch (err) {}
        updateThemeButtons(newTheme);
      });
    });
  };

  const updateThemeButtons = (theme) => {
    const buttons = document.querySelectorAll('.mxd-color-switcher');
    buttons.forEach((btn) => {
      btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      btn.setAttribute(
        'aria-label',
        theme === 'dark' ? 'Switch to light color theme' : 'Switch to dark color theme'
      );
      const icon = btn.querySelector('i');
      if (icon) {
        icon.className = theme === 'dark' ? 'ph-bold ph-sun' : 'ph-bold ph-moon';
      }
    });
  };

  // 2. Fullscreen Menu Drawer with inert background & focus management
  const initNavigation = () => {
    const getElements = () => ({
      menuWrap: document.querySelector('.mxd-menu__wrapper'),
      navWrap: document.querySelector('.mxd-nav__wrap'),
      hamburger: document.querySelector('.mxd-nav__hamburger'),
      main: document.getElementById('mxd-page-content'),
      footer: document.getElementById('mxd-footer')
    });

    const syncDrawerState = (isOpen, restoreFocus) => {
      const { menuWrap, navWrap, hamburger, main, footer } = getElements();
      document.body.classList.toggle('nav-open', isOpen);

      if (hamburger) {
        hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        hamburger.setAttribute(
          'aria-label',
          isOpen ? 'Close navigation menu' : 'Open navigation menu'
        );
      }

      if (menuWrap) {
        menuWrap.classList.toggle('active_menu', isOpen);
        menuWrap.style.display = 'block';
        menuWrap.style.opacity = isOpen ? '1' : '0';
        menuWrap.style.visibility = isOpen ? 'visible' : 'hidden';
        menuWrap.style.pointerEvents = isOpen ? 'auto' : 'none';
        if (isOpen) {
          menuWrap.removeAttribute('inert');
        } else {
          menuWrap.setAttribute('inert', '');
        }
      }

      if (navWrap) {
        navWrap.classList.toggle('active_menu', isOpen);
        navWrap.style.pointerEvents = isOpen ? 'auto' : 'none';
        navWrap.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
        if (isOpen) {
          navWrap.removeAttribute('inert');
        } else {
          navWrap.setAttribute('inert', '');
        }
      }

      [main, footer].forEach((region) => {
        if (!region) return;
        if (isOpen) {
          region.setAttribute('inert', '');
        } else {
          region.removeAttribute('inert');
        }
      });

      if (isOpen && menuWrap) {
        const firstLink = menuWrap.querySelector('.main-menu__link');
        if (firstLink) {
          requestAnimationFrame(() => firstLink.focus());
        }
      } else if (!isOpen && restoreFocus && hamburger) {
        hamburger.focus();
      }
    };

    // Ensure drawer starts inert when closed
    const { menuWrap, navWrap } = getElements();
    if (!document.body.classList.contains('nav-open')) {
      if (menuWrap) menuWrap.setAttribute('inert', '');
      if (navWrap) {
        navWrap.setAttribute('inert', '');
        navWrap.setAttribute('aria-hidden', 'true');
      }
    }

    window.togglePortfolioMenu = (e) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      const isOpen = document.body.classList.contains('nav-open');
      syncDrawerState(!isOpen, isOpen);
    };

    document.addEventListener('click', (e) => {
      const hamburger = e.target.closest('.mxd-nav__hamburger');
      if (hamburger) {
        e.preventDefault();
        e.stopPropagation();
        const isOpen = document.body.classList.contains('nav-open');
        syncDrawerState(!isOpen, isOpen);
        return;
      }

      if (e.target.classList.contains('mxd-menu__base')) {
        syncDrawerState(false, true);
        return;
      }

      const menuLink = e.target.closest('.mxd-menu__wrapper a, .mxd-header__nav a');
      if (menuLink && document.body.classList.contains('nav-open')) {
        syncDrawerState(false, false);
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && document.body.classList.contains('nav-open')) {
        syncDrawerState(false, true);
      }
    });
  };

  // 3. Header Scroll State & Back-to-Top Button
  const initScrollEvents = () => {
    const header = document.getElementById('header');
    const toTopBtn = document.getElementById('to-top');

    const onScroll = () => {
      const scrollPos = window.scrollY;
      if (header) {
        header.classList.toggle('scrolled', scrollPos > 40);
      }
      if (toTopBtn) {
        const visible = scrollPos > 400;
        toTopBtn.style.opacity = visible ? '1' : '0';
        toTopBtn.style.visibility = visible ? 'visible' : 'hidden';
        toTopBtn.style.pointerEvents = visible ? 'auto' : 'none';
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (toTopBtn) {
      toTopBtn.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion() ? 'auto' : 'smooth'
        });
      });
    }
  };

  // 4. Verified Stat Counters (Always display verified final values immediately & to assistive tech)
  const initCounters = () => {
    const counters = document.querySelectorAll('.mxd-stats-number .counter-value, .mxd-stats-number span[data-target]');
    if (!counters.length) return;

    counters.forEach((el) => {
      const target = parseInt(el.getAttribute('data-target') || el.textContent, 10);
      if (isNaN(target) || target <= 0) return;
      el.setAttribute('data-target', String(target));
      el.textContent = String(target);
      el.setAttribute('aria-label', el.closest('.mxd-stats-number')?.textContent?.trim() || String(target));
    });
  };

  // 5. Hover Reveal Image Follower (pointer devices, respects reduced motion)
  const initHoverReveal = () => {
    if (prefersReducedMotion()) return;
    const revealItems = document.querySelectorAll('.hover-reveal__item');
    revealItems.forEach((item) => {
      const content = item.querySelector('.hover-reveal__content');
      if (!content) return;

      item.addEventListener('mouseenter', () => {
        content.style.opacity = '1';
      });

      item.addEventListener('mouseleave', () => {
        content.style.opacity = '0';
      });

      item.addEventListener('mousemove', (e) => {
        content.style.left = `${e.clientX + 30}px`;
        content.style.top = `${e.clientY - 40}px`;
        content.style.transform = 'translate(-20%, -50%)';
      });
    });
  };

  // 6. Portfolio Filter (Works page) with aria-pressed & live status announcement
  const initPortfolioFilter = () => {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectItems = document.querySelectorAll('.portfolio-filter-item');
    const statusEl = document.getElementById('archive-filter-status');

    if (!filterBtns.length || !projectItems.length) return;

    const applyFilter = (btn) => {
      filterBtns.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });

      const filterVal = btn.getAttribute('data-filter') || 'all';
      let visibleCount = 0;

      projectItems.forEach((item) => {
        const cat = item.getAttribute('data-category') || '';
        const matches = filterVal === 'all' || cat.split(/\s+/).includes(filterVal);
        if (matches) {
          visibleCount += 1;
          item.hidden = false;
          item.style.display = '';
          if (prefersReducedMotion()) {
            item.style.opacity = '1';
          } else {
            item.style.opacity = '0';
            requestAnimationFrame(() => {
              item.style.transition = 'opacity 0.25s ease';
              item.style.opacity = '1';
            });
          }
        } else {
          item.hidden = true;
          item.style.display = 'none';
        }
      });

      if (statusEl) {
        const label = btn.textContent.replace(/\s*\(\d+\)\s*$/, '').trim();
        statusEl.textContent =
          filterVal === 'all'
            ? `Showing ${visibleCount} curated projects.`
            : `Showing ${visibleCount} projects in ${label}.`;
      }
    };

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        applyFilter(btn);
      });
    });
  };

  const initApp = () => {
    initTheme();
    initNavigation();
    initScrollEvents();
    initCounters();
    initPortfolioFilter();
    document.body.classList.add('page-loaded');
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})();
