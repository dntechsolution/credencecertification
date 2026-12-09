const root = document.documentElement;
const body = document.body;
const header = document.querySelector('.site-header');
const mobileNav = document.querySelector('.mobile-nav');
const mobileToggle = document.querySelector('.mobile-toggle');
const mobileMenuLabel = mobileToggle?.querySelector('.menu-label');
const navigationLinks = [...document.querySelectorAll('.mobile-nav a')];
const backToTop = document.querySelector('#back-to-top');
const scrollProgressBar = document.querySelector('[data-scroll-progress]');
const timelineProgress = document.querySelector('.timeline-progress');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

requestAnimationFrame(() => body.classList.add('is-ready'));

// Theme mode switcher (Light / Dark)
const THEME_KEY = 'credence-theme';
const lightBtns = [...document.querySelectorAll('[data-theme-btn="light"]')];
const darkBtns = [...document.querySelectorAll('[data-theme-btn="dark"]')];

function applyTheme(mode) {
  const isDark = mode === 'dark';
  root.classList.toggle('dark', isDark);
  root.classList.toggle('light', !isDark);

  lightBtns.forEach((btn) => {
    btn.setAttribute('aria-pressed', String(!isDark));
    btn.classList.toggle('bg-[#E1DCC9]', !isDark);
    btn.classList.toggle('text-[#412D15]', !isDark);
    btn.classList.toggle('shadow-sm', !isDark);
    btn.classList.toggle('ring-1', !isDark);
    btn.classList.toggle('ring-[#412D15]/25', !isDark);
    btn.classList.toggle('text-[#E1DCC9]/70', isDark);
  });

  darkBtns.forEach((btn) => {
    btn.setAttribute('aria-pressed', String(isDark));
    btn.classList.toggle('bg-[#000000]', isDark);
    btn.classList.toggle('text-[#E1DCC9]', isDark);
    btn.classList.toggle('shadow-sm', isDark);
    btn.classList.toggle('ring-1', isDark);
    btn.classList.toggle('ring-[#E1DCC9]/30', isDark);
    btn.classList.toggle('text-[#412D15]/75', !isDark);
  });

  try {
    localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
  } catch {
    // ignore storage errors
  }
}

const initialTheme = root.classList.contains('dark') ? 'dark' : 'light';
applyTheme(initialTheme);

lightBtns.forEach((btn) => btn.addEventListener('click', () => applyTheme('light')));
darkBtns.forEach((btn) => btn.addEventListener('click', () => applyTheme('dark')));

// Mobile menu
function setMobileMenu(open) {
  if (!mobileNav || !mobileToggle) return;
  mobileNav.classList.toggle('open', open);
  mobileToggle.setAttribute('aria-expanded', String(open));
  mobileToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  if (mobileMenuLabel) mobileMenuLabel.textContent = open ? 'Close navigation' : 'Open navigation';
  header?.classList.toggle('menu-open', open);
  body.classList.toggle('overflow-hidden', open);
}

mobileToggle?.addEventListener('click', () => {
  const open = mobileToggle.getAttribute('aria-expanded') !== 'true';
  setMobileMenu(open);
  if (open) requestAnimationFrame(() => mobileNav?.querySelector('a')?.focus());
});

navigationLinks.forEach((link) => link.addEventListener('click', () => setMobileMenu(false)));

// Desktop Services dropdown
const dropdownContainers = [...document.querySelectorAll('[data-dropdown]')];

function closeAllDropdowns(except = null) {
  dropdownContainers.forEach((container) => {
    if (container === except) return;
    container.classList.remove('is-open');
    const toggle = container.querySelector('[data-dropdown-toggle]');
    toggle?.setAttribute('aria-expanded', 'false');
  });
}

dropdownContainers.forEach((container) => {
  const toggle = container.querySelector('[data-dropdown-toggle]');
  const panel = container.querySelector('[data-dropdown-panel]');
  if (!toggle || !panel) return;

  toggle.addEventListener('click', (event) => {
    event.preventDefault();
    const isOpen = container.classList.contains('is-open');
    closeAllDropdowns(container);
    container.classList.toggle('is-open', !isOpen);
    toggle.setAttribute('aria-expanded', String(!isOpen));
  });

  container.addEventListener('mouseenter', () => {
    if (window.innerWidth < 1280) return;
    closeAllDropdowns(container);
    container.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
  });

  container.addEventListener('mouseleave', () => {
    if (window.innerWidth < 1280) return;
    container.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  });

  panel.querySelectorAll('a').forEach((item) => {
    item.addEventListener('click', () => closeAllDropdowns());
  });
});

document.addEventListener('click', (event) => {
  if (!event.target.closest('[data-dropdown]')) closeAllDropdowns();
});

window.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  closeAllDropdowns();
  if (mobileToggle?.getAttribute('aria-expanded') === 'true') {
    setMobileMenu(false);
    mobileToggle.focus();
  }
  const activeModal = document.querySelector('[data-modal].is-open');
  if (activeModal) closeModal(activeModal);
});

window.addEventListener('resize', () => {
  if (window.innerWidth >= 1280) setMobileMenu(false);
  updateScrollControls();
}, { passive: true });

function updateScrollControls() {
  header?.classList.toggle('scrolled', window.scrollY > 24);
  const backToTopThreshold = Math.min(600, window.innerHeight * 0.75);
  backToTop?.classList.toggle('show', window.scrollY > backToTopThreshold);

  if (scrollProgressBar) {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
    scrollProgressBar.style.width = `${pct.toFixed(1)}%`;
  }
}

updateScrollControls();
window.addEventListener('scroll', updateScrollControls, { passive: true });

backToTop?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
});

const revealElements = document.querySelectorAll('.reveal');

if (reducedMotion || !('IntersectionObserver' in window)) {
  revealElements.forEach((element) => element.classList.add('visible'));
  timelineProgress?.classList.add('drawn');
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

  revealElements.forEach((element) => revealObserver.observe(element));

  if (timelineProgress) {
    const timelineObserver = new IntersectionObserver((entries, observer) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      timelineProgress.classList.add('drawn');
      observer.disconnect();
    }, { threshold: 0.2 });
    timelineObserver.observe(timelineProgress.parentElement);
  }
}

const sections = [...document.querySelectorAll('main section[id]')];
const desktopNavLinks = [...document.querySelectorAll('.nav-link')];
if (sections.length && desktopNavLinks.length) {
  const sectionObserver = new IntersectionObserver((entries) => {
    const current = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!current) return;
    desktopNavLinks.forEach((link) => {
      const href = link.getAttribute('href') || '';
      const isMatch = href === `#${current.target.id}`;
      link.classList.toggle('active', isMatch);
    });
  }, { rootMargin: '-30% 0px -60% 0px', threshold: [0, .25, .7] });

  sections.forEach((section) => sectionObserver.observe(section));
}

document.querySelectorAll('.service-row').forEach((row) => {
  row.addEventListener('toggle', () => {
    if (!row.open) return;
    document.querySelectorAll('.service-row[open]').forEach((openRow) => {
      if (openRow !== row) openRow.open = false;
    });
  });
});

// Pre-fill scheme in contact / quote forms
function applySchemePreset(schemeValue, shouldScroll = true, shouldFocus = true) {
  const form = document.querySelector('#contact-form') || document.querySelector('#cbam-quote-form');
  if (!form) return;
  const select = form.querySelector('select[name="scheme"]');
  if (select && schemeValue) {
    const normalized = schemeValue.toLowerCase();
    const matchedOption = [...select.options].find((opt) =>
      opt.value.toLowerCase() === normalized ||
      opt.textContent.toLowerCase().includes(normalized)
    );
    if (matchedOption) {
      select.value = matchedOption.value;
      select.classList.add('ring-2', 'ring-[#E1DCC9]');
      setTimeout(() => select.classList.remove('ring-2', 'ring-[#E1DCC9]'), 2000);
    }
  }
  if (shouldScroll) {
    const targetSection = form.closest('section') || form;
    targetSection.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  }
  if (shouldFocus) {
    const nameInput = form.querySelector('input[name="name"]');
    setTimeout(() => nameInput?.focus({ preventScroll: true }), 350);
  }
}

document.querySelectorAll('[data-preset-scheme]').forEach((trigger) => {
  trigger.addEventListener('click', (event) => {
    const targetHref = trigger.getAttribute('href') || '';
    const scheme = trigger.getAttribute('data-preset-scheme');
    if (!scheme) return;
    if (targetHref.startsWith('#') && document.querySelector('#contact-form, #cbam-quote-form')) {
      event.preventDefault();
      applySchemePreset(scheme, true, true);
    }
  });
});

const urlParams = new URLSearchParams(window.location.search);
const presetParam = urlParams.get('scheme');
if (presetParam) {
  requestAnimationFrame(() => applySchemePreset(presetParam, window.location.hash === '#contact', false));
}

// Quote / enquiry form handler: FormSubmit.co -> business@credencecertification.com with mailto & WhatsApp options
const FORMSUBMIT_ENDPOINT = 'https://formsubmit.co/ajax/business@credencecertification.com';

function collectEnquiryDetails(form) {
  const data = new FormData(form);
  return {
    name: String(data.get('name') || '').trim(),
    email: String(data.get('email') || '').trim(),
    organisation: String(data.get('organisation') || '').trim(),
    employees: String(data.get('employees') || '').trim(),
    sector: String(data.get('sector') || '').trim(),
    scheme: String(data.get('scheme') || '').trim(),
    message: String(data.get('message') || '').trim(),
    consent: Boolean(data.get('privacy_consent'))
  };
}

function buildMailtoUrl(details) {
  const subject = `Quote Enquiry — ${details.scheme} (${details.organisation})`;
  const bodyLines = [
    `Name: ${details.name}`,
    `Email: ${details.email}`,
    `Organisation: ${details.organisation}`,
    details.employees ? `Employee count: ${details.employees}` : '',
    details.sector ? `Sector / Products: ${details.sector}` : '',
    `Service / Scheme: ${details.scheme}`,
    `Privacy Policy Consent: Accepted`,
    '',
    `Message:`,
    details.message || 'No additional details provided.'
  ].filter((line) => line !== '');
  return `mailto:business@credencecertification.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
}

function buildWhatsAppUrl(details) {
  const enquiry = [
    '*Certification / Verification enquiry*',
    `*Name:* ${details.name}`,
    `*Email:* ${details.email}`,
    `*Organisation:* ${details.organisation}`,
    details.employees ? `*Employee count:* ${details.employees}` : '',
    details.sector ? `*Sector / Products:* ${details.sector}` : '',
    `*Service / Scheme:* ${details.scheme}`,
    `*Message:* ${details.message || 'No additional details provided.'}`
  ].filter(Boolean).join('\n');
  return `https://wa.me/917873112221?text=${encodeURIComponent(enquiry)}`;
}

document.querySelectorAll('#contact-form, #cbam-quote-form').forEach((form) => {
  const statusEl = form.querySelector('#form-status, .form-status') || document.querySelector('#form-status');
  const submitBtn = form.querySelector('button[type="submit"]');
  const whatsappBtn = form.querySelector('[data-whatsapp-submit]');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
      if (statusEl) statusEl.textContent = 'Please complete all required fields and accept the Privacy Policy consent box.';
      form.reportValidity();
      return;
    }

    const details = collectEnquiryDetails(form);
    const originalBtnText = submitBtn ? submitBtn.textContent : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending enquiry...';
    }
    if (statusEl) statusEl.textContent = 'Sending your enquiry to business@credencecertification.com...';

    try {
      const response = await fetch(FORMSUBMIT_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          name: details.name,
          email: details.email,
          organisation: details.organisation,
          employees: details.employees || 'Not specified',
          sector: details.sector || 'Not specified',
          scheme: details.scheme,
          message: details.message || 'No additional details provided.',
          privacy_consent: 'Accepted',
          _replyto: details.email,
          _subject: `Credence Quote Enquiry: ${details.scheme} — ${details.organisation}`,
          _template: 'table'
        })
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      if (payload.success === false || payload.success === 'false') {
        throw new Error(payload.message || 'Form submission rejected');
      }

      form.reset();
      if (statusEl) {
        statusEl.textContent = 'Enquiry submitted to business@credencecertification.com. Our team will respond shortly.';
      }
    } catch {
      const mailtoUrl = buildMailtoUrl(details);
      window.location.href = mailtoUrl;
      if (statusEl) {
        statusEl.textContent = 'Opened your email client addressed to business@credencecertification.com. You can also send via WhatsApp below.';
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }
    }
  });

  whatsappBtn?.addEventListener('click', () => {
    if (!form.checkValidity()) {
      if (statusEl) statusEl.textContent = 'Please complete all required fields and accept the Privacy Policy consent box.';
      form.reportValidity();
      return;
    }
    const details = collectEnquiryDetails(form);
    const whatsappLink = document.createElement('a');
    whatsappLink.href = buildWhatsAppUrl(details);
    whatsappLink.target = '_blank';
    whatsappLink.rel = 'noopener noreferrer';
    document.body.append(whatsappLink);
    whatsappLink.click();
    whatsappLink.remove();
    if (statusEl) statusEl.textContent = 'WhatsApp opened. Review the details, then send your enquiry.';
  });
});

// Checklist / Modal support
function openModal(modal) {
  if (!modal) return;
  modal.classList.remove('hidden');
  modal.classList.add('flex', 'is-open');
  modal.setAttribute('aria-hidden', 'false');
  body.classList.add('overflow-hidden');
  modal.querySelector('[data-modal-close]')?.focus();
}

function closeModal(modal) {
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex', 'is-open');
  modal.setAttribute('aria-hidden', 'true');
  body.classList.remove('overflow-hidden');
}

document.querySelectorAll('[data-open-modal]').forEach((btn) => {
  btn.addEventListener('click', (event) => {
    const modalId = btn.getAttribute('data-open-modal');
    const modal = document.getElementById(modalId);
    if (!modal) return;
    event.preventDefault();
    openModal(modal);
  });
});

document.querySelectorAll('[data-modal]').forEach((modal) => {
  modal.addEventListener('click', (event) => {
    if (event.target === modal || event.target.closest('[data-modal-close]')) {
      closeModal(modal);
    }
  });
});

document.querySelector('#print-checklist')?.addEventListener('click', () => {
  window.print();
});

const yearEl = document.querySelector('#year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
