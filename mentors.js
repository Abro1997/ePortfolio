// Progressive enhancement: the reports remain visible and usable without JS.
(() => {
  const timeline = document.querySelector('.mentor-timeline');
  if (!timeline || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const records = [...timeline.querySelectorAll('[data-reveal]')];
  if (!('IntersectionObserver' in window) || !records.length) return;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, {threshold: 0.12, rootMargin: '0px 0px -32px 0px'});
  timeline.classList.add('motion-ready');
  records.forEach(record => {
    observer.observe(record);
    record.addEventListener('focusin', () => record.classList.add('revealed'));
  });
  let ticking = false;
  function paint() {
    const rect = timeline.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, (window.innerHeight * 0.72 - rect.top) / Math.max(1, rect.height)));
    timeline.style.setProperty('--route-progress', progress.toFixed(3));
    ticking = false;
  }
  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(paint);
    }
  }
  paint();
  window.addEventListener('scroll', onScroll, {passive:true});
  window.addEventListener('resize', onScroll, {passive:true});
})();
