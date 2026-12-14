import './style.css';

// A lightweight halftone layer that swells and nudges dots near the pointer.
function mountComicDotBackground(): void {
  const canvas = document.createElement('canvas');
  canvas.className = 'comic-dot-background';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);

  const context = canvas.getContext('2d');
  if (!context) return;

  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let frame = 0;
  const pointer = { x: -1000, y: -1000, active: false };

  const draw = (): void => {
    frame = 0;
    context.clearRect(0, 0, width, height);

    const spacing = 22;
    const reach = 138;
    for (let row = 0, y = -spacing; y < height + spacing; row += 1, y += spacing) {
      const stagger = row % 2 === 0 ? 0 : spacing / 2;
      for (let x = -spacing + stagger; x < width + spacing; x += spacing) {
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const distance = pointer.active ? Math.hypot(dx, dy) : reach;
        const proximity = pointer.active && distance < reach ? (1 - distance / reach) ** 2 : 0;
        const nudge = proximity * 3.5;
        const length = distance || 1;
        const radius = 1.05 + proximity * 3.1;

        context.beginPath();
        context.arc(x + (dx / length) * nudge, y + (dy / length) * nudge, radius, 0, Math.PI * 2);
        context.fillStyle = proximity > 0.12
          ? `rgba(53, 231, 255, ${0.13 + proximity * 0.45})`
          : 'rgba(48, 132, 255, 0.18)';
        context.fill();
      }
    }
  };

  const requestDraw = (): void => {
    if (frame === 0) frame = window.requestAnimationFrame(draw);
  };

  const resize = (): void => {
    width = window.innerWidth;
    height = window.innerHeight;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    requestDraw();
  };

  window.addEventListener('pointermove', (event: PointerEvent) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
    requestDraw();
  }, { passive: true });

  const leaveBackground = (): void => {
    pointer.active = false;
    requestDraw();
  };
  document.documentElement.addEventListener('pointerleave', leaveBackground);
  window.addEventListener('blur', leaveBackground);
  window.addEventListener('resize', resize, { passive: true });
  resize();
}

mountComicDotBackground();

const baseUrl = import.meta.env.BASE_URL;
const imagePath = (name: string): string => `${baseUrl}art/${name}`;

// Point every sample at a locally bundled image so the page doesn't rely on remote hosts.
document.querySelectorAll<HTMLImageElement>('img[data-art]').forEach((image) => {
  const fileName = image.dataset.art;
  if (fileName) image.src = imagePath(fileName);
});

const capacity = 7;
const booked = 0;
const open = Math.max(0, capacity - booked);

document.querySelectorAll<HTMLElement>('[data-capacity]').forEach((element) => {
  element.textContent = String(capacity);
});
document.querySelectorAll<HTMLElement>('[data-booked-count]').forEach((element) => {
  element.textContent = String(booked);
});
document.querySelectorAll<HTMLElement>('[data-open-count]').forEach((element) => {
  element.textContent = String(open);
});

const slotDots = document.querySelector<HTMLDivElement>('#slot-dots');
if (slotDots) {
  slotDots.replaceChildren();
  for (let index = 0; index < capacity; index += 1) {
    const dot = document.createElement('span');
    dot.className = `slot-dot${index < booked ? ' is-booked' : ''}`;
    dot.setAttribute('aria-hidden', 'true');
    slotDots.append(dot);
  }
}
document.querySelector('.slot-board')?.setAttribute('aria-label', `${open} of ${capacity} commission spots open`);

const year = document.querySelector<HTMLElement>('#current-year');
if (year) year.textContent = String(new Date().getFullYear());

const dialog = document.querySelector<HTMLDialogElement>('#image-dialog');
const dialogImage = document.querySelector<HTMLImageElement>('#dialog-image');
const dialogCaption = document.querySelector<HTMLElement>('#dialog-caption');

document.querySelectorAll<HTMLButtonElement>('[data-zoom]').forEach((button) => {
  button.addEventListener('click', () => {
    const fileName = button.dataset.zoom;
    if (!dialog || !dialogImage || !fileName) return;
    dialogImage.src = imagePath(fileName);
    dialogImage.alt = button.dataset.zoomAlt ?? 'Artwork preview';
    if (dialogCaption) dialogCaption.textContent = button.dataset.zoomAlt ?? '';
    dialog.showModal();
  });
});

document.querySelector<HTMLButtonElement>('.dialog-close')?.addEventListener('click', () => dialog?.close());
dialog?.addEventListener('click', (event: MouseEvent) => {
  if (event.target === dialog) dialog.close();
});
