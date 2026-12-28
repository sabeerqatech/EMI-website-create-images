
    // All image URLs in this project are stable, repository-relative paths.
    window.emiImageSrc = function (value) { return String(value || '').trim(); };
    window.emiUpgradeGalleryImage = function () {};
    window.emiLoadStaticImages = function (container) {
      (container || document).querySelectorAll('img[data-emi-src]').forEach(img => {
        if (!img.getAttribute('src')) img.src = window.emiImageSrc(img.dataset.emiSrc);
      });
    };
  