/* ═══════════════════════════════════════════════════════
   PORTFOLIO — main.js
   Smooth scroll, dark mode, scroll animations, form handling
   ═══════════════════════════════════════════════════════ */

(function () {
  'use strict';

  // ──────────────────────────────────────
  // DOM References
  // ──────────────────────────────────────
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  const navbar = $('.navbar');
  const navLinks = $('.nav-links');
  const navOverlay = $('.nav-overlay');
  const hamburger = $('.nav-hamburger');
  const themeToggle = $('.theme-toggle');
  const scrollTopBtn = $('.scroll-top');
  const contactForm = $('#contact-form');
  const formStatus = $('.form-status');

  // ──────────────────────────────────────
  // Theme (Dark / Light)
  // ──────────────────────────────────────
  const THEME_KEY = 'portfolio-theme';

  function getPreferredTheme() {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored) return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
  }

  applyTheme(getPreferredTheme());

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  // Sync with OS preference changes
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!localStorage.getItem(THEME_KEY)) {
      applyTheme(e.matches ? 'dark' : 'light');
    }
  });

  // ──────────────────────────────────────
  // Mobile Navigation
  // ──────────────────────────────────────
  function toggleMenu(open) {
    const isOpen = typeof open === 'boolean' ? open : !navLinks.classList.contains('open');
    navLinks.classList.toggle('open', isOpen);
    navOverlay.classList.toggle('open', isOpen);
    hamburger.classList.toggle('open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  if (hamburger) {
    hamburger.addEventListener('click', () => toggleMenu());
  }

  if (navOverlay) {
    navOverlay.addEventListener('click', () => toggleMenu(false));
  }

  // Close menu on nav link click (mobile)
  $$('.nav-links a').forEach((link) => {
    link.addEventListener('click', () => {
      if (window.innerWidth <= 768) {
        toggleMenu(false);
      }
    });
  });

  // ──────────────────────────────────────
  // Navbar Scroll Behaviour
  // ──────────────────────────────────────
  let lastScroll = 0;
  const SCROLL_THRESHOLD = 10;

  function onScroll() {
    const scrollY = window.scrollY;

    // Scrolled state (add border)
    navbar.classList.toggle('scrolled', scrollY > SCROLL_THRESHOLD);

    // Scroll-to-top button
    if (scrollTopBtn) {
      scrollTopBtn.classList.toggle('visible', scrollY > 500);
    }

    lastScroll = scrollY;
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // initial check

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ──────────────────────────────────────
  // Active Nav Link Tracking
  // ──────────────────────────────────────
  const sections = $$('section[id]');
  const navAnchors = $$('.nav-links a[href^="#"]');

  function updateActiveNav() {
    const scrollPos = window.scrollY + 120;

    let currentId = '';
    sections.forEach((section) => {
      if (section.offsetTop <= scrollPos) {
        currentId = section.id;
      }
    });

    navAnchors.forEach((a) => {
      a.classList.toggle('active', a.getAttribute('href') === `#${currentId}`);
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();

  // ──────────────────────────────────────
  // Scroll Reveal Animations
  // ──────────────────────────────────────
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  $$('.reveal').forEach((el) => revealObserver.observe(el));

  // ──────────────────────────────────────
  // Counter Animation (Achievements)
  // ──────────────────────────────────────
  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-count'), 10);
    const suffix = el.getAttribute('data-suffix') || '';
    const duration = 1800;
    const startTime = performance.now();

    function update(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out-quart
      const eased = 1 - Math.pow(1 - progress, 4);
      const current = Math.round(eased * target);
      el.textContent = current + suffix;

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }

    requestAnimationFrame(update);
  }

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  $$('[data-count]').forEach((el) => counterObserver.observe(el));

  // ──────────────────────────────────────
  // Contact Form Validation
  // ──────────────────────────────────────
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = $('#form-name').value.trim();
      const email = $('#form-email').value.trim();
      const subject = $('#form-subject').value.trim();
      const message = $('#form-message').value.trim();

      // Basic validation
      if (!name || !email || !subject || !message) {
        showFormStatus('Please fill in all fields.', 'error');
        return;
      }

      if (!isValidEmail(email)) {
        showFormStatus('Please enter a valid email address.', 'error');
        return;
      }

      // Simulate submission (replace with real endpoint)
      showFormStatus('Thank you! Your message has been sent successfully.', 'success');
      contactForm.reset();

      // Clear status after 5s
      setTimeout(() => {
        if (formStatus) {
          formStatus.className = 'form-status';
          formStatus.style.display = 'none';
        }
      }, 5000);
    });
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function showFormStatus(message, type) {
    if (!formStatus) return;
    formStatus.textContent = message;
    formStatus.className = `form-status ${type}`;
    formStatus.style.display = 'block';
  }

  // ──────────────────────────────────────
  // Smooth scroll for anchor links
  // ──────────────────────────────────────
  $$('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;

      const targetEl = $(targetId);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
})();
