/**
 * Neutral grey tile shown when an <img> fails to load.
 * (`#` is URL-encoded by encodeURIComponent, so write it as a plain colour.)
 */
function tile(size: number) {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">` +
    `<rect fill="#e5e7eb" width="100%" height="100%"/>` +
    `<text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#9ca3af" font-size="${Math.round(size / 8)}">—</text>` +
    `</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export const IMAGE_PLACEHOLDER = tile(200);

/** onError handler that swaps in the placeholder once (no retry loop). */
export function swapToPlaceholder(
  e: { currentTarget: HTMLImageElement }
) {
  const img = e.currentTarget;
  if (img.dataset.fallback === "1") return;
  img.dataset.fallback = "1";
  img.src = IMAGE_PLACEHOLDER;
}
