// About page: certificate lightbox
// Moved from layouts/partials/certs-gallery.html; loaded at the same place, without defer.
document.addEventListener('DOMContentLoaded', function() {
  const lightbox = document.getElementById('cert-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxName = document.getElementById('lightbox-name');
  const lightboxMeta = document.getElementById('lightbox-meta');
  const closeBtn = document.querySelector('.lightbox-close');

  document.querySelectorAll('.cert-card').forEach(card => {
    card.addEventListener('click', function() {
      lightboxImg.src = this.dataset.thumb;
      lightboxName.textContent = this.dataset.name;
      lightboxMeta.textContent = this.dataset.institution + (this.dataset.date ? ' • ' + this.dataset.date : '');
      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });

  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }

  closeBtn.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', function(e) {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') closeLightbox();
  });
});
