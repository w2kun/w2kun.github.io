const dialog = document.querySelector(".lightbox");
const view = dialog.querySelector(".figure-view");
const zoom = dialog.querySelector(".zoom");
const previous = dialog.querySelector(".previous");
const next = dialog.querySelector(".next");
const count = dialog.querySelector(".figure-count");
const image = new Image();
image.id = "preview-image";
zoom.setAttribute("aria-describedby", image.id);
zoom.append(image);

let figures;
let index;

function updateZoom() {
  zoom.disabled = image.naturalWidth <= view.clientWidth && image.naturalHeight <= view.clientHeight;
  if (zoom.disabled) zoom.setAttribute("aria-pressed", "false");
}

image.onload = updateZoom;
new ResizeObserver(updateZoom).observe(view);

function showFigure(position) {
  index = (position + figures.length) % figures.length;
  const figure = figures[index];
  zoom.setAttribute("aria-pressed", "false");
  image.alt = figure.alt;
  image.src = figure.src;
  previous.hidden = next.hidden = figures.length === 1;
  count.textContent = figures.length > 1 ? `${index + 1} / ${figures.length}` : "";
}

for (const link of document.querySelectorAll(".publication-images a")) {
  link.addEventListener("click", event => {
    if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    figures = [...link.parentElement.querySelectorAll("img")];
    dialog.querySelector("#figure-title").textContent = link.closest("article").querySelector(".paper-title").textContent;
    showFigure(figures.indexOf(link.querySelector("img")));
    dialog.showModal();
  });
}

dialog.querySelector(".close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target === dialog || event.target === view) dialog.close();
});
previous.addEventListener("click", () => showFigure(index - 1));
next.addEventListener("click", () => showFigure(index + 1));
dialog.addEventListener("keydown", event => {
  if (figures.length < 2 || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  showFigure(index + (event.key === "ArrowLeft" ? -1 : 1));
});

zoom.addEventListener("click", event => {
  const original = zoom.getAttribute("aria-pressed") === "false";
  // Center the clicked detail, or the image center for keyboard activation.
  const x = event.detail ? event.offsetX / image.width : 0.5;
  const y = event.detail ? event.offsetY / image.height : 0.5;
  zoom.setAttribute("aria-pressed", String(original));
  if (!original) return;
  view.scrollLeft = x * image.naturalWidth - view.clientWidth / 2;
  view.scrollTop = y * image.naturalHeight - view.clientHeight / 2;
});

let start;
view.addEventListener("touchstart", event => {
  start = event.touches.length === 1 && zoom.getAttribute("aria-pressed") === "false"
    ? event.touches[0] : null;
});
view.addEventListener("touchend", event => {
  if (!start || figures.length < 2) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - start.clientX;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(end.clientY - start.clientY)) {
    showFigure(index + (dx < 0 ? 1 : -1));
  }
});
