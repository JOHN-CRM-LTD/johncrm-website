/** Keep native navigation, including modified clicks and back/forward cache. */
export function installPageTransition(isBlurPage: (pathname: string) => boolean) {
  const root = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const onBlurPage = isBlurPage(location.pathname);
  let timeout = 0;

  function clear() {
    window.clearTimeout(timeout);
    delete root.dataset.pageBlur;
  }

  function reveal() {
    if (root.dataset.pageBlur !== 'pending') return;
    window.clearTimeout(timeout);
    root.dataset.pageBlur = 'revealing';
  }

  function begin() {
    if (!onBlurPage || motion.matches) return;
    root.dataset.pageBlur = 'pending';
    // A failed module request must not leave the static page obscured.
    timeout = window.setTimeout(reveal, 3000);
  }

  function ready() {
    if (root.dataset.pageBlur !== 'pending') return;
    const hero = document.querySelector<HTMLImageElement>('.industry-cinema, .sv-hero img');
    if (!hero) return reveal();
    // Only the leading photo gates the reveal, never gallery or below-fold assets.
    window.clearTimeout(timeout);
    timeout = window.setTimeout(reveal, 1200);
    void hero.decode().then(reveal, reveal);
  }

  function onClick(event: MouseEvent) {
    if (motion.matches || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self') ||
        link.origin !== location.origin || !isBlurPage(link.pathname)) return;
    if (link.pathname === location.pathname && link.search === location.search && link.hash) return;
    clear();
    root.dataset.pageBlur = 'leaving';
    // The browser can cancel a navigation after the click (e.g. Escape).
    timeout = window.setTimeout(clear, 3000);
  }

  function onPageReveal(event: PageRevealEvent) {
    // The destination supplies its own animation instead of the site's slide.
    const transition = event.viewTransition;
    if (!onBlurPage || !transition) return;
    // Skipping before capture rejects the transition's ready promise in WebKit.
    void transition.ready.catch(() => {});
    transition.skipTransition();
  }

  function onPageShow(event: PageTransitionEvent) {
    if (!event.persisted) return;
    begin();
    ready();
  }

  function onAnimationEnd(event: AnimationEvent) {
    if (event.animationName === 'page-focus' && root.dataset.pageBlur === 'revealing') clear();
  }

  begin();
  document.addEventListener('click', onClick);
  root.addEventListener('animationend', onAnimationEnd);
  window.addEventListener('pagereveal', onPageReveal);
  window.addEventListener('pagehide', clear);
  window.addEventListener('pageshow', onPageShow);
  motion.addEventListener('change', clear);
  return {
    ready,
    dispose() {
      clear();
      document.removeEventListener('click', onClick);
      root.removeEventListener('animationend', onAnimationEnd);
      window.removeEventListener('pagereveal', onPageReveal);
      window.removeEventListener('pagehide', clear);
      window.removeEventListener('pageshow', onPageShow);
      motion.removeEventListener('change', clear);
    },
  };
}
