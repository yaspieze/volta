import './style.css';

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
