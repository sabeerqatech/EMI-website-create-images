

    // Only retry a distinct verified local image, never guess filenames or remote URLs.
    window.restoreSuppliedLogo = function () { return false; };
    window.restoreOriginalPreview = function (img) {
      const original = img.dataset.originalPreview;
      delete img.dataset.originalPreview;
      if (!original) return false;
      const resolved = new URL(original, document.baseURI).href;
      if (resolved === img.src) return false;
      img.src = original;
      return true;
    };
    window.closeProductDetailModal = window.closeProductDetailModal || function () {
      const modal = document.getElementById('productDetailModal');
      if (modal) modal.classList.add('hidden');
      document.body.style.overflow = '';
    };
    function handleGalleryImageError(imgEl) {
      if (!imgEl || imgEl.dataset.fallbackApplied === 'true') return;
      imgEl.dataset.fallbackApplied = 'true';
      imgEl.onerror = null;
      imgEl.classList.add('opacity-90');
    }
    window.handleGalleryImageError = handleGalleryImageError;
    window.handleAnyGalleryImageRetry = function (imgEl) {
      if (!imgEl || imgEl.dataset.emiExactRetry === 'true') return false;
      const original = imgEl.dataset.originalPreview || imgEl.dataset.originalSrc;
      if (!original || !/^\.\/images-(products|media)\//.test(original)) return false;
      if (new URL(original, document.baseURI).href === imgEl.src) return false;
      imgEl.dataset.emiExactRetry = 'true';
      imgEl.src = original;
      return true;
    };
  