/**
 * Page scroll lock shared by every overlay (nav menu, gallery lightbox,
 * case-study popup, clip viewer). Counted, so nested overlays stay locked
 * until the last one closes. Stops Lenis too: overflow:hidden alone does not
 * stop Lenis from scrolling the page underneath.
 */
type Smooth = {
  stop(): void;
  start(): void;
  resize(): void;
  scrollTo(top: number, options: { immediate: boolean; force: boolean }): void;
} | null;

let lenis: Smooth = null;
let count = 0;

export function registerLenis(instance: Smooth) {
  lenis = instance;
  if (instance && count > 0) instance.stop();
}

export function lockScroll() {
  count += 1;
  if (count === 1) {
    document.documentElement.classList.add("scroll-locked");
    lenis?.stop();
  }
}

export function unlockScroll() {
  count = Math.max(0, count - 1);
  if (count === 0) {
    document.documentElement.classList.remove("scroll-locked");
    lenis?.start();
  }
}

/**
 * Jump straight to an element, honouring its scroll-margin-top. Goes through
 * Lenis when it runs: a native jump would be undone by a wheel glide in progress.
 * No smooth scrolling on purpose, it would load every image on the way.
 */
export function jumpTo(el: Element) {
  const top = el.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
  if (lenis) {
    lenis.resize(); // it caches the page height and would stop short after a search or a window resize
    lenis.scrollTo(top, { immediate: true, force: true });
  }
  else window.scrollTo(0, top);
}
