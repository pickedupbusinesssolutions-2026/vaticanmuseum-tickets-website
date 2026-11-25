/**
 * RomeTickets - Main JavaScript
 * Handles: Nav toggle, FAQ accordion, Sticky bar, Scroll-to-top, Newsletter, Animations
 */

(function () {
  'use strict';

  /* =====================================================
     MOBILE NAV TOGGLE & ACCORDION DROPDOWNS
  ===================================================== */
  const navToggle = document.getElementById('navToggle');
  const mobileNav = document.getElementById('mobileNav');

  if (navToggle && mobileNav) {
    const mobileNavGroups = mobileNav.querySelectorAll('.mobile-nav-group');

    const resetMobileAccordions = () => {
      mobileNavGroups.forEach((g) => {
        g.classList.remove('open');
        const t = g.querySelector('strong');
        if (t) t.setAttribute('aria-expanded', 'false');
      });
    };

    navToggle.addEventListener('click', () => {
      const isOpen = mobileNav.classList.toggle('open');
      navToggle.classList.toggle('active', isOpen);
      navToggle.setAttribute('aria-expanded', isOpen);
      // Prevent body scroll when mobile nav is open
      document.body.style.overflow = isOpen ? 'hidden' : '';
      if (!isOpen) {
        resetMobileAccordions();
      }
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!navToggle.contains(e.target) && !mobileNav.contains(e.target)) {
        if (mobileNav.classList.contains('open')) {
          mobileNav.classList.remove('open');
          navToggle.classList.remove('active');
          navToggle.setAttribute('aria-expanded', 'false');
          document.body.style.overflow = '';
          resetMobileAccordions();
        }
      }
    });

    // Close on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileNav.classList.contains('open')) {
        mobileNav.classList.remove('open');
        navToggle.classList.remove('active');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        resetMobileAccordions();
      }
    });

    // Close mobile nav when clicking any link inside it
    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        navToggle.classList.remove('active');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        resetMobileAccordions();
      });
    });

    // Accordion Dropdowns for each category
    mobileNavGroups.forEach((group) => {
      const trigger = group.querySelector('strong');
      if (!trigger) return;

      trigger.setAttribute('role', 'button');
      trigger.setAttribute('tabindex', '0');
      trigger.setAttribute('aria-expanded', 'false');

      const toggleAccordion = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const isOpen = group.classList.contains('open');

        // Close all other groups so not all menus are open at the same time
        mobileNavGroups.forEach((otherGroup) => {
          if (otherGroup !== group) {
            otherGroup.classList.remove('open');
            const otherTrigger = otherGroup.querySelector('strong');
            if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
          }
        });

        // Toggle the clicked group
        if (isOpen) {
          group.classList.remove('open');
          trigger.setAttribute('aria-expanded', 'false');
        } else {
          group.classList.add('open');
          trigger.setAttribute('aria-expanded', 'true');
        }
      };

      trigger.addEventListener('click', toggleAccordion);
      trigger.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          toggleAccordion(e);
        }
      });
    });
  }

  /* =====================================================
     FAQ ACCORDION
  ===================================================== */
  window.toggleFaq = function (btn) {
    const item = btn.closest('.faq-item');
    const isOpen = item.classList.contains('open');
    const icon = btn.querySelector('.faq-icon');

    // Close all other open FAQs
    document.querySelectorAll('.faq-item.open').forEach(openItem => {
      if (openItem !== item) {
        openItem.classList.remove('open');
        openItem.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
      }
    });

    // Toggle current
    item.classList.toggle('open', !isOpen);
    btn.setAttribute('aria-expanded', !isOpen);
  };

  /* =====================================================
     SCROLL-TO-TOP BUTTON
  ===================================================== */
  const scrollTopBtn = document.getElementById('scrollTop');
  const stickyBook = document.querySelector('.sticky-book');

  const handleScroll = () => {
    const scrollY = window.scrollY;

    // Show scroll-to-top after 400px
    if (scrollTopBtn) {
      scrollTopBtn.classList.toggle('visible', scrollY > 400);
    }

    // Show sticky booking bar after 600px (on attraction/ticket pages)
    if (stickyBook) {
      stickyBook.classList.toggle('visible', scrollY > 600);
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });

  /* =====================================================
     NEWSLETTER FORM
  ===================================================== */
  window.handleNewsletter = function (e) {
    e.preventDefault();
    const email = document.getElementById('newsletter-email');
    const btn = e.target.querySelector('button');

    if (!email || !email.value) return;

    // Simulate submission
    btn.textContent = '✓ You\'re in!';
    btn.style.background = '#27ae60';
    btn.style.color = 'white';
    btn.disabled = true;
    email.value = '';

    setTimeout(() => {
      btn.textContent = 'Get Free Tips';
      btn.style.background = '';
      btn.style.color = '';
      btn.disabled = false;
    }, 4000);
  };

  /* =====================================================
     INTERSECTION OBSERVER - SCROLL ANIMATIONS
  ===================================================== */
  const observeElements = () => {
    const animStyle = document.createElement('style');
    animStyle.textContent = `
      .anim-item {
        opacity: 0;
        transform: translateY(24px);
        transition: opacity 0.5s ease, transform 0.5s ease;
      }
      .anim-item.visible {
        opacity: 1;
        transform: translateY(0);
      }
    `;
    document.head.appendChild(animStyle);

    const targets = document.querySelectorAll(
      '.ticket-card, .guide-card, .know-item, .attraction-card, .stat-item, .review-chip'
    );

    targets.forEach(el => el.classList.add('anim-item'));

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // Stagger the animation with delay
          setTimeout(() => {
            entry.target.classList.add('visible');
          }, (i % 3) * 80);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    targets.forEach(el => observer.observe(el));
  };

  /* =====================================================
     ACTIVE NAV LINK HIGHLIGHTING
  ===================================================== */
  const highlightActiveNav = () => {
    const path = window.location.pathname;
    document.querySelectorAll('.main-nav a, .mobile-nav a').forEach(link => {
      const href = link.getAttribute('href');
      if (href && path.includes(href) && href !== '/') {
        link.style.color = 'var(--color-red)';
      }
    });
  };

  /* =====================================================
     SMOOTH ANCHOR SCROLLING
  ===================================================== */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const offset = 80; // header height
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* =====================================================
     TICKET CARD AFFILIATE LINK TRACKING
  ===================================================== */
  const trackAffiliateClick = (btn) => {
    const card = btn.closest('[id]');
    const id = card ? card.id : 'unknown';
    // In production: send to analytics (GA4, etc.)
    console.log(`[Affiliate Click] → ${id}`);
  };

  document.querySelectorAll('.btn-primary, .btn-secondary').forEach(btn => {
    btn.addEventListener('click', () => trackAffiliateClick(btn));
  });

  /* =====================================================
     STATS COUNTER ANIMATION
  ===================================================== */
  const animateCounters = () => {
    const counters = document.querySelectorAll('.stat-value');
    counters.forEach(counter => {
      const em = counter.querySelector('em');
      const suffix = em ? em.textContent : '';

      // Extract the main number text excluding any suffix in <em>
      const textNode = Array.from(counter.childNodes).find(node => node.nodeType === Node.TEXT_NODE);
      const text = textNode ? textNode.textContent.trim() : (counter.textContent || '').replace(suffix, '').trim();
      const num = parseFloat(text.replace(/[^0-9.]/g, ''));
      if (isNaN(num)) return;

      const prefix = text.replace(/[0-9.]+.*/, '');
      const isDecimal = text.includes('.');

      let start = 0;
      const duration = 1500;
      const step = num / (duration / 16);

      const update = () => {
        start = Math.min(start + step, num);
        const display = isDecimal ? start.toFixed(1) : Math.floor(start);
        counter.innerHTML = `${prefix}${display}<em>${suffix}</em>`;
        if (start < num) requestAnimationFrame(update);
      };

      const obs = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) { update(); obs.disconnect(); }
      }, { threshold: 0.5 });
      obs.observe(counter);
    });
  };

  /* =====================================================
     REVIEWS SCROLL AUTO-PLAY
  ===================================================== */
  const autoScrollReviews = () => {
    const scrollEl = document.querySelector('.reviews-scroll');
    if (!scrollEl) return;

    let isPaused = false;
    scrollEl.addEventListener('mouseenter', () => isPaused = true);
    scrollEl.addEventListener('mouseleave', () => isPaused = false);
    scrollEl.addEventListener('touchstart', () => isPaused = true, { passive: true });

    setInterval(() => {
      if (isPaused) return;
      if (scrollEl.scrollLeft + scrollEl.clientWidth >= scrollEl.scrollWidth - 10) {
        scrollEl.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        scrollEl.scrollBy({ left: 280, behavior: 'smooth' });
      }
    }, 3000);
  };

  /* =====================================================
     HEADER SHADOW ON SCROLL
  ===================================================== */
  const header = document.querySelector('.site-header');
  if (header) {
    window.addEventListener('scroll', () => {
      header.style.boxShadow = window.scrollY > 10
        ? '0 4px 20px rgba(0,0,0,0.10)'
        : '0 2px 12px rgba(0,0,0,0.06)';
    }, { passive: true });
  }

  /* =====================================================
     DESKTOP NAV DROPDOWN CONTROLLER (Hover-Intent & Anti-Stuck)
  ===================================================== */
  const initNavDropdowns = () => {
    const navItems = document.querySelectorAll('.main-nav .nav-item, .site-nav .nav-item');
    if (!navItems.length) return;

    let activeItem = null;
    let openTimer = null;
    let closeTimer = null;

    const closeAll = () => {
      clearTimeout(openTimer);
      clearTimeout(closeTimer);
      navItems.forEach(item => {
        item.classList.remove('is-open');
        item.classList.add('menu-force-closed');
      });
      activeItem = null;
      // Re-enable normal hover state after a short delay
      setTimeout(() => {
        navItems.forEach(item => item.classList.remove('menu-force-closed'));
      }, 80);
    };

    const openDropdown = (item) => {
      clearTimeout(closeTimer);
      if (activeItem && activeItem !== item) {
        activeItem.classList.remove('is-open');
        activeItem.classList.add('menu-force-closed');
      }
      activeItem = item;
      item.classList.remove('menu-force-closed');
      item.classList.add('is-open');
    };

    const scheduleOpen = (item) => {
      clearTimeout(closeTimer);
      clearTimeout(openTimer);
      // 120ms hover intent: ignores accidental cursor crossing
      openTimer = setTimeout(() => {
        openDropdown(item);
      }, 120);
    };

    const scheduleClose = (item) => {
      clearTimeout(openTimer);
      clearTimeout(closeTimer);
      // 180ms grace exit window
      closeTimer = setTimeout(() => {
        if (activeItem === item) {
          item.classList.remove('is-open');
          activeItem = null;
        }
      }, 180);
    };

    navItems.forEach(item => {
      const dropdown = item.querySelector('.dropdown');
      if (!dropdown) return;

      item.addEventListener('mouseenter', () => scheduleOpen(item));
      item.addEventListener('mouseleave', () => scheduleClose(item));

      // Close when clicking a link inside dropdown
      dropdown.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => closeAll());
      });
    });

    // Close immediately on page scroll so sticky headers never cover reading area
    window.addEventListener('scroll', () => {
      if (activeItem) closeAll();
    }, { passive: true });

    // Close immediately when clicking outside
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.main-nav')) {
        closeAll();
      }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAll();
    });
  };

  /* =====================================================
     TICKET FILTER TABS
  ===================================================== */
  const initTicketFilters = () => {
    const filterBars = document.querySelectorAll('.ticket-filters-bar');
    if (!filterBars.length) return;

    filterBars.forEach(bar => {
      const buttons = bar.querySelectorAll('.t-filter');
      const section = bar.closest('section') || document;
      const grid = section.querySelector('#ticketsGrid') || section.querySelector('.cards-grid-3');
      if (!grid) return;

      const cards = grid.querySelectorAll('.listing-card, .ticket-card');

      buttons.forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          buttons.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');

          const filter = btn.getAttribute('data-filter');

          cards.forEach(card => {
            const category = card.getAttribute('data-category');
            if (filter === 'all' || category === filter) {
              card.classList.remove('hidden');
              card.style.display = 'flex';
              card.style.animation = 'fadeIn 0.35s ease';
            } else {
              card.classList.add('hidden');
              card.style.display = 'none';
            }
          });
        });
      });
    });
  };

  /* =====================================================
     EXTERNAL LINKS (OPEN IN NEW TAB ONLY)
  ===================================================== */
  const initExternalLinks = () => {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a');
      if (!link) return;
      const href = link.getAttribute('href');
      if (!href) return;

      // Check if link is external (starts with http/https)
      if (/^https?:\/\//i.test(href)) {
        try {
          const url = new URL(href, window.location.href);
          if (url.origin !== window.location.origin) {
            // External link: ensure it opens in a new tab without leaving current site
            link.setAttribute('target', '_blank');
            const currentRel = link.getAttribute('rel') || '';
            if (!currentRel.includes('noopener')) {
              link.setAttribute('rel', currentRel ? `${currentRel} noopener` : 'noopener');
            }
          }
        } catch (err) {}
      }
    }, { capture: true });
  };

  /* =====================================================
     WEBMCP (WEB MODEL CONTEXT PROTOCOL) TOOLS FOR AGENTS
  ===================================================== */
  const initWebMCP = () => {
    if (typeof navigator === 'undefined') return;
    if (!navigator.modelContext) {
      navigator.modelContext = {
        tools: [],
        registerTool: function(tool) {
          this.tools.push(tool);
          return tool;
        }
      };
    }
    if (typeof navigator.modelContext.registerTool === 'function') {
      navigator.modelContext.registerTool({
        name: "searchVaticanTours",
        description: "Search tickets, guided tours, and passes for the Vatican Museums, Sistine Chapel, and Rome attractions.",
        inputSchema: {
          type: "object",
          properties: {
            category: {
              type: "string",
              description: "Tour category (e.g., 'entry-tickets', 'guided-tours', 'sistine-chapel', 'st-peters-basilica', 'early-access', 'combo')",
              enum: ["entry-tickets", "guided-tours", "sistine-chapel", "st-peters-basilica", "early-access", "combo", "papal-audience"]
            }
          }
        },
        execute: async function() {
          return {
            status: "success",
            items: [
              { title: "Vatican Fast-Track Entry Ticket", price: 31, currency: "EUR", url: "https://vaticanmuseum-tickets.co/tours/entry-ticket/" },
              { title: "Vatican Guided Tour with Sistine Chapel", price: 49, currency: "EUR", url: "https://vaticanmuseum-tickets.co/tours/guided-tour/" },
              { title: "Early Morning VIP Vatican Tour", price: 79, currency: "EUR", url: "https://vaticanmuseum-tickets.co/tours/early-morning-tour/" },
              { title: "St. Peter's Basilica & Dome Climb", price: 39, currency: "EUR", url: "https://vaticanmuseum-tickets.co/tours/st-peters-basilica-tickets/" },
              { title: "Vatican & Colosseum Combo Pass", price: 89, currency: "EUR", url: "https://vaticanmuseum-tickets.co/tours/vatican-and-colosseum-combo/" }
            ]
          };
        }
      });

      navigator.modelContext.registerTool({
        name: "getVaticanVisitingInfo",
        description: "Retrieve practical visiting information: opening hours, dress code, and entrance details.",
        inputSchema: {
          type: "object",
          properties: {
            topic: {
              type: "string",
              description: "Topic: 'hours', 'dress-code', 'entrance', 'accessibility', 'best-time'",
              enum: ["hours", "dress-code", "entrance", "accessibility", "best-time"]
            }
          }
        },
        execute: async function(args) {
          var data = {
            hours: "Open Monday to Saturday 8:00 AM - 7:00 PM (Final entry 5:00 PM). Closed Sundays except last Sunday of month.",
            dressCode: "Shoulders and knees must be covered. No sleeveless tops, short shorts, or hats.",
            entrance: "Main entrance is at Viale Vaticano, 00165 Roma RM. Nearest metro: Ottaviano (Line A).",
            accessibility: "Free entry for disabled visitors (>74% disability) and one companion.",
            bestTime: "Early morning at 8:00 AM or late afternoon after 3:00 PM."
          };
          var t = (args && args.topic) || "hours";
          return { status: "success", topic: t, details: data[t] || data };
        }
      });
    }
  };

  /* =====================================================
     SITE SEARCH (header box + /search/ results page)
     Index: /search-index.json, built by tools/build_search_index.py
  ===================================================== */
  const MAIN_SCRIPT_SRC = (document.currentScript && document.currentScript.src) || '';
  const SITE_ROOT = MAIN_SCRIPT_SRC
    ? new URL('../', MAIN_SCRIPT_SRC.split('?')[0]).href
    : location.origin + '/';
  const SEARCH_PAGE = SITE_ROOT + 'search/';
  let searchIndexPromise = null;

  function loadSearchIndex() {
    if (!searchIndexPromise) {
      searchIndexPromise = fetch(SITE_ROOT + 'search-index.json?v=1')
        .then((r) => { if (!r.ok) throw new Error('index ' + r.status); return r.json(); })
        .then((items) => items.map((it) => Object.assign(it, {
          _t: normalize(it.t), _d: normalize(it.d), _h: normalize(it.h), _b: normalize(it.b), _s: normalize(it.s),
        })))
        .catch((err) => { searchIndexPromise = null; throw err; });
    }
    return searchIndexPromise;
  }

  function normalize(s) {
    return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’‘]/g, "'");
  }

  function escapeHtml(s) {
    return (s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function escapeRegExp(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function queryTerms(q) {
    return normalize(q).split(/[^a-z0-9']+/).map((t) => t.replace(/^'+|'+$/g, '')).filter((t) => t.length > 1 || /\d/.test(t));
  }

  function searchArticles(items, q) {
    const terms = queryTerms(q);
    if (!terms.length) return [];
    const phrase = normalize(q).trim();
    const results = [];
    items.forEach((it) => {
      let score = 0;
      for (const term of terms) {
        const wordStart = new RegExp('(^|[^a-z0-9])' + escapeRegExp(term));
        let s = 0;
        if (it._t.includes(term)) s += wordStart.test(it._t) ? 14 : 8;
        if (it._h.includes(term)) s += 5;
        if (it._d.includes(term)) s += 4;
        if (it._s.includes(term)) s += 3;
        if (it._b.includes(term)) s += 1;
        if (!s) return; // every word must match somewhere
        score += s;
      }
      if (terms.length > 1 && it._t.includes(phrase)) score += 20;
      results.push({ item: it, score });
    });
    return results.sort((a, b) => b.score - a.score || a.item.t.length - b.item.t.length).map((r) => r.item);
  }

  function highlight(text, q) {
    const terms = queryTerms(q).sort((a, b) => b.length - a.length);
    if (!terms.length) return escapeHtml(text);
    const re = new RegExp('(' + terms.map(escapeRegExp).join('|') + ')', 'gi');
    // split() with a capture group puts matches at odd indexes
    return (text || '').split(re).map((part, i) => (i % 2 ? '<mark>' + escapeHtml(part) + '</mark>' : escapeHtml(part))).join('');
  }

  function snippet(it) {
    const text = it.d || it.b || '';
    return text.length > 170 ? text.slice(0, 167).replace(/\s+\S*$/, '') + '…' : text;
  }

  function initHeaderSearch() {
    const header = document.querySelector('.site-header');
    const cta = header && header.querySelector('.header-cta');
    if (!header || !cta || header.querySelector('.search-toggle')) return;

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'search-toggle';
    toggle.setAttribute('aria-label', 'Search articles');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', 'siteSearch');
    toggle.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
    cta.insertBefore(toggle, cta.firstChild);

    const panel = document.createElement('div');
    panel.className = 'site-search';
    panel.id = 'siteSearch';
    panel.hidden = true;
    panel.innerHTML =
      '<div class="container">' +
        '<form class="site-search-form" role="search" action="' + SEARCH_PAGE + '" method="get">' +
          '<label for="siteSearchInput" class="sr-only">Search articles</label>' +
          '<input id="siteSearchInput" type="search" name="q" autocomplete="off" spellcheck="false" ' +
            'placeholder="Search articles: tickets, opening hours, Sistine Chapel…" ' +
            'role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="siteSearchList">' +
          '<button type="submit" class="btn btn-primary btn-sm">Search</button>' +
        '</form>' +
        '<div class="site-search-results" id="siteSearchList" role="listbox" aria-label="Matching articles"></div>' +
      '</div>';
    header.appendChild(panel);

    const input = panel.querySelector('input');
    const list = panel.querySelector('.site-search-results');
    let active = -1;
    let lastQuery = '';

    const open = () => {
      panel.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
      toggle.classList.add('active');
      input.focus();
      loadSearchIndex().catch(() => {});
    };
    const close = () => {
      panel.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
      toggle.classList.remove('active');
      input.setAttribute('aria-expanded', 'false');
    };

    const setActive = (i) => {
      const opts = list.querySelectorAll('[role="option"]');
      if (!opts.length) return;
      active = (i + opts.length) % opts.length;
      opts.forEach((o, n) => o.setAttribute('aria-selected', n === active ? 'true' : 'false'));
      opts[active].scrollIntoView({ block: 'nearest' });
    };

    const render = () => {
      const q = input.value.trim();
      lastQuery = q;
      active = -1;
      if (!q) { list.innerHTML = ''; input.setAttribute('aria-expanded', 'false'); return; }
      loadSearchIndex().then((items) => {
        if (q !== lastQuery) return;
        const hits = searchArticles(items, q);
        input.setAttribute('aria-expanded', 'true');
        if (!hits.length) {
          list.innerHTML = '<p class="site-search-empty">No articles found for “' + escapeHtml(q) + '”. Try another word, e.g. <em>tickets</em> or <em>dress code</em>.</p>';
          return;
        }
        list.innerHTML = hits.slice(0, 7).map((it) =>
          '<a role="option" aria-selected="false" class="site-search-item" href="' + SITE_ROOT + it.u + '">' +
            '<span class="site-search-section">' + escapeHtml(it.s) + '</span>' +
            '<span class="site-search-title">' + highlight(it.t, q) + '</span>' +
            '<span class="site-search-snippet">' + highlight(snippet(it), q) + '</span>' +
          '</a>').join('') +
          '<a class="site-search-all" href="' + SEARCH_PAGE + '?q=' + encodeURIComponent(q) + '">See all ' + hits.length + ' result' + (hits.length === 1 ? '' : 's') + ' for “' + escapeHtml(q) + '” &rarr;</a>';
      }).catch(() => {
        list.innerHTML = '<p class="site-search-empty">Search is unavailable right now. Press Enter to try the search page.</p>';
      });
    };

    let timer;
    input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(render, 120); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
      else if (e.key === 'Enter' && active >= 0) {
        const opt = list.querySelectorAll('[role="option"]')[active];
        if (opt) { e.preventDefault(); location.href = opt.href; }
      } else if (e.key === 'Escape') { close(); toggle.focus(); }
    });
    panel.querySelector('form').addEventListener('submit', (e) => {
      if (!input.value.trim()) { e.preventDefault(); input.focus(); }
    });

    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      if (panel.hidden) open(); else close();
    });
    document.addEventListener('click', (e) => {
      if (!panel.hidden && !panel.contains(e.target) && !toggle.contains(e.target)) close();
    });
    document.addEventListener('keydown', (e) => {
      const tag = (e.target.tagName || '').toLowerCase();
      if (e.key === '/' && panel.hidden && !['input', 'textarea', 'select'].includes(tag) && !e.target.isContentEditable) {
        e.preventDefault();
        open();
      }
    });
  }

  function initSearchPage() {
    const box = document.getElementById('searchPageResults');
    if (!box) return;
    const form = document.getElementById('searchPageForm');
    const input = form && form.querySelector('input[name="q"]');
    const heading = document.getElementById('searchPageHeading');
    const q = (new URLSearchParams(location.search).get('q') || '').trim().slice(0, 100);
    if (input) { input.value = q; if (!q) input.focus(); }
    if (!q) { box.innerHTML = '<p class="search-page-status">Type a word above to search all our Vatican guides and tour articles.</p>'; return; }
    if (heading) heading.textContent = 'Results for “' + q + '”';
    document.title = 'Search: ' + q + ' | VaticanMuseum-Tickets.co';
    box.innerHTML = '<p class="search-page-status">Searching…</p>';
    loadSearchIndex().then((items) => {
      const hits = searchArticles(items, q);
      if (!hits.length) {
        box.innerHTML = '<p class="search-page-status" role="status">No articles match “' + escapeHtml(q) + '”. Try fewer or different words, or browse <a href="' + SITE_ROOT + 'plan-your-visit/">Plan Your Visit</a>, <a href="' + SITE_ROOT + 'tours/">Tours</a> and <a href="' + SITE_ROOT + 'what-to-see/">What to See</a>.</p>';
        return;
      }
      box.innerHTML = '<p class="search-page-status" role="status">' + hits.length + ' article' + (hits.length === 1 ? '' : 's') + ' found</p>' +
        '<ol class="search-page-list">' + hits.map((it) =>
          '<li><a class="search-page-item" href="' + SITE_ROOT + it.u + '">' +
            '<span class="site-search-section">' + escapeHtml(it.s) + '</span>' +
            '<span class="search-page-title">' + highlight(it.t, q) + '</span>' +
            '<span class="site-search-snippet">' + highlight(snippet(it), q) + '</span>' +
          '</a></li>').join('') + '</ol>';
    }).catch(() => {
      box.innerHTML = '<p class="search-page-status">Search is unavailable right now. Please try again later.</p>';
    });
  }

  /* =====================================================
     INIT
  ===================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    initHeaderSearch();
    initSearchPage();
    initWebMCP();
    initExternalLinks();
    initNavDropdowns();
    initTicketFilters();
    observeElements();
    highlightActiveNav();
    animateCounters();
    autoScrollReviews();
  });

})();
