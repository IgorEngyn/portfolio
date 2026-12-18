/* Optional decoration. The page, its links and the gallery run independently. */
(() => {
  'use strict';
  const hero = document.querySelector('.hero');
  const ribbon = hero?.querySelector('.visual .ribbon');
  const net = navigator.connection;
  const low = n => n > 0 && n <= 2;
  if (!ribbon || !window.matchMedia || !window.IntersectionObserver ||
      low(navigator.hardwareConcurrency) || low(navigator.deviceMemory) ||
      net?.saveData || /2g/.test(net?.effectiveType) || navigator.userAgentData?.mobile) return;

  const media = matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)');
  const vendor = new URL('assets/vendor/gsap-3.15.1/', document.currentScript.src || location.href);
  const load = name => new Promise((ok, fail) => {
    const tag = document.createElement('script');
    tag.src = new URL(name, vendor).href;
    tag.fetchPriority = 'low';
    tag.onload = ok;
    tag.onerror = fail;
    document.head.append(tag);
  });
  let ctx, pending = false, failed = false;
  const observe = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting) || pending || ctx || failed || !media.matches) return;
    observe.disconnect();
    pending = true;
    const start = async () => {
      try {
        if (!media.matches) return;
        if (!window.gsap) await load('gsap.min.js');
        if (!media.matches) return;
        const resume = !!window.ScrollTrigger;
        if (!resume) await load('ScrollTrigger.min.js');
        if (!media.matches) { window.ScrollTrigger?.disable(); return; }
        const {gsap, ScrollTrigger} = window;
        gsap.registerPlugin(ScrollTrigger);
        if (resume) ScrollTrigger.enable();
        ctx = gsap.context(() => {
          gsap.to(ribbon, {
            x: () => Math.min(26, innerWidth * 0.017), y: 22, opacity: 0.8, ease: 'none',
            scrollTrigger: {
              id: 'hero-initials', trigger: hero, scrub: true, start: 0,
              end: () => Math.round(hero.offsetHeight * 0.72), invalidateOnRefresh: true
            }
          });
        }, hero);
      } catch {
        failed = true;
        ctx?.revert();
        window.ScrollTrigger?.disable();
      } finally {
        pending = false;
      }
    };
    if ('requestIdleCallback' in window) requestIdleCallback(start, {timeout: 1400});
    else setTimeout(start, 80);
  });
  function sync() {
    if (media.matches) {
      if (!failed && !ctx && !pending) observe.observe(hero);
    } else {
      observe.disconnect();
      ctx?.revert();
      ctx = null;
      window.ScrollTrigger?.disable();
    }
  }
  function ready() {
    media.addEventListener?.('change', sync);
    sync();
  }
  if (document.readyState === 'complete') ready();
  else addEventListener('load', ready, {once:true});
})();

