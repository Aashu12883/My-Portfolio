import { PORTFOLIO_CONFIG } from './config.js';
import { PROJECTS, PROJECT_FILTERS } from './projects.js';

const PAGE_LOAD_TIME = Date.now();
const SUBMISSION_COOLDOWN_KEY = 'portfolio_last_contact_submission';

const state = {
  activeFilter: 'all',
  lastFocusedElement: null,
  isSubmitting: false,
};

/* ==========================================================================
   Helpers
   ========================================================================== */
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2600);
}

function escapeElement(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function createIconSvg(pathData, viewBox = '0 0 24 24', isStroke = true) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', viewBox);
  svg.setAttribute('aria-hidden', 'true');
  if (isStroke) {
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
  } else {
    svg.setAttribute('fill', 'currentColor');
  }
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', pathData);
  svg.appendChild(path);
  return svg;
}

const ICONS = {
  github:
    'M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z',
  external: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3',
  arrowRight: 'M5 12h14M12 5l7 7-7 7',
};

/* ==========================================================================
   Theme Toggle
   ========================================================================== */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme === 'dark' ? '#0b1120' : '#fafafa');
  }
  const toggleBtn = document.getElementById('theme-toggle');
  if (toggleBtn) {
    const label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
    toggleBtn.setAttribute('aria-label', label);
    toggleBtn.setAttribute('title', label);
  }
}

function initTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  applyTheme(current);

  const toggleBtn = document.getElementById('theme-toggle');
  toggleBtn?.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem('portfolio_theme', next);
    } catch {
      // ignore storage errors
    }
    applyTheme(next);
  });
}

/* ==========================================================================
   Navigation, Scroll Progress & Back-to-Top
   ========================================================================== */
function initNavigation() {
  const navbar = document.getElementById('navbar');
  const progress = document.getElementById('scroll-progress');
  const backToTop = document.getElementById('back-to-top');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const navLinks = Array.from(document.querySelectorAll('.nav-link[data-section]'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  const closeMobileMenu = () => {
    mobileMenu?.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Open navigation menu');
  };

  menuToggle?.addEventListener('click', () => {
    const isOpen = mobileMenu?.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(Boolean(isOpen)));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
  });

  mobileMenu?.querySelectorAll('a, button[data-resume-btn]').forEach((item) => {
    item.addEventListener('click', closeMobileMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMobileMenu();
      closeModal();
    }
  });

  document.addEventListener('click', (e) => {
    if (!mobileMenu?.classList.contains('open')) return;
    if (!mobileMenu.contains(e.target) && !menuToggle?.contains(e.target)) {
      closeMobileMenu();
    }
  });

  const handleScroll = () => {
    const scrollY = window.scrollY;
    navbar?.classList.toggle('scrolled', scrollY > 12);
    backToTop?.classList.toggle('visible', scrollY > 420);

    if (progress) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;
      progress.style.width = `${pct}%`;
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  backToTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  if ('IntersectionObserver' in window && sections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              link.classList.toggle('active', link.getAttribute('data-section') === id);
            });
          }
        });
      },
      { rootMargin: '-30% 0px -60% 0px', threshold: 0 }
    );
    sections.forEach((sec) => sectionObserver.observe(sec));
  }
}

/* ==========================================================================
   Scroll Reveal
   ========================================================================== */
function initReveal() {
  const targets = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
  );

  targets.forEach((el) => observer.observe(el));
}

/* ==========================================================================
   LinkedIn & Resume Configuration Wiring
   ========================================================================== */
function initOwnerLinks() {
  const { linkedinUrl, resumeUrl, resumeFileName, email } = PORTFOLIO_CONFIG.owner;

  // LinkedIn links stay hidden until a real URL is configured in js/config.js
  document.querySelectorAll('[data-linkedin-link]').forEach((el) => {
    if (linkedinUrl && linkedinUrl.startsWith('http')) {
      el.setAttribute('href', linkedinUrl);
      el.removeAttribute('hidden');
    } else {
      el.setAttribute('hidden', '');
    }
  });

  // Resume download buttons: real PDF download if configured, honest modal otherwise
  document.querySelectorAll('[data-resume-btn]').forEach((btn) => {
    if (resumeUrl) {
      btn.setAttribute('href', resumeUrl);
      btn.setAttribute('download', resumeFileName || 'Resume.pdf');
      btn.removeAttribute('data-resume-unconfigured');
    } else {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openResumeModal(email);
      });
    }
  });

  // Copy email buttons
  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(email);
        showToast('Email copied to clipboard');
      } catch {
        showToast(`Email: ${email}`);
      }
    });
  });
}

/* ==========================================================================
   Projects Filtering, Cards & Modal
   ========================================================================== */
function renderProjectFilters() {
  const container = document.getElementById('project-filters');
  if (!container) return;
  container.replaceChildren();

  PROJECT_FILTERS.forEach((filter) => {
    const count =
      filter.id === 'all'
        ? PROJECTS.length
        : PROJECTS.filter((p) => p.categories.includes(filter.id)).length;

    const btn = escapeElement('button', `filter-btn${filter.id === state.activeFilter ? ' active' : ''}`);
    btn.type = 'button';
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', String(filter.id === state.activeFilter));
    btn.dataset.filter = filter.id;

    btn.appendChild(document.createTextNode(filter.label));
    btn.appendChild(escapeElement('span', 'filter-count', `(${count})`));

    btn.addEventListener('click', () => {
      state.activeFilter = filter.id;
      renderProjectFilters();
      renderProjects();
    });

    container.appendChild(btn);
  });
}

function buildProjectCard(project) {
  const card = escapeElement('article', 'project-card');

  const top = escapeElement('div', 'project-card-top');
  top.appendChild(escapeElement('span', 'project-category', project.categoryLabel));
  if (project.meta) {
    top.appendChild(escapeElement('span', 'project-meta-badge', project.meta));
  }
  card.appendChild(top);

  card.appendChild(escapeElement('h3', 'project-title', project.title));
  card.appendChild(escapeElement('p', 'project-subtitle', project.subtitle));
  card.appendChild(escapeElement('p', 'project-desc', project.description));

  const features = escapeElement('ul', 'project-features');
  project.highlights.slice(0, 3).forEach((item) => {
    features.appendChild(escapeElement('li', '', item));
  });
  card.appendChild(features);

  const techList = escapeElement('div', 'project-tech');
  project.technologies.slice(0, 7).forEach((tech) => {
    techList.appendChild(escapeElement('span', 'tag tag-mono', tech));
  });
  if (project.technologies.length > 7) {
    techList.appendChild(
      escapeElement('span', 'tag tag-mono', `+${project.technologies.length - 7}`)
    );
  }
  card.appendChild(techList);

  const footer = escapeElement('div', 'project-footer');

  const ghLink = escapeElement('a', 'btn btn-secondary btn-sm');
  ghLink.href = project.githubUrl;
  ghLink.target = '_blank';
  ghLink.rel = 'noopener noreferrer';
  ghLink.appendChild(createIconSvg(ICONS.github, '0 0 24 24', false));
  ghLink.appendChild(document.createTextNode('GitHub'));
  footer.appendChild(ghLink);

  if (project.liveUrl) {
    const liveLink = escapeElement('a', 'btn btn-primary btn-sm');
    liveLink.href = project.liveUrl;
    liveLink.target = '_blank';
    liveLink.rel = 'noopener noreferrer';
    liveLink.appendChild(createIconSvg(ICONS.external));
    liveLink.appendChild(document.createTextNode('Live Demo'));
    footer.appendChild(liveLink);
  }

  const detailsBtn = escapeElement('button', 'btn btn-ghost btn-sm project-details-btn');
  detailsBtn.type = 'button';
  detailsBtn.appendChild(document.createTextNode('Details'));
  detailsBtn.appendChild(createIconSvg(ICONS.arrowRight));
  detailsBtn.addEventListener('click', () => openProjectModal(project));
  footer.appendChild(detailsBtn);

  card.appendChild(footer);
  return card;
}

function renderProjects() {
  const grid = document.getElementById('projects-grid');
  if (!grid) return;
  grid.replaceChildren();

  const filtered =
    state.activeFilter === 'all'
      ? PROJECTS
      : PROJECTS.filter((p) => p.categories.includes(state.activeFilter));

  filtered.forEach((project) => {
    grid.appendChild(buildProjectCard(project));
  });
}

/* ==========================================================================
   Accessible Modal (Project Details & Resume Request)
   ========================================================================== */
function openModal({ title, subtitle, bodyNodes, actionNodes }) {
  const backdrop = document.getElementById('modal-backdrop');
  const titleEl = document.getElementById('modal-title');
  const subtitleEl = document.getElementById('modal-subtitle');
  const bodyEl = document.getElementById('modal-body');
  const actionsEl = document.getElementById('modal-actions');
  const closeBtn = document.getElementById('modal-close');

  if (!backdrop || !titleEl || !subtitleEl || !bodyEl || !actionsEl) return;

  state.lastFocusedElement = document.activeElement;
  titleEl.textContent = title;
  subtitleEl.textContent = subtitle || '';
  subtitleEl.hidden = !subtitle;
  bodyEl.replaceChildren(...bodyNodes);
  actionsEl.replaceChildren(...actionNodes);

  backdrop.hidden = false;
  document.body.style.overflow = 'hidden';
  closeBtn?.focus();
}

function closeModal() {
  const backdrop = document.getElementById('modal-backdrop');
  if (!backdrop || backdrop.hidden) return;
  backdrop.hidden = true;
  document.body.style.overflow = '';
  if (state.lastFocusedElement instanceof HTMLElement) {
    state.lastFocusedElement.focus();
  }
}

function openProjectModal(project) {
  const bodyNodes = [];

  const overview = escapeElement('div');
  overview.appendChild(escapeElement('p', 'modal-section-title', 'Overview'));
  overview.appendChild(escapeElement('p', 'modal-text', project.description));
  bodyNodes.push(overview);

  const featuresBlock = escapeElement('div');
  featuresBlock.appendChild(escapeElement('p', 'modal-section-title', 'Key Features'));
  const ul = escapeElement('ul', 'project-features');
  project.highlights.forEach((item) => ul.appendChild(escapeElement('li', '', item)));
  featuresBlock.appendChild(ul);
  bodyNodes.push(featuresBlock);

  if (project.architectureNote) {
    const archBlock = escapeElement('div');
    archBlock.appendChild(escapeElement('p', 'modal-section-title', 'Architecture'));
    archBlock.appendChild(escapeElement('p', 'modal-text', project.architectureNote));
    bodyNodes.push(archBlock);
  }

  const techBlock = escapeElement('div');
  techBlock.appendChild(escapeElement('p', 'modal-section-title', 'Technologies'));
  const tags = escapeElement('div', 'tag-list');
  project.technologies.forEach((t) => tags.appendChild(escapeElement('span', 'tag tag-mono', t)));
  techBlock.appendChild(tags);
  bodyNodes.push(techBlock);

  if (project.statusNote) {
    bodyNodes.push(escapeElement('p', 'modal-note', project.statusNote));
  }

  const actionNodes = [];
  const ghLink = escapeElement('a', 'btn btn-secondary');
  ghLink.href = project.githubUrl;
  ghLink.target = '_blank';
  ghLink.rel = 'noopener noreferrer';
  ghLink.appendChild(createIconSvg(ICONS.github, '0 0 24 24', false));
  ghLink.appendChild(document.createTextNode('View Source on GitHub'));
  actionNodes.push(ghLink);

  if (project.liveUrl) {
    const liveLink = escapeElement('a', 'btn btn-primary');
    liveLink.href = project.liveUrl;
    liveLink.target = '_blank';
    liveLink.rel = 'noopener noreferrer';
    liveLink.appendChild(createIconSvg(ICONS.external));
    liveLink.appendChild(document.createTextNode('Open Live Demo'));
    actionNodes.push(liveLink);
  }

  openModal({
    title: project.title,
    subtitle: project.subtitle,
    bodyNodes,
    actionNodes,
  });
}

function openResumeModal(email) {
  const note = escapeElement(
    'p',
    'modal-text',
    'A downloadable resume PDF has not been added to this repository yet. To avoid providing a placeholder file, you can request the latest copy directly by email and I will share it promptly.'
  );

  const hint = escapeElement(
    'p',
    'modal-note',
    `Direct contact: ${email}`
  );

  const requestBtn = escapeElement('a', 'btn btn-primary');
  requestBtn.href = `mailto:${email}?subject=${encodeURIComponent('Resume Request - Aashu Bhaskar')}&body=${encodeURIComponent('Hi Aashu,\n\nCould you please share your latest resume?\n\nThanks!')}`;
  requestBtn.textContent = 'Request Resume via Email';

  const copyBtn = escapeElement('button', 'btn btn-secondary');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Email Address';
  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(email);
      showToast('Email copied to clipboard');
    } catch {
      showToast(`Email: ${email}`);
    }
  });

  openModal({
    title: 'Resume PDF Coming Soon',
    subtitle: 'Request the latest copy directly',
    bodyNodes: [note, hint],
    actionNodes: [requestBtn, copyBtn],
  });
}

function initModal() {
  const backdrop = document.getElementById('modal-backdrop');
  const closeBtn = document.getElementById('modal-close');

  closeBtn?.addEventListener('click', closeModal);
  backdrop?.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });
}

/* ==========================================================================
   Persistent Visitor Counter (Abacus REST API + Session/24h Deduplication)
   ========================================================================== */
async function initVisitorCounter() {
  const valueEl = document.getElementById('visitor-count');
  const statusEl = document.getElementById('visitor-counter');
  if (!valueEl || !statusEl) return;

  const { baseUrl, namespace, key, dedupeWindowMs, storageKey, sessionKey } =
    PORTFOLIO_CONFIG.visitorCounter;

  const now = Date.now();
  let alreadyCounted = false;

  try {
    const inSession = sessionStorage.getItem(sessionKey) === '1';
    const lastVisit = Number(localStorage.getItem(storageKey) || 0);
    alreadyCounted = inSession || (lastVisit > 0 && now - lastVisit < dedupeWindowMs);
  } catch {
    alreadyCounted = false;
  }

  const endpoint = alreadyCounted
    ? `${baseUrl}/get/${encodeURIComponent(namespace)}/${encodeURIComponent(key)}`
    : `${baseUrl}/hit/${encodeURIComponent(namespace)}/${encodeURIComponent(key)}`;

  try {
    let response = await fetch(endpoint, { method: 'GET', mode: 'cors', cache: 'no-store' });

    // If the counter has never been initialized yet, /get/ returns 404 — fall back to /hit/
    if (response.status === 404 && alreadyCounted) {
      response = await fetch(
        `${baseUrl}/hit/${encodeURIComponent(namespace)}/${encodeURIComponent(key)}`,
        { method: 'GET', mode: 'cors', cache: 'no-store' }
      );
      alreadyCounted = false;
    }

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    if (typeof data.value !== 'number') {
      throw new Error('Unexpected response format');
    }

    valueEl.textContent = data.value.toLocaleString('en-US');
    statusEl.setAttribute(
      'title',
      `Total persistent visits: ${data.value.toLocaleString('en-US')} (deduplicated per 24 hours)`
    );

    if (!alreadyCounted) {
      try {
        sessionStorage.setItem(sessionKey, '1');
        localStorage.setItem(storageKey, String(now));
      } catch {
        // ignore storage errors
      }
    }
  } catch {
    valueEl.textContent = 'Unavailable';
    statusEl.setAttribute('title', 'Visitor counter service is currently unreachable');
  }
}

/* ==========================================================================
   Contact Form Validation & Static-Hosting Delivery
   ========================================================================== */
function setFieldError(field, message) {
  const errorEl = document.getElementById(`${field.id}-error`);
  if (message) {
    field.classList.add('invalid');
    field.setAttribute('aria-invalid', 'true');
    if (errorEl) errorEl.textContent = message;
    return false;
  }
  field.classList.remove('invalid');
  field.removeAttribute('aria-invalid');
  if (errorEl) errorEl.textContent = '';
  return true;
}

function validateContactForm(fields) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  let valid = true;

  const name = fields.name.value.trim();
  if (name.length < 2) {
    valid = setFieldError(fields.name, 'Please enter your name (at least 2 characters).') && valid;
  } else {
    setFieldError(fields.name, '');
  }

  const email = fields.email.value.trim();
  if (!emailRegex.test(email)) {
    valid = setFieldError(fields.email, 'Please enter a valid email address.') && valid;
  } else {
    setFieldError(fields.email, '');
  }

  const subject = fields.subject.value.trim();
  if (subject.length < 3) {
    valid = setFieldError(fields.subject, 'Please add a short subject (at least 3 characters).') && valid;
  } else {
    setFieldError(fields.subject, '');
  }

  const message = fields.message.value.trim();
  if (message.length < 10) {
    valid = setFieldError(fields.message, 'Please write a message (at least 10 characters).') && valid;
  } else if (message.length > 2000) {
    valid = setFieldError(fields.message, 'Please keep your message under 2000 characters.') && valid;
  } else {
    setFieldError(fields.message, '');
  }

  return valid;
}

function showFormStatus(type, message, includeMailtoFallback = false) {
  const statusEl = document.getElementById('form-status');
  if (!statusEl) return;

  statusEl.className = `form-status ${type}`;
  statusEl.replaceChildren();
  statusEl.appendChild(document.createTextNode(message));

  if (includeMailtoFallback) {
    statusEl.appendChild(document.createTextNode(' '));
    const link = escapeElement('a', '', PORTFOLIO_CONFIG.owner.email);
    link.href = `mailto:${PORTFOLIO_CONFIG.owner.email}`;
    statusEl.appendChild(link);
    statusEl.appendChild(document.createTextNode('.'));
  }

  statusEl.hidden = false;
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const fields = {
    name: document.getElementById('contact-name'),
    email: document.getElementById('contact-email'),
    subject: document.getElementById('contact-subject'),
    message: document.getElementById('contact-message'),
    honeypot: document.getElementById('contact-website'),
  };
  const submitBtn = document.getElementById('contact-submit');
  const charCount = document.getElementById('message-char-count');

  const updateCharCount = () => {
    if (charCount && fields.message) {
      charCount.textContent = `${fields.message.value.length} / 2000`;
    }
  };
  fields.message?.addEventListener('input', updateCharCount);
  updateCharCount();

  Object.entries(fields).forEach(([key, field]) => {
    if (!field || key === 'honeypot') return;
    field.addEventListener('input', () => {
      if (field.classList.contains('invalid')) {
        validateContactForm(fields);
      }
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (state.isSubmitting) return;

    const statusEl = document.getElementById('form-status');
    if (statusEl) statusEl.hidden = true;

    // Honeypot check (bots fill hidden fields)
    if (fields.honeypot && fields.honeypot.value.trim() !== '') {
      showFormStatus('success', 'Thank you! Your message has been sent.');
      form.reset();
      updateCharCount();
      return;
    }

    // Basic bot timing check
    if (Date.now() - PAGE_LOAD_TIME < PORTFOLIO_CONFIG.contact.minFillTimeMs) {
      showFormStatus('error', 'Please wait a moment before submitting the form.');
      return;
    }

    if (!validateContactForm(fields)) {
      const firstInvalid = form.querySelector('.invalid');
      firstInvalid?.focus();
      return;
    }

    const payload = {
      name: fields.name.value.trim(),
      email: fields.email.value.trim(),
      subject: fields.subject.value.trim(),
      message: fields.message.value.trim(),
    };

    // Prevent accidental duplicate submissions within cooldown window
    const signature = JSON.stringify(payload);
    try {
      const prevRaw = sessionStorage.getItem(SUBMISSION_COOLDOWN_KEY);
      if (prevRaw) {
        const prev = JSON.parse(prevRaw);
        if (
          prev.signature === signature &&
          Date.now() - prev.timestamp < PORTFOLIO_CONFIG.contact.duplicateCooldownMs
        ) {
          showFormStatus('error', 'This exact message was just sent. Please wait a minute before sending it again.');
          return;
        }
      }
    } catch {
      // ignore storage errors
    }

    // Determine provider: Formspree if Form ID configured, otherwise FormSubmit AJAX
    const { formspreeFormId, formsubmitEndpoint } = PORTFOLIO_CONFIG.contact;
    const useFormspree = Boolean(formspreeFormId && formspreeFormId.trim().length > 0);
    const endpoint = useFormspree
      ? `https://formspree.io/f/${encodeURIComponent(formspreeFormId.trim())}`
      : formsubmitEndpoint;

    const bodyData = useFormspree
      ? payload
      : {
          ...payload,
          _subject: `Portfolio Inquiry: ${payload.subject}`,
          _template: 'table',
          _captcha: 'false',
        };

    // Loading UI
    state.isSubmitting = true;
    const originalBtnNodes = Array.from(submitBtn.childNodes).map((n) => n.cloneNode(true));
    submitBtn.disabled = true;
    const spinner = escapeElement('span', 'spinner');
    spinner.setAttribute('aria-hidden', 'true');
    submitBtn.replaceChildren(spinner, document.createTextNode('Sending...'));

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(bodyData),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || data.success === 'false' || data.success === false) {
        const msg =
          typeof data.message === 'string' && data.message.trim()
            ? data.message.trim()
            : 'Could not send your message right now.';
        throw new Error(msg);
      }

      try {
        sessionStorage.setItem(
          SUBMISSION_COOLDOWN_KEY,
          JSON.stringify({ signature, timestamp: Date.now() })
        );
      } catch {
        // ignore storage errors
      }

      form.reset();
      updateCharCount();
      showFormStatus(
        'success',
        'Message sent successfully! Thank you for reaching out — I will get back to you soon.'
      );
      showToast('Message sent');
    } catch (err) {
      const detail = err instanceof Error ? err.message : '';
      const activationHint = /activat/i.test(detail)
        ? 'The form endpoint is awaiting one-time email activation. '
        : '';
      showFormStatus(
        'error',
        `Sorry, your message could not be delivered right now. ${activationHint}You can email me directly at`,
        true
      );
    } finally {
      state.isSubmitting = false;
      submitBtn.disabled = false;
      submitBtn.replaceChildren(...originalBtnNodes);
    }
  });
}

/* ==========================================================================
   Footer Year & Bootstrap
   ========================================================================== */
function initFooter() {
  const yearEl = document.getElementById('footer-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNavigation();
  initOwnerLinks();
  renderProjectFilters();
  renderProjects();
  initModal();
  initContactForm();
  initVisitorCounter();
  initReveal();
  initFooter();
});
