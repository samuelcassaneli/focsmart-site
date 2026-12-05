document.querySelectorAll('[data-year]').forEach((element) => {
  element.textContent = new Date().getFullYear();
});

document.querySelectorAll('.visual img').forEach((image) => {
  const hideMissingImage = () => { image.hidden = true; };
  image.addEventListener('error', hideMissingImage, { once: true });
  if (image.complete && image.naturalWidth === 0) hideMissingImage();
});

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal-on-scroll');
        observer.unobserve(entry.target);
      }
    }
  });
  document.querySelectorAll('[data-reveal]').forEach((element) => observer.observe(element));
}
