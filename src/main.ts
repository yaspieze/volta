import './style.css';

const baseUrl = import.meta.env.BASE_URL;
const imagePath = (name: string): string => `${baseUrl}art/${name}`;

// Keep the artwork local to this site so the portfolio works without third-party image hosts.
document.querySelectorAll<HTMLImageElement>('img[data-art]').forEach((image) => {
  const fileName = image.dataset.art;
  if (fileName) image.src = imagePath(fileName);
});

const SLOT_CAPACITY = 7;
const BOOKED_SLOTS = 0;
const availableSlots = Math.max(0, SLOT_CAPACITY - BOOKED_SLOTS);

document.querySelectorAll<HTMLElement>('[data-capacity]').forEach((element) => {
  element.textContent = String(SLOT_CAPACITY);
});
document.querySelectorAll<HTMLElement>('[data-booked-count]').forEach((element) => {
  element.textContent = String(BOOKED_SLOTS);
});
document.querySelectorAll<HTMLElement>('[data-open-count]').forEach((element) => {
  element.textContent = String(availableSlots);
});

const slotDots = document.querySelector<HTMLDivElement>('#slot-dots');
if (slotDots) {
  slotDots.replaceChildren();
  for (let index = 0; index < SLOT_CAPACITY; index += 1) {
    const dot = document.createElement('span');
    dot.className = `slot-dot${index < BOOKED_SLOTS ? ' is-booked' : ''}`;
    dot.setAttribute('aria-hidden', 'true');
    slotDots.append(dot);
  }
}

const slotDisplay = document.querySelector<HTMLElement>('.slot-display');
slotDisplay?.setAttribute(
  'aria-label',
  `${availableSlots} of ${SLOT_CAPACITY} commission slots open`,
);
const slotNumber = document.querySelector<HTMLElement>('.slot-display-top > span:last-child');
if (slotNumber) {
  slotNumber.innerHTML = `${BOOKED_SLOTS}<span class="slash">/</span>${SLOT_CAPACITY}`;
}

const year = document.querySelector<HTMLElement>('#current-year');
if (year) year.textContent = String(new Date().getFullYear());

// Accessible small-screen navigation.
const menuToggle = document.querySelector<HTMLButtonElement>('.menu-toggle');
const mobileNav = document.querySelector<HTMLElement>('#mobile-nav');

function setMobileMenu(open: boolean): void {
  if (!menuToggle || !mobileNav) return;
  mobileNav.hidden = !open;
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  document.body.classList.toggle('menu-open', open);
}

menuToggle?.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  setMobileMenu(!isOpen);
});

mobileNav?.querySelectorAll<HTMLAnchorElement>('a').forEach((link) => {
  link.addEventListener('click', () => setMobileMenu(false));
});

document.addEventListener('keydown', (event: KeyboardEvent) => {
  if (event.key === 'Escape') setMobileMenu(false);
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 780) setMobileMenu(false);
});

// Native dialog gives the work samples a keyboard-friendly full-size preview.
const imageDialog = document.querySelector<HTMLDialogElement>('#image-dialog');
const dialogImage = document.querySelector<HTMLImageElement>('#dialog-image');
const dialogCaption = document.querySelector<HTMLElement>('#dialog-caption');
const dialogClose = document.querySelector<HTMLButtonElement>('.dialog-close');

document.querySelectorAll<HTMLButtonElement>('[data-zoom]').forEach((button) => {
  button.addEventListener('click', () => {
    const fileName = button.dataset.zoom;
    if (!imageDialog || !dialogImage || !fileName) return;
    dialogImage.src = imagePath(fileName);
    dialogImage.alt = button.dataset.zoomAlt ?? 'Commission artwork preview';
    if (dialogCaption) dialogCaption.textContent = button.dataset.zoomAlt ?? '';
    imageDialog.showModal();
  });
});

dialogClose?.addEventListener('click', () => imageDialog?.close());
imageDialog?.addEventListener('click', (event: MouseEvent) => {
  if (event.target === imageDialog) imageDialog.close();
});

// Scroll progress at the top of the page.
const progressBar = document.querySelector<HTMLElement>('#reading-progress-bar');
let scrollFramePending = false;

function updateReadingProgress(): void {
  scrollFramePending = false;
  if (!progressBar) return;
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
  progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
}

window.addEventListener(
  'scroll',
  () => {
    if (scrollFramePending) return;
    scrollFramePending = true;
    window.requestAnimationFrame(updateReadingProgress);
  },
  { passive: true },
);
updateReadingProgress();

// Gentle section entrances and an active nav state; content remains visible if reduced motion is preferred.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if ('IntersectionObserver' in window && !reducedMotion) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -32px 0px' },
  );
  document.documentElement.classList.add('has-reveal');
  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((element) => {
    revealObserver.observe(element);
  });
}

const navLinks = document.querySelectorAll<HTMLAnchorElement>('.desktop-nav a');
const trackedSections = document.querySelectorAll<HTMLElement>('#work, #process, #slots, #faq');
if ('IntersectionObserver' in window && navLinks.length > 0) {
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach((link) => {
          if (link.getAttribute('href') === `#${id}`) {
            link.setAttribute('aria-current', 'location');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      });
    },
    { rootMargin: '-35% 0px -55% 0px' },
  );
  trackedSections.forEach((section) => navObserver.observe(section));
}
