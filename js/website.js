
    window.emiLoadStaticImages(document);
    const EMI_WHATSAPP_NUMBER = "971556237522";
    const EMI_EMAIL_ADDRESS = "info@easternmetalindustries.com";
    // Catalogue is served as a static, unchanged portrait PDF. Native browser readers
    // handle page fit/zoom/scroll; the separate download link works without JavaScript.
    // Preserve static colors and text on Quality & Certifications cards (no color change on click)
    window.cycleCertCardTheme = function () {};
    window.filterProducts = function (category) {
      const targetCat = category || 'all';
      const cards = Array.from(document.querySelectorAll('.product-showcase-card'));
      const dynamicGrid = document.getElementById('dynamicCategoryCardsGrid');

      const categoryCatalogMap = {
        insulated: [
          'Composite Panel',
          'Tile Roof Panel',
          'Tongue and Groove Wall Panel',
          'Concealed Fastener Wall Panel',
          'Slip Joint Panel',
          'Cam Lock Panel',
          'Floor Panel'
        ],
        roofing: [
          'Single Skin Sheet – Aluminium',
          'Single Skin Sheet – GI',
          'Tile Profile Sheet – Aluminium',
          'Tile Profile Sheet – GI',
          'Curved Roofing Solutions'
        ],
        'hot-rolled': [
          'Hot Rolled Sheets',
          'Cold Rolled Sheets',
          'GI Sheets'
        ],
        purlins: [
          'Z Purlin',
          'C Purlin'
        ],
        structural: [
          'Floor Decking Sheet',
          'Hot Rolled Sheets',
          'Cold Rolled Sheets',
          'GI Sheets',
          'Z Purlin',
          'C Purlin'
        ],
        accessories: [
          'Butyl Sealant Tape',
          'Filler Block',
          'Purlin Tape',
          'Silicone Sealant',
          'Bolt Assembly',
          'Shear Stud',
          'Threaded Rod',
          'Anchor Bolt',
          'Blind Rivets',
          'Roof Ventilation Fan',
          'GRP Down Spout',
          'Surface Protection Film & Printed Tapes',
          'Saddle Washer',
          'Roofing Screw',
          'GRP Soaker Panel',
          'Skylight Panel'
        ]
      };

      if (targetCat === 'all' || !categoryCatalogMap[targetCat]) {
        if (dynamicGrid) {
          dynamicGrid.innerHTML = '';
          dynamicGrid.classList.add('hidden');
        }
        cards.forEach(card => card.classList.remove('hidden'));
      } else {
        cards.forEach(card => card.classList.add('hidden'));
        if (dynamicGrid && typeof EMI_LOCKED_PRODUCT_CATALOGUE !== 'undefined') {
          const keys = categoryCatalogMap[targetCat];
          dynamicGrid.innerHTML = keys.map(key => {
            const entry = EMI_LOCKED_PRODUCT_CATALOGUE[key];
            if (!entry) return '';
            const imgUrl = normalizeGalleryUrl((entry.images && entry.images[0]) || '');
            const safeTitle = String(entry.title).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            const safeCat = String(entry.category).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            const safeDesc = String(entry.desc).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            const jsKey = key.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
            return `
              <div data-category="${targetCat}" class="dynamic-product-card rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-md flex flex-col justify-between">
                <div>
                  <div class="aspect-[16/10] w-full bg-lightbg overflow-hidden">
                    <img loading="lazy" ${previewImageAttributes(imgUrl)} alt="${safeTitle}" decoding="async" onerror="if(window.restoreOriginalPreview(this))return;window.handleAnyGalleryImageRetry(this)" class="w-full h-full object-cover" />
                  </div>
                  <div class="p-5">
                    <div class="text-xs font-bold uppercase tracking-wider text-accent mb-1">${safeCat}</div>
                    <h3 class="text-lg font-extrabold text-navy mb-2">${safeTitle}</h3>
                    <p class="text-xs sm:text-sm text-slate-600 line-clamp-3">${safeDesc}</p>
                  </div>
                </div>
                <div class="px-5 pb-5 pt-2 flex items-center justify-between gap-2">
                  <button type="button" onclick="openLockedCatalogProductModal('${jsKey}')" class="text-xs font-extrabold text-corpblue hover:text-accent transition">View Details →</button>
                  <button type="button" onclick="enquireDirectoryProduct('${jsKey}')" class="px-3 py-1.5 rounded bg-accent hover:bg-accenthover text-white text-xs font-bold transition">Quote</button>
                </div>
              </div>
            `;
          }).join('');
          dynamicGrid.classList.remove('hidden');
        }
      }

      document.querySelectorAll('.prod-filter-btn').forEach(btn => {
        const isSelected = btn.getAttribute('data-filter') === targetCat;
        if (isSelected) {
          btn.className = 'prod-filter-btn min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-bold bg-navy text-white shadow-sm transition';
        } else {
          btn.className = 'prod-filter-btn min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-bold bg-white text-navy border border-slate-300 hover:border-corpblue transition';
        }
      });
    };
    window.focusProductSelect = function (productName) {
      const select = document.getElementById('productInterested');
      if (!select || !productName) return;
      let matched = false;
      for (let i = 0; i < select.options.length; i++) {
        if (select.options[i].value === productName) {
          select.selectedIndex = i;
          matched = true;
          break;
        }
      }
      if (!matched) {
        const opt = document.createElement('option');
        opt.value = productName;
        opt.textContent = productName;
        select.appendChild(opt);
        select.value = productName;
      }
    };

    // 1. HERO SLIDER CONTROLLER (5 Slides, Smooth Crossfade, Ken Burns, Progress Bar & Touch Swipe)
    const slides = Array.from(document.querySelectorAll('#heroSliderViewport .hero-slide'));
    const dots = Array.from(document.querySelectorAll('#heroSliderViewport .slide-dot'));
    const heroSlideCounter = document.getElementById('heroSlideCounter');
    const heroViewport = document.getElementById('heroSliderViewport');
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let currentSlide = 0;
    let heroAutoTimer = null;
    let heroPreloadTask = 0;

    let heroInView = true;
    let heroHovered = false;
    const heroCanRun = () => !prefersReducedMotion && !document.hidden && heroInView &&
      !heroHovered && !document.getElementById('mainSiteContent')?.classList.contains('hidden');

    // Locally hosted, content-fingerprinted hero images. Only the first loads at startup.
    function loadHeroImage(index, active = false) {
      if (!slides.length) return;
      const i = (index + slides.length) % slides.length;
      const img = slides[i].querySelector('.hero-slide-bg');
      if (!img) return;
      if (active) img.setAttribute('fetchpriority', 'high');
      if (!img.getAttribute('src') && img.dataset.heroSrc) img.src = window.emiImageSrc(img.dataset.heroSrc);
    }

    function warmNextHero() {
      if (!heroCanRun() || navigator.connection?.saveData || slides.length < 2) return;
      clearTimeout(heroPreloadTask);
      heroPreloadTask = setTimeout(() => {
        if (heroCanRun()) {
          loadHeroImage(currentSlide + 1, false);
        }
      }, 900);
    }

    const firstHeroImage = slides[0]?.querySelector('.hero-slide-bg');
    if (firstHeroImage) {
      if (firstHeroImage.complete && firstHeroImage.naturalWidth > 0) warmNextHero();
      else firstHeroImage.addEventListener('load', warmNextHero, { once: true });
    }

    function stopHeroTimer() {
      clearInterval(heroAutoTimer);
      clearTimeout(heroPreloadTask);
      heroAutoTimer = null;
      heroViewport?.classList.add('hero-paused');
    }

    function resetHeroTimer() {
      stopHeroTimer();
      if (heroCanRun() && slides.length > 1) {
        heroViewport?.classList.remove('hero-paused');
        const bar = dots[currentSlide]?.querySelector('.slide-progress');
        if (bar) {
          bar.classList.remove('hero-progress-active');
          void bar.offsetWidth;
          bar.classList.add('hero-progress-active');
        }
        heroAutoTimer = setInterval(() => {
          if (heroCanRun()) setSlide(currentSlide + 1, false);
          else stopHeroTimer();
        }, 5000);
        warmNextHero();
      }
    }

    function setSlide(index, userTriggered) {
      if (!slides.length) return;
      currentSlide = (index + slides.length) % slides.length;
      loadHeroImage(currentSlide, true);

      slides.forEach((s, i) => {
        const isActive = i === currentSlide;
        s.classList.toggle('active', isActive);
        s.setAttribute('aria-hidden', String(!isActive));
      });

      dots.forEach((d, i) => {
        const isActive = i === currentSlide;
        d.setAttribute('aria-selected', String(isActive));
        d.classList.toggle('w-12', isActive);
        d.classList.toggle('sm:w-16', isActive);
        d.classList.toggle('w-8', !isActive);
        d.classList.toggle('sm:w-12', !isActive);

        const bar = d.querySelector('.slide-progress');
        if (bar) {
          bar.classList.remove('hero-progress-active');
          bar.classList.toggle('scale-x-0', !isActive);
          if (isActive && !prefersReducedMotion) {
            void bar.offsetWidth;
            bar.classList.add('hero-progress-active');
          }
        }
      });

      if (heroSlideCounter) {
        heroSlideCounter.textContent = String(currentSlide + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
      }

      warmNextHero();
      if (userTriggered) resetHeroTimer();
    }

    function nextSlide(userTriggered) { setSlide(currentSlide + 1, Boolean(userTriggered)); }
    function prevSlide(userTriggered) { setSlide(currentSlide - 1, Boolean(userTriggered)); }

    if (heroViewport) {
      let heroTouchStartX = 0;
      let heroTouchStartY = 0;
      let lastHeroTouchTime = 0;
      heroViewport.addEventListener('touchstart', (e) => {
        lastHeroTouchTime = Date.now();
        heroTouchStartX = e.changedTouches[0].screenX;
        heroTouchStartY = e.changedTouches[0].screenY;
      }, { passive: true });
      heroViewport.addEventListener('touchend', (e) => {
        lastHeroTouchTime = Date.now();
        const diffX = e.changedTouches[0].screenX - heroTouchStartX;
        const diffY = e.changedTouches[0].screenY - heroTouchStartY;
        if (Math.abs(diffX) > 45 && Math.abs(diffX) > Math.abs(diffY)) {
          if (diffX < 0) nextSlide(true);
          else prevSlide(true);
        }
        resetHeroTimer();
      }, { passive: true });
      heroViewport.addEventListener('mouseenter', (e) => {
        if (Date.now() - lastHeroTouchTime < 800) return;
        if (e && e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents) return;
        heroHovered = true;
        stopHeroTimer();
      });
      heroViewport.addEventListener('mouseleave', () => { heroHovered = false; resetHeroTimer(); });
    }
    // Idle off-screen sliders do not fetch new slides or perform animations.
    document.addEventListener('visibilitychange', resetHeroTimer);
    if (heroViewport && 'IntersectionObserver' in window) {
      new IntersectionObserver(entries => {
        const visible = entries[0].isIntersecting;
        if (heroInView !== visible) {
          heroInView = visible;
          if (!visible) heroHovered = false;
          resetHeroTimer();
        }
      }, { threshold: 0.05 }).observe(heroViewport);
    }
    resetHeroTimer();

    // 2. MOBILE MENU & SCROLL REVEAL
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    const menuIconOpen = document.getElementById('menuIconOpen');
    const menuIconClose = document.getElementById('menuIconClose');

    function closeMobileDrawer() {
      if (!mobileMenu || !mobileMenuBtn) return;
      mobileMenu.classList.add('hidden');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
      if (menuIconOpen) menuIconOpen.classList.remove('hidden');
      if (menuIconClose) menuIconClose.classList.add('hidden');
    }

    if (mobileMenuBtn && mobileMenu) {
      mobileMenuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isHidden = mobileMenu.classList.toggle('hidden');
        mobileMenuBtn.setAttribute('aria-expanded', String(!isHidden));
        if (menuIconOpen) menuIconOpen.classList.toggle('hidden', !isHidden);
        if (menuIconClose) menuIconClose.classList.toggle('hidden', isHidden);
      });

      document.querySelectorAll('.mobile-nav-link').forEach(link => {
        link.addEventListener('click', () => {
          setTimeout(closeMobileDrawer, 0);
        });
      });

      document.addEventListener('click', (e) => {
        if (!mobileMenu.classList.contains('hidden') && !mobileMenu.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
          closeMobileDrawer();
        }
      });
    }

    // Progressive, once-only home scroll reveals; no hidden content without JavaScript.
    (function setupHomeReveals() {
      const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
      if (motion.matches || !('IntersectionObserver' in window)) return;
      const targets = new Set();
      document.querySelectorAll('#mainSiteContent section.reveal-item').forEach(section => {
        const wrapper = section.firstElementChild;
        if (!wrapper) return;
        Array.from(wrapper.children).forEach(group => {
          if (group.classList.contains('grid') || group.id === 'dynamicCategoryCardsGrid') {
            Array.from(group.children).forEach(node => targets.add(node));
          } else if (!group.querySelector('iframe') && !group.matches('form')) {
            targets.add(group);
          }
        });
      });
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          const node = entry.target;
          observer.unobserve(node);
          const sibling = Array.from(node.parentElement.children).indexOf(node);
          node.style.setProperty('--emi-stagger', Math.min(sibling % 4, 3) * 65 + 'ms');
          node.classList.remove('emi-reveal-pending');
          node.classList.add('emi-reveal-playing');
          node.addEventListener('animationend', () => node.classList.remove('emi-reveal-playing'), {once:true});
        });
      }, {threshold: 0.04, rootMargin: '0px 0px 25px 0px'});
      targets.forEach(node => { node.classList.add('emi-reveal-pending'); observer.observe(node); });
      function resetMotion() {
        if (!motion.matches) return;
        observer.disconnect();
        targets.forEach(node => node.classList.remove('emi-reveal-pending','emi-reveal-playing'));
      }
      if (motion.addEventListener) motion.addEventListener('change', resetMotion);
      else if (motion.addListener) motion.addListener(resetMotion);
      document.addEventListener('focusin', event => {
        const el = event.target.closest('.emi-reveal-pending');
        if (el) { observer.unobserve(el); el.classList.remove('emi-reveal-pending'); }
      });
    })();

    // Industries We Serve Click-to-Change Unique Non-Repeating Design Palettes
    const industryUniquePalettes = [
      {
        card: 'industry-sector-card rounded-2xl p-7 border-2 border-[#102B46] bg-gradient-to-br from-[#102B46] via-[#174A70] to-[#0A1726] text-white shadow-xl flex flex-col justify-between focus:outline-none focus:ring-2 focus:ring-[#D97724]',
        code: 'industry-sector-code text-xs font-extrabold uppercase tracking-widest text-[#F59E0B]',
        icon: 'industry-sector-icon w-10 h-10 rounded-xl bg-white/15 text-[#F59E0B] flex items-center justify-center',
        title: 'industry-sector-title text-xl font-extrabold text-white mb-2.5',
        desc: 'industry-sector-desc text-sm text-slate-200 leading-relaxed',
        meta: 'industry-sector-meta mt-6 pt-4 border-t border-white/15 text-xs font-bold text-[#F59E0B]'
      },
      {
        card: 'industry-sector-card rounded-2xl p-7 border-2 border-[#D97724] bg-gradient-to-br from-[#FFF7ED] via-[#FFEDD5] to-[#FED7AA] text-[#102B46] shadow-xl flex flex-col justify-between focus:outline-none focus:ring-2 focus:ring-[#102B46]',
        code: 'industry-sector-code text-xs font-extrabold uppercase tracking-widest text-[#C2410C]',
        icon: 'industry-sector-icon w-10 h-10 rounded-xl bg-[#D97724] text-white flex items-center justify-center shadow-sm',
        title: 'industry-sector-title text-xl font-extrabold text-[#102B46] mb-2.5',
        desc: 'industry-sector-desc text-sm text-slate-700 leading-relaxed',
        meta: 'industry-sector-meta mt-6 pt-4 border-t border-[#D97724]/30 text-xs font-bold text-[#C2410C]'
      },
      {
        card: 'industry-sector-card rounded-2xl p-7 border-2 border-emerald-600 bg-gradient-to-br from-[#064E3B] via-[#047857] to-[#022C22] text-white shadow-xl flex flex-col justify-between focus:outline-none focus:ring-2 focus:ring-emerald-400',
        code: 'industry-sector-code text-xs font-extrabold uppercase tracking-widest text-emerald-300',
        icon: 'industry-sector-icon w-10 h-10 rounded-xl bg-emerald-400/20 text-emerald-200 flex items-center justify-center',
        title: 'industry-sector-title text-xl font-extrabold text-white mb-2.5',
        desc: 'industry-sector-desc text-sm text-emerald-50/90 leading-relaxed',
        meta: 'industry-sector-meta mt-6 pt-4 border-t border-emerald-300/25 text-xs font-bold text-emerald-300'
      },
      {
        card: 'industry-sector-card rounded-2xl p-7 border-2 border-indigo-600 bg-gradient-to-br from-[#EEF2FF] via-[#E0E7FF] to-[#C7D2FE] text-[#102B46] shadow-xl flex flex-col justify-between focus:outline-none focus:ring-2 focus:ring-indigo-600',
        code: 'industry-sector-code text-xs font-extrabold uppercase tracking-widest text-indigo-700',
        icon: 'industry-sector-icon w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm',
        title: 'industry-sector-title text-xl font-extrabold text-[#102B46] mb-2.5',
        desc: 'industry-sector-desc text-sm text-slate-700 leading-relaxed',
        meta: 'industry-sector-meta mt-6 pt-4 border-t border-indigo-500/25 text-xs font-bold text-indigo-700'
      },
      {
        card: 'industry-sector-card rounded-2xl p-7 border-2 border-rose-600 bg-gradient-to-br from-[#4C0519] via-[#881337] to-[#1F0910] text-white shadow-xl flex flex-col justify-between focus:outline-none focus:ring-2 focus:ring-rose-400',
        code: 'industry-sector-code text-xs font-extrabold uppercase tracking-widest text-rose-300',
        icon: 'industry-sector-icon w-10 h-10 rounded-xl bg-rose-400/20 text-rose-200 flex items-center justify-center',
        title: 'industry-sector-title text-xl font-extrabold text-white mb-2.5',
        desc: 'industry-sector-desc text-sm text-rose-50/90 leading-relaxed',
        meta: 'industry-sector-meta mt-6 pt-4 border-t border-rose-300/25 text-xs font-bold text-rose-300'
      },
      {
        card: 'industry-sector-card rounded-2xl p-7 border-2 border-cyan-600 bg-gradient-to-br from-[#ECFEFF] via-[#CFFAFE] to-[#A5F3FC] text-[#102B46] shadow-xl flex flex-col justify-between focus:outline-none focus:ring-2 focus:ring-cyan-700',
        code: 'industry-sector-code text-xs font-extrabold uppercase tracking-widest text-cyan-800',
        icon: 'industry-sector-icon w-10 h-10 rounded-xl bg-cyan-700 text-white flex items-center justify-center shadow-sm',
        title: 'industry-sector-title text-xl font-extrabold text-[#102B46] mb-2.5',
        desc: 'industry-sector-desc text-sm text-slate-700 leading-relaxed',
        meta: 'industry-sector-meta mt-6 pt-4 border-t border-cyan-700/25 text-xs font-bold text-cyan-800'
      }
    ];

    let globalIndustryPaletteCursor = 0;

    window.cycleIndustryCardStyle = function (cardEl) {
      if (!cardEl) return;
      const allCards = Array.from(document.querySelectorAll('#industries .industry-sector-card'));
      const usedByOthers = new Set();

      allCards.forEach(other => {
        if (other !== cardEl && other.dataset.paletteIdx !== undefined) {
          usedByOthers.add(Number(other.dataset.paletteIdx));
        }
      });

      const currentIdx = cardEl.dataset.paletteIdx !== undefined ? Number(cardEl.dataset.paletteIdx) : -1;
      let nextIdx = -1;

      for (let offset = 1; offset <= industryUniquePalettes.length; offset++) {
        const candidate = (globalIndustryPaletteCursor + offset) % industryUniquePalettes.length;
        if (candidate !== currentIdx && !usedByOthers.has(candidate)) {
          nextIdx = candidate;
          break;
        }
      }

      if (nextIdx === -1) {
        nextIdx = (currentIdx + 1) % industryUniquePalettes.length;
      }

      globalIndustryPaletteCursor = nextIdx;
      cardEl.dataset.paletteIdx = String(nextIdx);
      cardEl.setAttribute('aria-pressed', 'true');

      const palette = industryUniquePalettes[nextIdx];
      cardEl.className = palette.card;
      const codeEl = cardEl.querySelector('.industry-sector-code');
      const iconEl = cardEl.querySelector('.industry-sector-icon');
      const titleEl = cardEl.querySelector('.industry-sector-title');
      const descEl = cardEl.querySelector('.industry-sector-desc');
      const metaEl = cardEl.querySelector('.industry-sector-meta');

      if (codeEl) codeEl.className = palette.code;
      if (iconEl) iconEl.className = palette.icon;
      if (titleEl) titleEl.className = palette.title;
      if (descEl) descEl.className = palette.desc;
      if (metaEl) metaEl.className = palette.meta;
    };

    // Why Choose EMI Interactive Cards
    window.selectWhyPillar = function (selectedCard) {
      const cards = document.querySelectorAll('#whyChooseGrid .why-pillar-card');
      cards.forEach(card => {
        const isActive = card === selectedCard;
        const barEl = card.querySelector('.why-pillar-bar');
        const iconEl = card.querySelector('.why-pillar-icon');
        const numEl = card.querySelector('.why-pillar-num');
        const titleEl = card.querySelector('.why-pillar-title');
        const descEl = card.querySelector('.why-pillar-desc');

        card.setAttribute('aria-pressed', String(isActive));
        card.classList.toggle('active', isActive);

        if (isActive) {
          card.className = 'why-pillar-card active group cursor-pointer relative overflow-hidden rounded-2xl p-6 transition-all duration-300 border bg-white text-[#102B46] border-[#D97724] shadow-xl -translate-y-1 focus:outline-none focus:ring-2 focus:ring-[#D97724]';
          if (barEl) barEl.className = 'why-pillar-bar absolute top-0 left-0 right-0 h-1.5 bg-[#D97724] transition-all duration-300';
          if (iconEl) iconEl.className = 'why-pillar-icon w-11 h-11 rounded-xl bg-[#D97724] text-white flex items-center justify-center shadow-sm transition-colors duration-300';
          if (numEl) numEl.className = 'why-pillar-num text-xs font-extrabold tracking-widest text-[#D97724] transition-colors duration-300';
          if (titleEl) titleEl.className = 'why-pillar-title text-lg font-extrabold text-[#102B46] mb-2.5 transition-colors duration-300';
          if (descEl) descEl.className = 'why-pillar-desc text-sm text-slate-600 leading-relaxed transition-colors duration-300';
        } else {
          card.className = 'why-pillar-card group cursor-pointer relative overflow-hidden rounded-2xl p-6 transition-all duration-300 border bg-[#0B1F34]/90 text-white border-[#C5CBD1]/20 hover:border-[#D97724]/70 hover:bg-[#153657] focus:outline-none focus:ring-2 focus:ring-[#D97724]';
          if (barEl) barEl.className = 'why-pillar-bar absolute top-0 left-0 right-0 h-1.5 bg-transparent group-hover:bg-[#D97724]/60 transition-all duration-300';
          if (iconEl) iconEl.className = 'why-pillar-icon w-11 h-11 rounded-xl bg-[#D97724]/15 border border-[#D97724]/35 text-[#D97724] flex items-center justify-center transition-colors duration-300';
          if (numEl) numEl.className = 'why-pillar-num text-xs font-extrabold tracking-widest text-[#C5CBD1]/70 transition-colors duration-300';
          if (titleEl) titleEl.className = 'why-pillar-title text-lg font-extrabold text-white mb-2.5 transition-colors duration-300';
          if (descEl) descEl.className = 'why-pillar-desc text-sm text-slate-300 leading-relaxed transition-colors duration-300';
        }
      });
    };

    // Manufacturing Capabilities Interactive Cards
    window.selectCapabilityCard = function (selectedCard, code) {
      const cards = document.querySelectorAll('#capabilitiesCardsList .cap-card');
      cards.forEach(card => {
        const isActive = card === selectedCard;
        const cardCode = card.querySelector('.cap-badge') ? card.querySelector('.cap-badge').textContent.trim() : code;
        const titleEl = card.querySelector('.cap-title');
        const descEl = card.querySelector('.cap-desc');
        const badgeEl = card.querySelector('.cap-badge');
        const statusEl = card.querySelector('.cap-status');
        const meterEl = card.querySelector('.cap-meter');
        const trackEl = meterEl ? meterEl.parentElement : null;

        card.setAttribute('aria-pressed', String(isActive));
        card.classList.toggle('is-selected', isActive);

        if (isActive) {
          if (statusEl) {
            statusEl.textContent = 'Selected';
            statusEl.className = 'cap-status text-[10px] font-extrabold uppercase tracking-widest text-[#D97724]';
          }
          if (trackEl) trackEl.className = 'mt-3 h-1 w-full bg-[#102B46]/15 rounded-full overflow-hidden';
          if (meterEl) meterEl.className = 'cap-meter h-full w-full bg-[#D97724]';

          if (cardCode === '01') {
            if (titleEl) titleEl.className = 'cap-title text-base font-extrabold text-[#102B46]';
            if (descEl) descEl.className = 'cap-desc text-sm text-slate-700 leading-relaxed mt-1';
            if (badgeEl) badgeEl.className = 'cap-badge w-8 h-8 rounded-full bg-[#D97724] text-white font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5 shadow-md';
          } else if (cardCode === '02') {
            if (titleEl) titleEl.className = 'cap-title text-base font-extrabold text-[#102B46]';
            if (descEl) descEl.className = 'cap-desc text-sm text-slate-700 leading-relaxed mt-1';
            if (badgeEl) badgeEl.className = 'cap-badge w-8 h-8 rounded-md bg-[#D97724] text-white font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5 shadow-md';
          } else {
            if (titleEl) titleEl.className = 'cap-title text-base font-extrabold text-[#102B46]';
            if (descEl) descEl.className = 'cap-desc text-sm text-slate-700 leading-relaxed mt-1';
            if (badgeEl) badgeEl.className = 'cap-badge w-8 h-8 rounded-full bg-[#102B46] text-[#D97724] border-2 border-[#D97724] font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5 shadow-md';
          }
        } else {
          if (statusEl) {
            statusEl.textContent = 'Click';
            statusEl.className = 'cap-status text-[10px] font-extrabold uppercase tracking-widest text-[#C5CBD1]';
          }
          if (titleEl) titleEl.className = 'cap-title text-base font-bold text-white';
          if (descEl) descEl.className = 'cap-desc text-sm text-slate-200 leading-relaxed mt-1';
          if (trackEl) trackEl.className = 'mt-3 h-0.5 w-full bg-white/10 rounded-full overflow-hidden';

          if (cardCode === '01') {
            if (badgeEl) badgeEl.className = 'cap-badge w-8 h-8 rounded-full bg-[#D97724]/20 border border-[#D97724]/40 text-[#D97724] font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5';
            if (meterEl) meterEl.className = 'cap-meter h-full w-1/3 bg-[#D97724]/60';
          } else if (cardCode === '02') {
            if (badgeEl) badgeEl.className = 'cap-badge w-8 h-8 rounded-md bg-[#C5CBD1]/20 border border-[#C5CBD1]/40 text-[#FFFFFF] font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5';
            if (meterEl) meterEl.className = 'cap-meter h-full w-1/4 bg-[#C5CBD1]/50';
          } else {
            if (badgeEl) badgeEl.className = 'cap-badge w-8 h-8 rounded-full bg-white/10 border border-[#C5CBD1]/30 text-[#D97724] font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5';
            if (meterEl) meterEl.className = 'cap-meter h-full w-1/4 bg-[#D97724]/50';
          }
        }
      });
    };

    // 3. PRODUCT CATEGORY FILTERING & PRODUCT DETAIL MODAL
    let currentModalProductTitle = 'General Enquiry';

    // PERMANENT IMMUTABLE PRODUCT CATALOGUE REGISTRY
    // Locked with Object.freeze() so product names, descriptions, bullet points, and image URLs never change automatically.
    const EMI_LOCKED_PRODUCT_CATALOGUE = Object.freeze({
      "Roof Insulated Panels": Object.freeze({
        title: "Roof Insulated Panels",
        category: "Insulated Panel Systems",
        images: Object.freeze(["./images-products/product-01-40526c579404.webp"]),
        desc: "Trapezoidal insulated roof panels providing thermal insulation and weather protection for industrial and commercial roofing.",
        bullets: Object.freeze([
          "Low thermal conductivity for energy efficiency",
          "High load-bearing strength with lightweight construction",
          "Custom cut-to-length panels with compatible flashings and fasteners"
        ])
      }),
      "Wall Insulated Panels": Object.freeze({
        title: "Wall Insulated Panels",
        category: "Insulated Panel Systems",
        images: Object.freeze(["./images-products/product-02-0772b305021c.webp"]),
        desc: "Insulated wall panels with precision interlocking joints for industrial, commercial and temperature-controlled buildings.",
        bullets: Object.freeze([
          "Facing Options: Pre-painted GI / Aluminium.",
          "Insulation Core: PIR / PUR / PU.",
          "Applications: Industrial warehouses, commercial buildings, and insulated partitions."
        ])
      }),
      "Cold Room Panels": Object.freeze({
        title: "Cold Room Panels",
        category: "Insulated Panel Systems",
        images: Object.freeze(["./images-products/product-02-0772b305021c.webp"]),
        desc: "Insulated panels with tight joints for chillers, freezers and controlled-temperature storage.",
        bullets: Object.freeze([
          "Precision vapor-tight joint profile for thermal retention.",
          "Core Options: High-density PU / PIR foam.",
          "Applications: Chillers, freezers, cold storage rooms, and processing plants."
        ])
      }),
      "Single Skin Sheet – Aluminium": Object.freeze({
        title: "Single Skin Sheet – Aluminium",
        category: "Roofing & Cladding",
        images: Object.freeze(["./images-products/product-03-188bbc9141f3.webp"]),
        desc: "Lightweight aluminium profile sheets for durable roofing and wall cladding, available in customised profiles and finishes.",
        bullets: Object.freeze([
          "Product Type: Aluminium Single Skin Sheets",
          "Material: Aluminium",
          "Available Profiles: 35/200, 45/250 and 45/150",
          "Thickness: 0.20 mm to 7.00 mm",
          "Sheet Length: As per customer requirements.",
          "Colours: Available as per customer requirements.",
          "Surface Finish: Available as per customer requirements.",
          "Customisation: Profile, thickness, length, colour and finish can be customised to suit project needs.",
          "Applications: Industrial buildings, warehouses, factories, commercial buildings, roofing and wall cladding."
        ])
      }),
      "Single Skin Sheet – GI": Object.freeze({
        title: "Single Skin Sheet – GI",
        category: "Roofing & Cladding",
        images: Object.freeze(["./images-products/product-04-8c3e1f06faac.webp"]),
        desc: "Galvanised steel profile sheets for durable, corrosion-resistant roofing and wall cladding.",
        bullets: Object.freeze([
          "Product Type: GI (Galvanised Iron) Single Skin Sheets",
          "Material: Galvanised Steel",
          "Available Profiles: 35/200, 45/250 and 45/150",
          "Thickness: 0.20 mm to 7.00 mm",
          "Sheet Length: As per customer requirements.",
          "Colours: Available as per customer requirements.",
          "Surface Finish: Available as per customer requirements.",
          "Customisation: Profile, thickness, length, colour and finish can be customised to suit project needs.",
          "Applications: Industrial buildings, warehouses, factories, commercial buildings, roofing and wall cladding."
        ])
      }),
      "Tile Profile Sheet – Aluminium": Object.freeze({
        title: "Tile Profile Sheet – Aluminium",
        category: "Roofing & Cladding",
        images: Object.freeze(["./images-products/product-05-8bd2abf5c72e.webp"]),
        desc: "Lightweight aluminium tile-profile sheets combining the appearance of traditional tiles with metal roofing performance.",
        bullets: Object.freeze([
          "Product Type: Aluminium Tile Profile Sheets",
          "Material: Aluminium",
          "Available Profile: 42/200",
          "Thickness: 0.20 mm to 7.00 mm",
          "Sheet Length: As per customer requirements.",
          "Colours: Available as per customer requirements.",
          "Surface Finish: Available as per customer requirements.",
          "Customisation: Profile, thickness, length, colour and finish can be customised to suit project needs.",
          "Applications: Residential buildings, commercial buildings, industrial buildings, warehouses, roofing and architectural applications."
        ])
      }),
      "Tile Profile Sheet – GI": Object.freeze({
        title: "Tile Profile Sheet – GI",
        category: "Roofing & Cladding",
        images: Object.freeze(["./images-products/product-06-1bcc51bf682e.webp"]),
        desc: "Galvanised steel tile-profile sheets offering a traditional tiled appearance and durable roofing performance.",
        bullets: Object.freeze([
          "Product Type: GI Tile Profile Sheets",
          "Material: Galvanised Steel",
          "Available Profile: 42/200",
          "Thickness: 0.20 mm to 7.00 mm",
          "Sheet Length: As per customer requirements.",
          "Colours: Available as per customer requirements.",
          "Surface Finish: Available as per customer requirements.",
          "Customisation: Profile, thickness, length, colour and finish can be customised to suit project needs.",
          "Applications: Residential buildings, commercial buildings, industrial buildings, warehouses, roofing and architectural applications."
        ])
      }),
      "Composite Panel": Object.freeze({
        title: "Composite Panel Roof & Wall",
        category: "Insulated Panel Systems",
        images: Object.freeze(["./images-products/product-07-5e7786e3390a.webp", "./images-products/product-08-e7cba91ef4fd.webp", "./images-products/product-09-93d2952edfd7.webp"]),
        desc: "Insulated composite roof and wall panels with durable metal facings and PIR, PUR or rock wool cores for thermal insulation and weather protection.",
        bullets: Object.freeze([
          "Product Type: Insulated Composite Roof & Wall Panels",
          "Facing Material: Pre-Painted GI / Aluminium / Foil",
          "Insulation Core: PIR / PUR / ROCKWOOL",
          "Core Density: As per customer requirements.",
          "Panel Thickness: 40 mm, 50 mm, 75 mm, 100 mm, 125 mm and 150 mm.",
          "Standard Panel Width: 1000 mm (1 metre).",
          "Roof Panel Profiles: 35/200, 45/250 and 45/150",
          "Wall Panel Profile: As per customer requirements.",
          "Panel Length: As per customer requirements.",
          "Colour Options: Available as per customer requirements.",
          "Surface Finish: Available as per customer requirements.",
          "Applications: Industrial buildings, warehouses, factories and commercial buildings."
        ])
      }),
      "Tile Roof Panel": Object.freeze({
        title: "Tile Roof Panels",
        category: "Insulated Panels",
        images: Object.freeze(["./images-products/product-10-6e0ceb3d52d2.webp", "./images-products/product-11-110bbd263223.webp"]),
        desc: "Insulated tile-profile roof panels combining traditional tile aesthetics with thermal insulation and weather protection.",
        bullets: Object.freeze([
          "Product Type: Insulated Tile Roof Panels",
          "Facing Material: Pre-Painted GI / Aluminium / Foil",
          "Insulation Core: PUR",
          "Panel Thickness: 50 mm",
          "Standard Panel Width: 1000 mm (1 metre)",
          "Roof Panel Profile: 42/200",
          "Panel Length: As per customer requirements.",
          "Colour Options: Available as per customer requirements.",
          "Surface Finish: Available as per customer requirements.",
          "Applications: Residential buildings, commercial buildings, industrial buildings, warehouses and roofing systems."
        ])
      }),
      "Tongue and Groove Wall Panel": Object.freeze({
        title: "Tongue & Groove Wall Panels",
        category: "Insulated Panels",
        images: Object.freeze(["./images-products/product-12-814626137c95.webp"]),
        desc: "Insulated wall panels with secure tongue-and-groove joints for a neat finish and efficient thermal insulation.",
        bullets: Object.freeze([
          "Product Type: Insulated Tongue & Groove Wall Panels",
          "Facing Material: Pre-Painted GI / Aluminium",
          "Insulation Core: PIR / PUR / ROCKWOOL",
          "Panel Profiles: Micro Rib / Macro Rib",
          "Panel Thickness: 40 mm, 50 mm, 75 mm, 100 mm, 125 mm, 150 mm and 200 mm.",
          "Panel Length: As per customer requirements.",
          "Colour Options: Available as per customer requirements.",
          "Surface Finish: Available as per customer requirements.",
          "Applications: Industrial buildings, warehouses, factories, commercial buildings, cold rooms and partition walls."
        ])
      }),
      "Concealed Fastener Wall Panel": Object.freeze({
        title: "Concealed Fastener Wall Panels",
        category: "Insulated Panels",
        images: Object.freeze(["./images-products/product-13-0074ff3e6cab.webp", "./images-products/product-14-25dad758a296.webp"]),
        desc: "Insulated wall panels with hidden fixings for a clean exterior finish and thermal performance.",
        bullets: Object.freeze([
          "Product Type: Insulated Concealed Fastener Wall Panels",
          "Facing Material: Pre-Painted GI / Aluminium",
          "Insulation Core: PIR / PUR / ROCKWOOL",
          "Panel Thickness: 50 mm, 75 mm, 100 mm, 125 mm, 150 mm and 200 mm.",
          "Available Panel Widths: 600 mm, 800 mm and 1000 mm.",
          "Panel Length: As per customer requirements.",
          "Colour Options: Available as per customer requirements.",
          "Surface Finish: Available as per customer requirements.",
          "Applications: Industrial buildings, warehouses, factories, commercial buildings and external wall cladding systems."
        ])
      }),
      "Slip Joint Panel": Object.freeze({
        title: "Slip Joint Wall Panels",
        category: "Insulated Panels",
        images: Object.freeze(["./images-products/product-15-755da19639b1.webp"]),
        desc: "Insulated slip-joint wall panels designed for seamless wall cladding and thermal insulation.",
        bullets: Object.freeze([
          "Product Type: Insulated Slip Joint Wall Panels",
          "Facing Material: Pre-Painted GI / Aluminium",
          "Insulation Core: PIR",
          "Panel Thickness: 75 mm, 100 mm, 125 mm and 150 mm.",
          "Panel Length: As per customer requirements.",
          "Colour Options: Available as per customer requirements.",
          "Surface Finish: Available as per customer requirements.",
          "Applications: Industrial buildings, warehouses, factories, commercial buildings and external wall cladding systems."
        ])
      }),
      "Cam Lock Panel": Object.freeze({
        title: "Cam Lock Panels",
        category: "Insulated Panels",
        images: Object.freeze(["./images-products/product-16-165d9428e22e.webp"]),
        desc: "Insulated cam-lock panels with secure joints for cold rooms and temperature-controlled environments.",
        bullets: Object.freeze([
          "Product Type: Insulated Cam Lock Wall Panels",
          "Facing Material: Pre-Painted GI / Aluminium",
          "Insulation Core: PIR / PUR",
          "Panel Thickness: 75 mm, 100 mm, 125 mm and 150 mm.",
          "Panel Length: As per customer requirements.",
          "Colour Options: Available as per customer requirements.",
          "Surface Finish: Available as per customer requirements.",
          "Applications: Cold rooms, cold storage facilities, food processing units, industrial buildings and temperature-controlled facilities."
        ])
      }),
      "Floor Panel": Object.freeze({
        title: "Floor Panels",
        category: "Insulated Panels",
        images: Object.freeze(["./images-products/product-17-79398eb7822e.webp"]),
        desc: "Insulated floor panels for thermal insulation and load support in temperature-controlled facilities.",
        bullets: Object.freeze([
          "Product Type: Insulated Floor Panels",
          "Facing Material: Pre-Painted GI / Aluminium",
          "Insulation Core: PUR",
          "Panel Thickness: 50 mm, 75 mm and 100 mm.",
          "Panel Length: As per customer requirements.",
          "Colour Options: Available as per customer requirements.",
          "Surface Finish: Available as per customer requirements.",
          "Applications: Cold rooms, cold storage facilities, food processing units, industrial buildings and temperature-controlled facilities."
        ])
      }),
      "Floor Decking Sheet": Object.freeze({
        title: "Floor Decking Sheet",
        category: "Floor Decking Profile",
        images: Object.freeze(["./images-products/product-18-301be3980103.webp"]),
        desc: "Profiled steel decking sheets for composite concrete floor slabs in industrial and commercial buildings.",
        bullets: Object.freeze([
          "Product Type: GI Floor Decking Sheets",
          "Material: Galvanised Iron (GI) / Galvanised Steel",
          "Available Profiles: 35/200, 45/150 and 45/250",
          "Sheet Thickness: 0.20 mm to 2.00 mm",
          "Sheet Length: As per customer requirements.",
          "Surface Finish: Galvanised Finish.",
          "Customisation: Profile, thickness and length can be customised to suit project requirements.",
          "Applications: Multi-storey buildings, commercial buildings, industrial buildings, warehouses and composite floor systems."
        ])
      }),
      "Hot Rolled Sheets": Object.freeze({
        title: "Hot Rolled Sheets",
        category: "Hot Rolled Steel Building",
        images: Object.freeze(["./images-products/product-19-88f61f765cbc.webp"]),
        desc: "Hot-rolled steel sheets for structural fabrication and heavy-duty industrial applications.",
        bullets: Object.freeze([
          "Product Type: Hot Rolled Steel Sheets",
          "Material: Hot Rolled Carbon Steel",
          "Thickness: As per customer requirements.",
          "Sheet Width: As per customer requirements.",
          "Sheet Length: As per customer requirements.",
          "Surface Finish: Mill Finish (as rolled).",
          "Customisation: Available as per project requirements.",
          "Applications: Structural fabrication, industrial equipment, construction, manufacturing, warehouses and general engineering applications."
        ])
      }),
      "Cold Rolled Sheets": Object.freeze({
        title: "Cold Rolled Sheets",
        category: "Hot Rolled Steel Building",
        images: Object.freeze(["./images-products/product-20-7ef6de18da8f.webp"]),
        desc: "Smooth, dimensionally accurate cold-rolled steel sheets for precision fabrication and industrial applications.",
        bullets: Object.freeze([
          "Product Type: Cold Rolled Steel Sheets",
          "Material: Cold Rolled Steel",
          "Thickness: As per customer requirements.",
          "Sheet Width: As per customer requirements.",
          "Sheet Length: As per customer requirements.",
          "Surface Finish: Smooth and uniform surface finish.",
          "Customisation: Available as per project requirements.",
          "Applications: Automotive components, electrical appliances, furniture, industrial equipment, construction and general fabrication."
        ])
      }),
      "GI Sheets": Object.freeze({
        title: "GI Sheets",
        category: "Hot Rolled Steel Building",
        images: Object.freeze(["./images-products/product-21-02e8a5605db3.webp"]),
        desc: "Galvanised steel sheets for roofing, wall cladding and general industrial fabrication.",
        bullets: Object.freeze([
          "Product Type: Galvanised Iron (GI) Sheets",
          "Material: Galvanised Steel",
          "Thickness: As per customer requirements.",
          "Sheet Width: As per customer requirements.",
          "Sheet Length: As per customer requirements.",
          "Surface Finish: Zinc-coated galvanised finish.",
          "Customisation: Thickness, width and length as per project requirements.",
          "Applications: Roofing, wall cladding, industrial buildings, warehouses, factories, commercial buildings and general fabrication."
        ])
      }),
      "PU Duct Foam Board": Object.freeze({
        title: "PU Duct Foam Board",
        category: "Panel Related Products",
        images: Object.freeze(["./images-products/product-22-7cb7aa27558d.webp"]),
        desc: "Polyurethane foam boards for HVAC duct insulation and thermal insulation.",
        bullets: Object.freeze([
          "Product Type: PU Duct Foam Board",
          "Insulation Core: PUR",
          "Board Thickness: 20 mm",
          "Standard Board Width: 1200 mm (1.2 metres).",
          "Board Length: As per customer requirements.",
          "Applications: HVAC duct insulation, air conditioning systems, ventilation systems and thermal insulation applications."
        ])
      }),
      "PU Foam Board": Object.freeze({
        title: "PU Foam Board",
        category: "Panel Related Products",
        images: Object.freeze(["./images-products/product-23-d83361ccee7d.webp"]),
        desc: "Polyurethane foam boards for building, industrial, HVAC and cold-room insulation.",
        bullets: Object.freeze([
          "Product Type: PU Foam Board",
          "Insulation Core: PUR",
          "Board Thickness: 50 mm, 75 mm and 100 mm.",
          "Available Board Widths: 1000 mm and 1200 mm.",
          "Board Length: As per customer requirements.",
          "Applications: Industrial insulation, building insulation, HVAC systems, cold rooms and thermal insulation applications."
        ])
      }),
      "Single Skin Skylight": Object.freeze({
        title: "Single Skin Skylight",
        category: "Panel Related Products",
        images: Object.freeze(["./images-products/product-24-a719746da15b.webp"]),
        desc: "Single-skin GRP skylight sheets that introduce natural daylight into industrial and commercial roofing.",
        bullets: Object.freeze([
          "Product Type: Single Skin Skylight Sheets",
          "Material: GRP (Glass Reinforced Polyester)",
          "Available Profiles: 35/200, 45/150 and 45/250",
          "Sheet Thickness: As per customer requirements.",
          "Sheet Length: As per customer requirements.",
          "Colour Options: Available as per customer requirements.",
          "Light Transmission: Available as per product specifications.",
          "Applications: Industrial buildings, warehouses, factories, commercial buildings and natural daylight roofing systems."
        ])
      }),
      "Double Skin Skylight": Object.freeze({
        title: "Double Skin Skylight",
        category: "Panel Related Products",
        images: Object.freeze(["./images-products/product-25-38319c8c6666.webp"]),
        desc: "Double-skin skylight panels for natural daylight in insulated roofing systems.",
        bullets: Object.freeze([
          "Product Type: Double Skin Skylight Panels",
          "Facing Material: GRP (Glass Reinforced Polyester)",
          "Insulation Core: PUR",
          "Available Profiles: 35/200, 45/150 and 45/250",
          "Panel Thickness: 50 mm, 75 mm, 100 mm, 125 mm and 150 mm.",
          "Panel Length: As per customer requirements.",
          "Light Transmission: Available as per product specifications.",
          "Applications: Industrial buildings, warehouses, factories, commercial buildings and insulated roofing systems."
        ])
      }),
      "Cap Trim": Object.freeze({
        title: "Cap Trim",
        category: "Flashings",
        images: Object.freeze(["./images-products/product-26-3959f86631ff.webp"]),
        desc: "Metal cap trims cover exposed roof edges, joints and connections for a neat, protective finish.",
        bullets: Object.freeze([
          "Material Options: GI / Aluminium / Aluzinc.",
          "Profile & Design: As per customer requirements.",
          "Thickness & Dimensions: As per customer requirements.",
          "Colour & Finish: As per customer requirements.",
          "Customisation: Available as per project requirements.",
          "Applications: Roofing systems, wall cladding, roof edges and building finishing works."
        ])
      }),
      "Corner Trim": Object.freeze({
        title: "Corner Trim",
        category: "Flashings",
        images: Object.freeze(["./images-products/product-27-d9c7476720f9.webp"]),
        desc: "Metal trims protect internal and external roofing and cladding corners for a clean finish.",
        bullets: Object.freeze([
          "Product Type: Metal Corner Trims.",
          "Material Options: GI / Aluminium / Aluzinc, as per customer requirements.",
          "Profile & Design: Internal / External Corner Trims.",
          "Thickness & Dimensions: As per customer requirements.",
          "Colour Options: As per customer requirements.",
          "Surface Finish: As per customer requirements.",
          "Customisation: Shape, dimensions, material and finish can be customised to suit project requirements.",
          "Applications: Internal corners, external corners, roofing systems, wall cladding and building finishing works."
        ])
      }),
      "Eave Gutter": Object.freeze({
        title: "Eave Gutter",
        category: "Flashings",
        images: Object.freeze(["./images-products/product-28-4f68580eeb44.webp"]),
        desc: "Metal eave gutters collect roof runoff and channel rainwater into drainage systems.",
        bullets: Object.freeze([
          "Product Type: Metal Eave Gutters.",
          "Material Options: GI / Aluminium / Aluzinc, as per customer requirements.",
          "Profile & Design: As per customer requirements.",
          "Thickness & Dimensions: As per customer requirements.",
          "Colour Options: As per customer requirements.",
          "Surface Finish: As per customer requirements.",
          "Customisation: Shape, dimensions, material and finish can be customised to suit project requirements.",
          "Applications: Industrial buildings, warehouses, factories, commercial buildings and roof drainage systems."
        ])
      }),
      "Door Hood Trim": Object.freeze({
        title: "Door Hood Trim",
        category: "Flashings",
        images: Object.freeze(["./images-products/product-29-4ccb37a03145.webp"]),
        desc: "Metal door hood trims help direct rainwater away from entrances while providing a neat finish.",
        bullets: Object.freeze([
          "Product Type: Metal Door Hood Trims.",
          "Material Options: GI / Aluminium / Aluzinc, as per customer requirements.",
          "Profile & Design: As per customer requirements.",
          "Thickness & Dimensions: As per customer requirements.",
          "Colour Options: As per customer requirements.",
          "Surface Finish: As per customer requirements.",
          "Customisation: Shape, dimensions, material and finish can be customised to suit project requirements.",
          "Applications: Door openings, building entrances, industrial facilities, warehouses and commercial buildings."
        ])
      }),
      "Drip Trim": Object.freeze({
        title: "Drip Trim",
        category: "Flashings",
        images: Object.freeze(["./images-products/product-30-21ce96c76eda.webp"]),
        desc: "Metal drip trims direct rainwater away from exposed roof edges, wall surfaces and openings.",
        bullets: Object.freeze([
          "Product Type: Metal Drip Trims.",
          "Material Options: GI / Aluminium / Aluzinc, as per customer requirements.",
          "Profile & Design: As per customer requirements.",
          "Thickness & Dimensions: As per customer requirements.",
          "Colour Options: As per customer requirements.",
          "Surface Finish: As per customer requirements.",
          "Customisation: Shape, dimensions, material and finish can be customised to suit project requirements.",
          "Applications: Roof edges, wall cladding, fascias, parapets and building finishing works."
        ])
      }),
      "Down Spout": Object.freeze({
        title: "Down Spout",
        category: "Flashings",
        images: Object.freeze(["./images-products/product-31-7c0404b7409d.webp"]),
        desc: "Metal downspouts channel rainwater from roof gutters to designated drainage systems.",
        bullets: Object.freeze([
          "Product Type: Metal Downspouts.",
          "Material Options: GI / Aluminium / Aluzinc, as per customer requirements.",
          "Profile & Design: Round / Rectangular, as per customer requirements.",
          "Thickness & Dimensions: As per customer requirements.",
          "Colour Options: As per customer requirements.",
          "Surface Finish: As per customer requirements.",
          "Customisation: Shape, dimensions, material and finish can be customised to suit project requirements.",
          "Applications: Industrial buildings, warehouses, factories, commercial buildings and roof drainage systems."
        ])
      }),
      "Gable Trim": Object.freeze({
        title: "Gable Trim",
        category: "Flashings",
        images: Object.freeze(["./images-products/product-32-d1935aa254a2.webp"]),
        desc: "Metal gable trims protect the sloping edges of pitched roofs and provide a neat finish.",
        bullets: Object.freeze([
          "Product Type: Metal Gable Trims.",
          "Material Options: GI / Aluminium / Aluzinc, as per customer requirements.",
          "Profile & Design: As per customer requirements.",
          "Thickness & Dimensions: As per customer requirements.",
          "Colour Options: As per customer requirements.",
          "Surface Finish: As per customer requirements.",
          "Customisation: Shape, dimensions, material and finish can be customised to suit project requirements.",
          "Applications: Pitched roofs, industrial buildings, warehouses, commercial buildings and roofing systems."
        ])
      }),
      "Expansion Joint Trim": Object.freeze({
        title: "Expansion Joint Trim",
        category: "Flashings",
        images: Object.freeze(["./images-products/product-33-59b1949aabc8.webp"]),
        desc: "Metal joint trims cover joints between roofing sheets and cladding panels for a clean transition.",
        bullets: Object.freeze([
          "Product Type: Metal Joint Trims.",
          "Material Options: GI / Aluminium / Aluzinc, as per customer requirements.",
          "Profile & Design: As per customer requirements.",
          "Thickness & Dimensions: As per customer requirements.",
          "Colour Options: As per customer requirements.",
          "Surface Finish: As per customer requirements.",
          "Customisation: Shape, dimensions, material and finish can be customised to suit project requirements.",
          "Applications: Roofing joints, wall cladding connections, industrial buildings, warehouses and commercial facilities."
        ])
      }),
      "Eave Trim": Object.freeze({
        title: "Eave Trim",
        category: "Flashings",
        images: Object.freeze(["./images-products/product-34-d00beed7a100.webp"]),
        desc: "Metal eave trims protect lower roof edges and create a clean transition to the building façade.",
        bullets: Object.freeze([
          "Product Type: Metal Eave Trims.",
          "Material Options: GI / Aluminium / Aluzinc, as per customer requirements.",
          "Profile & Design: As per customer requirements.",
          "Thickness & Dimensions: As per customer requirements.",
          "Colour Options: As per customer requirements.",
          "Surface Finish: As per customer requirements.",
          "Customisation: Shape, dimensions, material and finish can be customised to suit project requirements.",
          "Applications: Roofing systems, industrial buildings, warehouses, factories and commercial buildings."
        ])
      }),
      "Valley Gutter": Object.freeze({
        title: "Valley Gutter",
        category: "Flashings",
        images: Object.freeze(["./images-products/product-35-4f01f005a827.webp"]),
        desc: "Metal valley gutters collect and direct rainwater where two roof slopes meet.",
        bullets: Object.freeze([
          "Product Type: Metal Valley Gutters.",
          "Material Options: GI / Aluminium / Aluzinc, as per customer requirements.",
          "Profile & Design: As per customer requirements.",
          "Thickness & Dimensions: As per customer requirements.",
          "Colour Options: As per customer requirements.",
          "Surface Finish: As per customer requirements.",
          "Customisation: Shape, dimensions, material and finish can be customised to suit project requirements.",
          "Applications: Pitched roofs, industrial buildings, warehouses, factories and commercial roofing systems."
        ])
      }),
      "Framed Opening Trim": Object.freeze({
        title: "Framed Opening Trim",
        category: "Flashings",
        images: Object.freeze(["./images-products/product-36-6f3117e28163.webp"]),
        desc: "Metal trims finish and protect the edges around doors, windows and other building openings.",
        bullets: Object.freeze([
          "Product Type: Metal Framed Opening Trims.",
          "Material Options: GI / Aluminium / Aluzinc, as per customer requirements.",
          "Profile & Design: As per customer requirements.",
          "Thickness & Dimensions: As per customer requirements.",
          "Colour Options: As per customer requirements.",
          "Surface Finish: As per customer requirements.",
          "Customisation: Shape, dimensions, material and finish can be customised to suit project requirements.",
          "Applications: Door openings, window openings, wall cladding systems, industrial buildings and commercial facilities."
        ])
      }),
      "Valley Gutter Parapet Wall": Object.freeze({
        title: "Valley Gutter Parapet Wall",
        category: "Flashings",
        images: Object.freeze(["./images-products/product-37-7e9dc3afe456.webp"]),
        desc: "Metal valley gutters channel rainwater from roof areas enclosed by parapet walls.",
        bullets: Object.freeze([
          "Product Type: Metal Valley Gutters – Parapet Wall.",
          "Material Options: GI / Aluminium / Aluzinc, as per customer requirements.",
          "Profile & Design: As per project requirements.",
          "Thickness & Dimensions: As per customer requirements.",
          "Colour Options: As per customer requirements.",
          "Surface Finish: As per customer requirements.",
          "Customisation: Shape, dimensions, material and finish can be customised to suit project requirements.",
          "Applications: Parapet wall roofs, industrial buildings, warehouses, factories and commercial roofing systems."
        ])
      }),
      "Butyl Sealant Tape": Object.freeze({
        title: "Butyl Sealant Tape",
        category: "Accessories",
        images: Object.freeze(["./images-products/product-67-5e3da365e35c.webp"]),
        desc: "Flexible butyl sealing tape helps protect roofing and cladding joints, overlaps and connections against water and air infiltration.",
        bullets: Object.freeze([
          "Product Type: Butyl Sealant Tape.",
          "Applications: Roofing sheet overlaps, wall cladding joints, flashing connections, metal panel joints and general weather sealing."
        ])
      }),
      "Filler Block": Object.freeze({
        title: "Filler Block",
        category: "Accessories",
        images: Object.freeze(["./images-products/product-39-979ab97a90df.webp"]),
        desc: "Profiled foam closures help seal gaps beneath roofing sheets and around panel connections.",
        bullets: Object.freeze([
          "Product Type: Profiled Foam Filler Blocks.",
          "Applications: Metal roofing sheets, wall cladding systems, roof eaves, ridges and panel closures."
        ])
      }),
      "Purlin Tape": Object.freeze({
        title: "Purlin Tape",
        category: "Accessories",
        images: Object.freeze(["./images-products/product-68-a5512d9f363a.webp"]),
        desc: "Cushioning and sealing tape installed between roofing sheets and supporting purlins.",
        bullets: Object.freeze([
          "Product Type: Purlin Sealing Tape.",
          "Applications: Metal roofing systems, roof sheeting, purlin connections and industrial buildings."
        ])
      }),
      "Bolt Assembly": Object.freeze({
        title: "Bolt Assembly",
        category: "Accessories",
        images: Object.freeze(["./images-products/product-42-52144b506095.webp"]),
        desc: "Bolt assemblies provide secure fastening between metal panels and supporting structures.",
        bullets: Object.freeze([
          "Product Type: Bolt Assemblies.",
          "Applications: Roofing systems, wall cladding, sandwich panel installation and general construction."
        ])
      }),
      "Shear Stud": Object.freeze({
        title: "Shear Stud",
        category: "Accessories",
        images: Object.freeze(["./images-products/product-43-48489e76e47e.webp"]),
        desc: "Welded steel connectors help transfer shear forces between steel beams and concrete slabs.",
        bullets: Object.freeze([
          "Product Type: Shear Studs.",
          "Applications: Composite floor decking, steel beams, concrete slabs and structural steel construction."
        ])
      }),
      "Threaded Rod": Object.freeze({
        title: "Threaded Rod",
        category: "Accessories",
        images: Object.freeze(["./images-products/product-44-ee2f7b3aae7a.webp"]),
        desc: "Continuously threaded rods for fastening, suspension and support applications.",
        bullets: Object.freeze([
          "Product Type: Threaded Rods.",
          "Applications: HVAC installations, cable tray supports, suspended ceilings, pipe supports and general construction."
        ])
      }),
      "Anchor Bolt": Object.freeze({
        title: "Anchor Bolt",
        category: "Accessories",
        images: Object.freeze(["./images-products/product-45-c34591f62d77.webp"]),
        desc: "Anchor bolts securely connect structural elements, equipment and supports to concrete foundations.",
        bullets: Object.freeze([
          "Product Type: Anchor Bolts.",
          "Applications: Concrete foundations, structural steel connections, equipment installation and industrial construction."
        ])
      }),
      "Blind Rivets": Object.freeze({
        title: "Blind Rivets",
        category: "Accessories",
        images: Object.freeze(["./images-products/product-46-9c181796d6b6.webp"]),
        desc: "Blind rivets provide secure fastening where access is available from only one side.",
        bullets: Object.freeze([
          "Product Type: Blind Rivets (Pop Rivets).",
          "Applications: Roofing sheets, wall cladding, metal fabrication, sheet metal assembly and general construction."
        ])
      }),
      "Roof Ventilation Fan": Object.freeze({
        title: "Roof Ventilation Fan",
        category: "Accessories",
        images: Object.freeze(["./images-products/product-47-1a82cadc6d2c.webp"]),
        desc: "Roof-mounted ventilation fans support air circulation and help reduce indoor heat build-up.",
        bullets: Object.freeze([
          "Product Type: Roof Ventilation Fans.",
          "Applications: Factories, warehouses, workshops, industrial buildings and commercial facilities."
        ])
      }),
      "GRP Down Spout": Object.freeze({
        title: "GRP Down Spout",
        category: "Accessories",
        images: Object.freeze(["./images-products/product-69-ca3c4d2306a7.webp"]),
        desc: "Lightweight, corrosion-resistant GRP downspouts channel roof rainwater to drainage systems in round and rectangular configurations.",
        bullets: Object.freeze([
          "Product Type: GRP Downspouts.",
          "Applications: Industrial buildings, warehouses, factories, commercial buildings and roof drainage systems."
        ])
      }),
      "Surface Protection Film & Printed Tapes": Object.freeze({
        title: "Surface Protection Film & Printed Tapes",
        category: "Accessories",
        images: Object.freeze(["./images-products/product-49-cf07bd203eb5.webp"]),
        desc: "Protective films and printed tapes help protect metal surfaces during handling, storage and transportation.",
        bullets: Object.freeze([
          "Product Type: Surface Protection Films & Printed Tapes.",
          "Applications: GI sheets, aluminium sheets, sandwich panels, roofing sheets, wall cladding panels and metal surface protection."
        ])
      }),
      "Saddle Washer": Object.freeze({
        title: "Saddle Washer",
        category: "Accessories",
        images: Object.freeze(["./images-products/product-50-4b48ed473519.webp"]),
        desc: "Shaped washers distribute fastening pressure over roofing and cladding profiles.",
        bullets: Object.freeze([
          "Product Type: Saddle Washers.",
          "Applications: Metal roofing sheets, profiled cladding systems and sandwich panel installations."
        ])
      }),
      "Roofing Screw": Object.freeze({
        title: "Roofing Screw",
        category: "Accessories",
        images: Object.freeze(["./images-products/product-51-e50a2b9be6cb.webp"]),
        desc: "Roofing screws securely fasten metal sheets and insulated panels to supporting structures.",
        bullets: Object.freeze([
          "Product Type: Roofing Screws.",
          "Applications: Metal roofing sheets, wall cladding, sandwich panels and steel structures."
        ])
      }),
      "GRP Soaker Panel": Object.freeze({
        title: "GRP Soaker Panel",
        category: "Accessories",
        images: Object.freeze(["./images-products/product-52-1c85b04ca4e7.webp"]),
        desc: "GRP soaker panels provide weatherproofing around roof junctions and skylight installations.",
        bullets: Object.freeze([
          "Product Type: GRP Soaker Panels",
          "Applications: Roofing systems, skylight installations, roof junctions and weatherproofing applications."
        ])
      }),
      "Skylight Panel": Object.freeze({
        title: "Skylight Panel",
        category: "Accessories",
        images: Object.freeze(["./images-products/product-53-b45196228fa2.webp"]),
        desc: "Skylight panels introduce natural daylight into industrial and commercial roofing.",
        bullets: Object.freeze([
          "Product Type: Skylight Panels",
          "Applications: Roofing systems, industrial buildings, warehouses, factories and commercial buildings"
        ])
      }),
      "Z Purlin": Object.freeze({
        title: "Z Purlin",
        category: "Z & C Purlins",
        images: Object.freeze(["./images-products/product-54-006ce1063904.webp"]),
        desc: "Precision roll-formed galvanised Z purlins for secondary structural support of roofing and wall cladding.",
        bullets: Object.freeze([
          "Product Type: Z Purlins.",
          "Material: Galvanized Steel (GI), as per project requirements.",
          "Section Profile: Z-Section.",
          "Depth / Flange / Lip Dimensions: As per customer requirements.",
          "Thickness: As per customer requirements.",
          "Length: Cut to project-required lengths.",
          "Punching: Pre-punched holes, as per customer drawings.",
          "Surface Finish: Galvanized Zinc Coating, as per project requirements.",
          "Customisation: Dimensions, thickness, length and hole punching can be customised to meet project specifications.",
          "Applications: Steel buildings, warehouses, factories, industrial sheds, roof framing and wall girt systems."
        ])
      }),
      "C Purlin": Object.freeze({
        title: "C Purlin",
        category: "Z & C Purlins",
        images: Object.freeze(["./images-products/product-55-6850bee0e477.webp"]),
        desc: "Cold-formed C purlins provide secondary structural support for roofing and wall cladding.",
        bullets: Object.freeze([
          "Product Type: C Purlins.",
          "Material: Galvanized Steel (GI), as per customer requirements.",
          "Profile: C-Shaped Steel Section.",
          "Thickness: As per customer requirements.",
          "Section Dimensions: As per customer requirements.",
          "Length: As per customer requirements.",
          "Coating: As per customer requirements.",
          "Customisation: Section size, thickness and length can be selected to meet project specifications.",
          "Applications: Industrial buildings, warehouses, factories, steel structures and roofing and wall cladding support systems."
        ])
      }),
      "MS Round Pipe": Object.freeze({
        title: "MS Round Pipes – Circular Hollow Sections (CHS)",
        category: "Pipe and Tubes",
        images: Object.freeze(["./images-products/product-56-4fbf1be05f2b.webp"]),
        desc: "Mild steel circular hollow sections for structural fabrication and general engineering.",
        bullets: Object.freeze([
          "Product Type: MS Round Pipes / MS Circular Hollow Sections (CHS)",
          "Material: Mild Steel (MS)",
          "Shape: Circular / Round",
          "Outer Diameter: As per customer requirements.",
          "Wall Thickness: As per customer requirements.",
          "Pipe Length: As per customer requirements.",
          "Surface Finish: As per customer requirements.",
          "Grade: As per customer requirements.",
          "Applications: Structural fabrication, construction, industrial frameworks, handrails and general engineering works."
        ])
      }),
      "GI Round Pipe": Object.freeze({
        title: "GI Round Pipes – Circular Hollow Sections (CHS)",
        category: "Pipe and Tubes",
        images: Object.freeze(["./images-products/product-57-57f59becd70f.webp"]),
        desc: "Galvanised circular hollow sections for corrosion-resistant structural and fabrication applications.",
        bullets: Object.freeze([
          "Product Type: GI Round Pipes / GI Circular Hollow Sections (CHS)",
          "Material: Galvanised Steel",
          "Shape: Circular / Round",
          "Outer Diameter: As per customer requirements.",
          "Wall Thickness: As per customer requirements.",
          "Pipe Length: As per customer requirements.",
          "Surface Finish: Zinc-coated galvanised finish.",
          "Grade: As per customer requirements.",
          "Applications: Structural fabrication, construction, industrial frameworks, fencing, handrails and general engineering works."
        ])
      }),
      "MS Square Tube": Object.freeze({
        title: "MS Square Tubes – MS Square Hollow Sections (SHS)",
        category: "Pipe and Tubes",
        images: Object.freeze(["./images-products/product-58-8256bfe775e6.webp"]),
        desc: "Mild steel square hollow sections for structural fabrication and general engineering.",
        bullets: Object.freeze([
          "Product Type: MS Square Tubes / MS Square Hollow Sections (SHS)",
          "Material: Mild Steel (MS)",
          "Shape: Square",
          "Outer Dimensions: As per customer requirements.",
          "Wall Thickness: As per customer requirements.",
          "Tube Length: As per customer requirements.",
          "Surface Finish: As per customer requirements.",
          "Grade: As per customer requirements.",
          "Applications: Structural fabrication, construction, industrial frameworks, building structures, support frames and general engineering works."
        ])
      }),
      "GI Square Tube": Object.freeze({
        title: "GI Square Tubes – GI Square Hollow Sections (SHS)",
        category: "Pipe and Tubes",
        images: Object.freeze(["./images-products/product-59-ecc2d4503e9a.webp"]),
        desc: "Galvanised square hollow sections for corrosion-resistant structural and fabrication applications.",
        bullets: Object.freeze([
          "Product Type: GI Square Tubes / GI Square Hollow Sections (SHS)",
          "Material: Galvanised Steel",
          "Shape: Square",
          "Outer Dimensions: As per customer requirements.",
          "Wall Thickness: As per customer requirements.",
          "Tube Length: As per customer requirements.",
          "Surface Finish: Zinc-coated galvanised finish.",
          "Grade: As per customer requirements.",
          "Applications: Structural fabrication, construction, industrial frameworks, building structures, support frames and general engineering works."
        ])
      }),
      "MS Rectangular Tube": Object.freeze({
        title: "MS Rectangular Tubes – MS Rectangular Hollow Sections (RHS)",
        category: "Pipe and Tubes",
        images: Object.freeze(["./images-products/product-60-b41ea5355364.webp"]),
        desc: "Mild steel rectangular hollow sections for structural fabrication and engineering applications.",
        bullets: Object.freeze([
          "Product Type: MS Rectangular Tubes / MS Rectangular Hollow Sections (RHS)",
          "Material: Mild Steel (MS)",
          "Shape: Rectangular",
          "Outer Dimensions: As per customer requirements.",
          "Wall Thickness: As per customer requirements.",
          "Tube Length: As per customer requirements.",
          "Surface Finish: As per customer requirements.",
          "Grade: As per customer requirements.",
          "Applications: Structural fabrication, construction, industrial frameworks, building structures, support frames and general engineering works."
        ])
      }),
      "GI Rectangular Tube": Object.freeze({
        title: "GI Rectangular Tubes – GI Rectangular Hollow Sections (RHS)",
        category: "Pipe and Tubes",
        images: Object.freeze(["./images-products/product-61-788bc99edd59.webp"]),
        desc: "Galvanised rectangular hollow sections for durable structural fabrication and engineering applications.",
        bullets: Object.freeze([
          "Product Type: GI Rectangular Tubes / GI Rectangular Hollow Sections (RHS)",
          "Material: Galvanised Steel",
          "Shape: Rectangular",
          "Outer Dimensions: As per customer requirements.",
          "Wall Thickness: As per customer requirements.",
          "Tube Length: As per customer requirements.",
          "Surface Finish: Zinc-coated galvanised finish.",
          "Grade: As per customer requirements.",
          "Applications: Structural fabrication, construction, industrial frameworks, building structures, support frames and general engineering works."
        ])
      }),
      "Silicone Sealant": Object.freeze({
        title: "Silicone Sealant",
        category: "Accessories",
        images: Object.freeze(["./images-products/product-41-8b6522fe8d4e.webp"]),
        desc: "Flexible silicone sealant for sealing joints and gaps in roofing, cladding and construction applications.",
        bullets: Object.freeze([
          "Product Type: Silicone Sealant.",
          "Applications: Metal roofing, wall cladding, construction joints, windows, doors and general building applications."
        ])
      }),
      "Curved Roofing Solutions": Object.freeze({
        title: "Curved Roofing Solutions",
        category: "Roofing & Cladding",
        images: Object.freeze(["./images-products/01-curved-roof-sheets-hd.webp", "./images-products/02-metal-curved-sheets-hd.webp", "./images-products/03-red-curved-roof-sheet-hd.webp", "./images-products/04-orange-curved-roof-sheet-hd.webp", "./images-products/05-blue-curved-roof-sheet-hd.webp"]),
        desc: "Curved eaves provide a smooth, seamless finish to roof edges, offering a modern alternative to conventional gutters and downspouts. Available with or without projection, they can be customised in size, shape and colour to suit project requirements.",
        bullets: Object.freeze([
          "Product Type: Curved Eaves.",
          "Available Types: With Projection / Without Projection.",
          "Material: PPGI / PPAL / GI.",
          "Thickness: As per project requirements.",
          "Length: Customised as required.",
          "Shape: Curved profile.",
          "Colour: Available in different colours.",
          "Size: Customised sizes available.",
          "Applications: Roof edge finishing, providing a smooth and seamless architectural appearance as an alternative to conventional gutters and downspouts."
        ])
      })
    });

    window.EMI_LOCKED_PRODUCT_CATALOGUE = EMI_LOCKED_PRODUCT_CATALOGUE;

    // Product images are requested on demand, not on homepage startup.
    // Ensure every static and dynamically injected image has reliable retry handling
    function attachImageReliabilityGuard(rootEl) {
      const scope = rootEl || document;
      scope.querySelectorAll('img').forEach(img => {
        if (img.dataset.emiImgGuarded === 'true') return;
        img.dataset.emiImgGuarded = 'true';
        const onFail = function () {
          if (window.handleAnyGalleryImageRetry && window.handleAnyGalleryImageRetry(img)) return;
          if (typeof handleGalleryImageError === 'function') handleGalleryImageError(img);
        };
        if (!img.hasAttribute('onerror') && !img.onerror) img.addEventListener('error', () => { if (!img.onerror) onFail(); });
        if (!img.hasAttribute('onerror') && !img.onerror && img.complete && img.naturalWidth === 0 && img.getAttribute('src')) {
          onFail();
        }
      });
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => attachImageReliabilityGuard(document));
    } else {
      attachImageReliabilityGuard(document);
    }

    window.openProductDetailModal = function (title, category, imageOrList, desc, bullets) {
      const modal = document.getElementById('productDetailModal');
      if (!modal) return;
      currentModalProductTitle = title || 'General Enquiry';

      const catEl = document.getElementById('prodModalCategory');
      const titleEl = document.getElementById('prodModalTitle');
      const descEl = document.getElementById('prodModalDesc');
      const bulletsEl = document.getElementById('prodModalBullets');
      const gridEl = document.getElementById('prodModalImagesGrid');

      if (catEl) catEl.textContent = category || 'Product Details';
      if (titleEl) titleEl.textContent = title || '';
      if (descEl) descEl.textContent = desc || '';

      const images = Array.isArray(imageOrList)
        ? imageOrList.filter(Boolean)
        : (imageOrList ? [imageOrList] : []);

      if (gridEl) gridEl.dataset.count = String(images.length);
      const slots = Array.from({length:5}, (_, i) => ({
        box: document.getElementById('prodModalImgBox' + (i+1)),
        img: document.getElementById('prodModalImg' + (i ? i+1 : '')),
        url: images[i]
      }));

      slots.forEach((slot, i) => {
        if (!slot.box || !slot.img) return;
        if (slot.url) {
          slot.box.classList.remove('hidden');
          delete slot.img.dataset.ss2Tried;
          delete slot.img.dataset.doorHoodTried;
          delete slot.img.dataset.img29Tried;
          delete slot.img.dataset.all75Tried;
          delete slot.img.dataset.emiExactRetry;
          delete slot.img.dataset.fallbackApplied;
          slot.img.onerror = function () {
            if (window.handleAnyGalleryImageRetry && window.handleAnyGalleryImageRetry(this)) return;
            handleGalleryImageError(this);
          };
          slot.img.src = window.emiImageSrc(normalizeGalleryUrl(slot.url) || slot.url);
          slot.img.alt = (title || 'Product') + (images.length > 1 ? ' View ' + (i + 1) : '');
          slot.img.classList.add('cursor-zoom-in');
          slot.img.tabIndex = 0;
          slot.img.setAttribute('role','button');
          slot.img.setAttribute('aria-label','Zoom ' + slot.img.alt);
          slot.img.onclick = function () {
            const scopedImages = images.map(u => normalizeGalleryUrl(u) || u);
            window.openProductImageViewer(scopedImages, i, title || 'Product');
          };
          slot.img.onkeydown = function (event) {
            if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); this.click(); }
          };
        } else {
          slot.box.classList.add('hidden');
          slot.img.removeAttribute('src');
          slot.img.onclick = null;
          slot.img.onkeydown = null;
          slot.img.classList.remove('cursor-zoom-in');
          slot.img.removeAttribute('tabindex');
          slot.img.removeAttribute('role');
          slot.img.removeAttribute('aria-label');
        }
      });

      if (bulletsEl) {
        const list = Array.isArray(bullets) && bullets.length
          ? bullets
          : ['Manufactured and supplied to project specifications by Eastern Metal Industries – Al Ain, UAE.'];
        bulletsEl.innerHTML = list.map(item => {
          const safe = String(item).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
          const colon = safe.indexOf(':');
          return colon > 0 ? `<li><strong>${safe.slice(0,colon+1)}</strong>${safe.slice(colon+1)}</li>` : `<li>${safe}</li>`;
        }).join('');
      }

      modal.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
    };

    // Product-Scoped Image Viewer State & Controls (isolated strictly to the clicked product's images)
    let currentProductViewerImages = [];
    let currentProductViewerIdx = 0;
    let currentProductViewerTitle = '';

    function updateProductViewerSlide() {
      const total = currentProductViewerImages.length;
      if (!total) return;
      currentProductViewerIdx = (currentProductViewerIdx + total) % total;

      const imgEl = document.getElementById('productViewerMainImg');
      const cntEl = document.getElementById('productViewerCounter');
      const capEl = document.getElementById('productViewerCaption');
      const prevBtn = document.getElementById('productViewerPrevBtn');
      const nextBtn = document.getElementById('productViewerNextBtn');

      if (imgEl) {
        delete imgEl.dataset.ss2Tried;
        delete imgEl.dataset.doorHoodTried;
        delete imgEl.dataset.img29Tried;
        delete imgEl.dataset.all75Tried;
        delete imgEl.dataset.emiExactRetry;
        delete imgEl.dataset.fallbackApplied;
        imgEl.onerror = function () {
          if (window.handleAnyGalleryImageRetry && window.handleAnyGalleryImageRetry(this)) return;
          handleGalleryImageError(this);
        };
        imgEl.src = window.emiImageSrc(currentProductViewerImages[currentProductViewerIdx]);
        imgEl.alt = currentProductViewerTitle + (total > 1 ? ' (' + (currentProductViewerIdx + 1) + ' of ' + total + ')' : '');
      }
      if (cntEl) cntEl.textContent = (currentProductViewerIdx + 1) + ' / ' + total;
      if (capEl) capEl.textContent = currentProductViewerTitle;

      const showArrows = total > 1;
      if (prevBtn) prevBtn.classList.toggle('hidden', !showArrows);
      if (nextBtn) nextBtn.classList.toggle('hidden', !showArrows);
    }

    window.openProductImageViewer = function (imagesList, startIndex, productTitle) {
      const modal = document.getElementById('productImageViewerModal');
      if (!modal || !Array.isArray(imagesList) || !imagesList.length) return;
      currentProductViewerImages = imagesList.slice();
      currentProductViewerIdx = Number(startIndex) || 0;
      currentProductViewerTitle = productTitle || 'Product';
      updateProductViewerSlide();
      modal.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
    };

    window.closeProductImageViewer = function () {
      const modal = document.getElementById('productImageViewerModal');
      if (modal) modal.classList.add('hidden');
      const detailModal = document.getElementById('productDetailModal');
      if (detailModal && !detailModal.classList.contains('hidden')) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
      }
    };

    window.nextProductViewerSlide = function () {
      if (currentProductViewerImages.length <= 1) return;
      currentProductViewerIdx += 1;
      updateProductViewerSlide();
    };

    window.prevProductViewerSlide = function () {
      if (currentProductViewerImages.length <= 1) return;
      currentProductViewerIdx -= 1;
      updateProductViewerSlide();
    };

    window.openLockedCatalogProductModal = function (productName) {
      const entry = EMI_LOCKED_PRODUCT_CATALOGUE[productName];
      if (entry) {
        window.openProductDetailModal(entry.title, entry.category, entry.images, entry.desc, entry.bullets);
      } else {
        window.openProductDetailModal(
          productName,
          'Eastern Metal Industries',
          [],
          'Manufactured and supplied by Eastern Metal Industries – Sole Proprietorship L.L.C. in Al Ain, UAE to project-specific dimensions, gauges, and finishes.',
          ['Custom sizes, thicknesses, and finishes available to meet project specifications.']
        );
      }
    };

    window.handleModalQuoteClick = function (e) {
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
      if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
      const targetProduct = currentModalProductTitle || 'General Enquiry';
      window.closeProductDetailModal();
      window.navigateToHomeSection(null, 'contact');
      window.focusProductSelect(targetProduct);
    };

    window.openFloorPanelModal = function () { window.openLockedCatalogProductModal('Floor Panel'); };
    window.openPUDuctFoamBoardModal = function () { window.openLockedCatalogProductModal('PU Duct Foam Board'); };
    window.openTongueAndGrooveWallPanelModal = function () { window.openLockedCatalogProductModal('Tongue and Groove Wall Panel'); };
    window.openSingleSkinProfileSheetsModal = function () {
      window.openProductDetailModal(
        'Single Skin Profile Sheets',
        'Roofing & Cladding',
        [
          './images-media/high-resolution-picture-1-for-single-skin-profile-sheet-page.jpg',
          './images-media/ss.jpg'
        ],
        'Eastern Metal Industries manufactures pre-painted GI and aluminium sheets using precision roll-forming machines to produce corrugated profiles, cut to project-required lengths. Designed for roofing and cladding applications, the sheets are fixed to purlins using self-drilling screws.',
        [
          'Available Profiles: EMI 35/200, EMI 45/250, EMI 45/150 and EMI TP 42/200 (Roof Tile Profile).',
          'Pre-painted GI – ASTM A653.',
          'Pre-painted Aluminium – ASTM B209M, Alloy 3015, Temper H16.',
          'Full Gallery: single-skin-profile-sheets/#gallery'
        ]
      );
    };
    window.openFloorDeckingSheetsModal = function () { window.openLockedCatalogProductModal('Floor Decking Sheet'); };

    // 9 Product Categories & 56 Products Directory Structure
    const EMI_ALL_PRODUCTS_DIRECTORY = Object.freeze([
  {
    "category": "Roofing & Cladding",
    "items": [
      "Single Skin Sheet – Aluminium",
      "Single Skin Sheet – GI",
      "Tile Profile Sheet – Aluminium",
      "Tile Profile Sheet – GI",
      "Curved Roofing Solutions"
    ]
  },
  {
    "category": "Insulated Panels",
    "items": [
      "Composite Panel",
      "Tile Roof Panel",
      "Tongue and Groove Wall Panel",
      "Concealed Fastener Wall Panel",
      "Slip Joint Panel",
      "Cam Lock Panel",
      "Floor Panel"
    ]
  },
  {
    "category": "Floor Decking Profile",
    "items": [
      "Floor Decking Sheet"
    ]
  },
  {
    "category": "Hot Rolled Steel Building",
    "items": [
      "Hot Rolled Sheets",
      "Cold Rolled Sheets",
      "GI Sheets"
    ]
  },
  {
    "category": "Panel Related Products",
    "items": [
      "PU Duct Foam Board",
      "PU Foam Board",
      "Single Skin Skylight",
      "Double Skin Skylight"
    ]
  },
  {
    "category": "Flashings",
    "items": [
      "Cap Trim",
      "Corner Trim",
      "Eave Gutter",
      "Door Hood Trim",
      "Drip Trim",
      "Down Spout",
      "Gable Trim",
      "Expansion Joint Trim",
      "Eave Trim",
      "Valley Gutter",
      "Framed Opening Trim",
      "Valley Gutter Parapet Wall"
    ]
  },
  {
    "category": "Accessories",
    "items": [
      "Butyl Sealant Tape",
      "Filler Block",
      "Purlin Tape",
      "Silicone Sealant",
      "Bolt Assembly",
      "Shear Stud",
      "Threaded Rod",
      "Anchor Bolt",
      "Blind Rivets",
      "Roof Ventilation Fan",
      "GRP Down Spout",
      "Surface Protection Film & Printed Tapes",
      "Saddle Washer",
      "Roofing Screw",
      "GRP Soaker Panel",
      "Skylight Panel"
    ]
  },
  {
    "category": "Z & C Purlins",
    "items": [
      "Z Purlin",
      "C Purlin"
    ]
  },
  {
    "category": "Pipe and Tubes",
    "items": [
      "MS Round Pipe",
      "GI Round Pipe",
      "MS Square Tube",
      "GI Square Tube",
      "MS Rectangular Tube",
      "GI Rectangular Tube"
    ]
  }
]);

    window.renderAllProductsDirectory = function () {
      const container = document.getElementById('allProductsDirectoryList');
      if (!container || container.children.length) return;
      let counter = 1;
      container.innerHTML = EMI_ALL_PRODUCTS_DIRECTORY.map(group => {
        const listHtml = group.items.map(name => {
          const idx = counter++;
          const safeName = name.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
          const jsName = name.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
          return `
            <li class="flex items-center justify-between gap-2 py-2.5 px-3 rounded-lg hover:bg-lightbg border-b border-slate-100 last:border-b-0 transition">
              <div class="text-left text-sm font-semibold text-navy flex items-center gap-2 min-w-0 flex-1 select-text">
                <span class="text-xs font-extrabold text-accent tabular-nums shrink-0">${String(idx).padStart(2, '0')}.</span>
                <span class="break-words min-w-0">${safeName}</span>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button type="button" onclick="openLockedCatalogProductModal('${jsName}')" class="min-h-[36px] px-2.5 py-1 rounded bg-lightbg hover:bg-corpblue text-corpblue hover:text-white text-xs font-bold transition">
                  Details
                </button>
                <button type="button" onclick="enquireDirectoryProduct('${jsName}')" class="min-h-[36px] px-2.5 py-1 rounded bg-accent/15 hover:bg-accent text-accenthover hover:text-white text-xs font-bold transition">
                  Quote
                </button>
              </div>
            </li>
          `;
        }).join('');

        return `
          <div class="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div class="bg-navy text-white px-5 py-3.5 flex items-center justify-between gap-2 border-b-2 border-accent">
              <h2 class="text-base font-extrabold tracking-tight">${group.category}</h2>
              <span class="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white/10 text-accent">${group.items.length} ${group.items.length === 1 ? 'Product' : 'Products'}</span>
            </div>
            <ul class="p-3 divide-y divide-slate-100 flex-1">
              ${listHtml}
            </ul>
          </div>
        `;
      }).join('');
    };

    const directorySearch = document.getElementById('directorySearch');

    // Build the search index from the existing product catalogue, not duplicate specifications.
    function normalizeDirectorySearch(value) {
      const normalized = String(value || '').toLowerCase()
        .replace(/\brock[\s-]+(w(?:o(?:o(?:l)?)?)?)\b/g, 'rock$1')
        .replace(/\baluminum\b/g, 'aluminium')
        .replace(/\bgalvanised\b/g, 'galvanized')
        .replace(/\bcolour(s)?\b/g, 'color$1')
        .replace(/\s*&\s*/g, ' and ')
        .replace(/(\d)\s*\/\s*(?=\d)/g, '$1/')
        .replace(/(\d)\s+(?=(?:mm|cm|m)\b)/g, '$1');
      return (normalized.match(/\d+(?:\.\d+)?(?:\/\d+(?:\.\d+)?)?(?:mm|cm|m)?|[a-z]+/g) || [])
        .map(token => /^\d+(?:\.\d+)?(?:mm|cm|m)?$/.test(token)
          ? token.replace(/^\d+(?:\.\d+)?/, number => String(Number(number))) : token)
        .join(' ');
    }

    const directorySearchIndex = new Map();
    const directoryExactTerms = new Set(['gi', 'ms', 'grp', 'pir', 'pur', 'pu', 'ppgi', 'ppal', 'ppgl', 'astm']);
    EMI_ALL_PRODUCTS_DIRECTORY.forEach(group => {
      group.items.forEach(name => {
        const product = EMI_LOCKED_PRODUCT_CATALOGUE[name] || {};
        const fields = [name, group.category, product.title, product.category, product.desc, ...(product.bullets || [])];
        // Composite roof and wall panels are also called sandwich panels.
        if (name === 'Composite Panel') fields.push('Sandwich panel roof and wall');
        if (name === 'Curved Roofing Solutions') fields.push('Curved roof sheets curved roofing curved eaves');
        if (name === 'GRP Down Spout') fields.push('GRP downspout glass reinforced plastic round rectangular');
        if (name === 'GRP Soaker Panel') fields.push('Glass reinforced polyester plastic fibreglass fiberglass soaker');
        directorySearchIndex.set(name, {
          names: [name, product.title].map(normalizeDirectorySearch),
          category: normalizeDirectorySearch(group.category),
          words: new Set(fields.map(normalizeDirectorySearch).join(' ').split(' ').filter(Boolean))
        });
      });
    });

    function directoryTermMatches(term, words) {
      if (words.has(term)) return true;
      // Material abbreviations and complete numeric specifications should be exact,
      // so PUR will not match "purlin" and 50mm will not match 150mm.
      if (directoryExactTerms.has(term)) return false;
      if (/^\d/.test(term)) {
        if (/^\d+(?:\.\d+)?$/.test(term)) {
          return words.has(term + 'mm') || words.has(term + 'cm') || words.has(term + 'm') ||
            Array.from(words).some(word => word.startsWith(term + '/'));
        }
        return false;
      }
      return Array.from(words).some(word => word.startsWith(term));
    }

    function filterDirectory() {
      const query = normalizeDirectorySearch(directorySearch.value);
      const terms = query.split(' ').filter(Boolean);
      // Retain precise product/category navigation for exact searches.
      const exactMatches = new Set();
      if (query) {
        directorySearchIndex.forEach((entry, name) => {
          if (entry.names.includes(query) || entry.category === query) exactMatches.add(name);
        });
      }
      let visible = 0;
      document.querySelectorAll('#allProductsDirectoryList > div').forEach(group => {
        let hits = 0;
        group.querySelectorAll('li').forEach(row => {
          const name = row.querySelector('span.break-words').textContent.trim();
          const entry = directorySearchIndex.get(name);
          const match = !query || (exactMatches.size
            ? exactMatches.has(name)
            : !!entry && terms.every(term => directoryTermMatches(term, entry.words)));
          row.classList.toggle('hidden', !match);
          if (match) hits++;
        });
        group.classList.toggle('hidden', !hits);
        const count = group.querySelector('h2 + span');
        if (count) count.textContent = hits + (hits === 1 ? ' Product' : ' Products');
        visible += hits;
      });
      document.getElementById('directorySearchStatus').textContent = visible
        ? visible + (visible === 1 ? ' product found' : ' products found')
        : 'No matching products. Try another search.';
    }
    directorySearch.addEventListener('input', filterDirectory);

    window.enquireDirectoryProduct = function (productName) {
      window.navigateToHomeSection(null, 'contact');
      window.focusProductSelect(productName || 'General Enquiry');
    };

    window.openAllProductsPage = function (e) {
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
      if (document.activeElement && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
      if (typeof closeMobileDrawer === 'function') closeMobileDrawer();
      window.closeAboutPage();
      window.renderAllProductsDirectory();
      filterDirectory();
      const allProdView = document.getElementById('allProductsPageView');
      const mainContent = document.getElementById('mainSiteContent');
      if (mainContent) mainContent.classList.add('hidden');
      if (allProdView) allProdView.classList.remove('hidden');
      document.body.style.overflow = '';
      setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 40);
      try {
        if (!syncingHistory && window.location.hash !== '#all-products') {
          history.pushState(null, '', '#all-products');
        }
      } catch (err) {}
    };

    window.closeAllProductsPage = function () {
      const allProdView = document.getElementById('allProductsPageView');
      const mainContent = document.getElementById('mainSiteContent');
      if (allProdView) allProdView.classList.add('hidden');
      if (mainContent) mainContent.classList.remove('hidden');
      document.body.style.overflow = '';
    };

    window.closeAboutPage = function () {
      const aboutView = document.getElementById('aboutPageView');
      const mainContent = document.getElementById('mainSiteContent');
      if (aboutView) aboutView.classList.add('hidden');
      if (mainContent) mainContent.classList.remove('hidden');
      document.body.style.overflow = '';
    };

    // Navigate reliably to any homepage section even when About Us or All Products view is open
    window.navigateToHomeSection = function (e, sectionId, productCategory) {
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
      if (document.activeElement && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
      window.closeAboutPage();
      window.closeAllProductsPage();
      if (typeof closeMobileDrawer === 'function') closeMobileDrawer();
      if (productCategory) window.filterProducts(productCategory);
      const target = document.getElementById(sectionId || 'home');
      if (target) {
        const scrollToTarget = () => {
          const headerEl = document.querySelector('header');
          const headerOffset = headerEl ? headerEl.offsetHeight + 8 : 96;
          const topPos = target.getBoundingClientRect().top + window.pageYOffset - headerOffset;
          window.scrollTo({ top: Math.max(0, topPos), behavior: 'smooth' });
        };
        requestAnimationFrame(() => setTimeout(scrollToTarget, 30));
        try {
          const hash = '#' + (sectionId || 'home');
          if (!syncingHistory && location.hash !== hash) history.pushState(null, '', hash);
        } catch (err) {}
      }
    };

    let syncingHistory = false;
    // 7. URL HASH & BROWSER BACK/FORWARD ROUTING SYNCHRONIZATION
    const ABOUT_VIEW_HASHES = {
      'about-overview': '#about-overview',
      'emi-profile': '#emi-profile',
      'qhse-policy': '#qhse-policy',
      'gallery': '#about-gallery',
      'accreditations': '#about-accreditations',
      'mission-vision': '#mission-vision'
    };

    function normalizeGalleryUrl(rawUrl) {
      return typeof rawUrl === 'string' ? rawUrl.trim() : '';
    }

    const verifiedGallerySlides = [
      { url: './images-media/57e99dc0-10e7-4555-bd99-9d74432570af-1-scaled.webp', caption: 'EMI Manufacturing Facility & Stockyard – Al Ain' },
      { url: './images-media/6668c5c8-475e-4975-bc96-eb5c3d36fc81-scaled.webp', caption: 'Insulated Composite Sandwich Panels' },
      { url: './images-media/4b348e01-c113-4737-85e9-2d93b836209c-scaled.webp', caption: 'Finished Steel Coils & Raw Material Yard' },
      { url: './images-media/e8f8fd78-64d3-4e12-a371-11c2e434969f-scaled.webp', caption: 'Insulated Tile Roof Panel Profile' },
      { url: './images-products/product-04-8c3e1f06faac.webp', caption: 'Single Skin GI Profiled Sheets' },
      { url: './images-products/product-54-006ce1063904.webp', caption: 'Precision Roll-Formed Z Purlins' },
      { url: './images-products/product-01-40526c579404.webp', caption: 'Roof Insulated Composite Panel' },
      { url: './images-products/product-02-0772b305021c.webp', caption: 'Cold Room & Wall Insulated Panels' },
      { url: './images-media/57.png', caption: 'Insulated Roof & Wall Panel System' },
      { url: './images-media/sandwich-panel.png', caption: 'Composite Sandwich Panel Cross-Section' },
      { url: './images-products/product-06-1bcc51bf682e.webp', caption: 'GI Tile Profile Sheet' },
      { url: './images-media/hero-04-9c27c9b63f01.webp', caption: 'Roll-Formed Metal Roofing & Cladding' },
      { url: './images-media/hero-05-6f8e2754a143.webp', caption: 'Architectural Metal Building Profiles' },
      { url: './images-products/product-11-110bbd263223.webp', caption: 'Insulated Tile Roof Panel System' },
      { url: './images-products/product-03-188bbc9141f3.webp', caption: 'Single Skin Aluminium Sheet' },
      { url: './images-products/product-05-8bd2abf5c72e.webp', caption: 'Aluminium Tile Profile Sheet' },
      { url: './images-media/hero-06-e6ba61e73062.jpg', caption: 'Insulated Sandwich Panel Production' },
      { url: './images-media/vehicle-whatsapp-image-2025-10-27-at-12-08-05-pm-1.jpg', caption: 'EMI Logistics & Delivery Fleet – Al Ain' },
      { url: './images-products/product-14-25dad758a296.webp', caption: 'Concealed Fastener Wall Panel System' },
      { url: './images-products/product-26-3959f86631ff.webp', caption: 'Cap Trim Roofing Finishing' },
      { url: './images-products/product-27-d9c7476720f9.webp', caption: 'Corner Trim Finishing' },
      { url: './images-products/product-28-4f68580eeb44.webp', caption: 'Metal Eave Gutters' },
      { url: './images-products/product-29-4ccb37a03145.webp', caption: 'Door Hood Trim' },
      { url: './images-products/product-30-21ce96c76eda.webp', caption: 'Drip Trim Water Protection' },
      { url: './images-products/product-31-7c0404b7409d.webp', caption: 'Metal Downspouts' },
      { url: './images-products/product-32-d1935aa254a2.webp', caption: 'Gable Trim Profile & Installation' },
      { url: './images-products/product-33-59b1949aabc8.webp', caption: 'Expansion Joint Trim' },
      { url: './images-products/product-34-d00beed7a100.webp', caption: 'Eave Trim Profile & Installation' },
      { url: './images-products/product-35-4f01f005a827.webp', caption: 'Valley Gutter Rainwater Channel' },
      { url: './images-products/product-36-6f3117e28163.webp', caption: 'Framed Opening Trim Detail' },
      { url: './images-products/product-37-7e9dc3afe456.webp', caption: 'Valley Gutter Parapet Wall' },
      { url: './images-products/product-67-5e3da365e35c.webp', caption: 'Butyl Sealant Tape' },
      { url: './images-products/product-39-979ab97a90df.webp', caption: 'Profiled Foam Filler Blocks' },
      { url: './images-products/product-68-a5512d9f363a.webp', caption: 'Purlin Sealing Tape' },
      { url: './images-products/product-41-8b6522fe8d4e.webp', caption: 'Silicone Sealant' },
      { url: './images-products/product-42-52144b506095.webp', caption: 'Bolt Assemblies' },
      { url: './images-products/product-43-48489e76e47e.webp', caption: 'Structural Shear Studs' },
      { url: './images-products/product-44-ee2f7b3aae7a.webp', caption: 'Threaded Rods' },
      { url: './images-products/product-45-c34591f62d77.webp', caption: 'Foundation Anchor Bolts' },
      { url: './images-products/product-46-9c181796d6b6.webp', caption: 'Blind Rivets' },
      { url: './images-products/product-47-1a82cadc6d2c.webp', caption: 'Roof Ventilation Fan' },
      { url: './images-products/product-69-ca3c4d2306a7.webp', caption: 'GRP Downspouts' },
      { url: './images-products/product-49-cf07bd203eb5.webp', caption: 'EMI Surface Protection Film & Tapes' },
      { url: './images-products/product-50-4b48ed473519.webp', caption: 'Profiled Saddle Washers' },
      { url: './images-products/product-51-e50a2b9be6cb.webp', caption: 'Self-Drilling Roofing Screws' },
      { url: './images-products/product-55-6850bee0e477.webp', caption: 'Galvanized C Purlins' },
      { url: './images-products/product-56-4fbf1be05f2b.webp', caption: 'MS Round Pipes' },
      { url: './images-products/product-57-57f59becd70f.webp', caption: 'GI Round Pipes' },
      { url: './images-products/product-58-8256bfe775e6.webp', caption: 'MS Square Tubes' },
      { url: './images-products/product-59-ecc2d4503e9a.webp', caption: 'GI Square Tubes' },
      { url: './images-products/product-60-b41ea5355364.webp', caption: 'MS Rectangular Tubes' },
      { url: './images-products/product-61-788bc99edd59.webp', caption: 'GI Rectangular Tubes' },
      { url: './images-products/product-18-301be3980103.webp', caption: 'Floor Decking Sheets' },
      { url: './images-products/product-21-02e8a5605db3.webp', caption: 'Galvanised Iron (GI) Sheets' },
      { url: './images-products/product-19-88f61f765cbc.webp', caption: 'Hot Rolled Steel Sheets' },
      { url: './images-products/product-20-7ef6de18da8f.webp', caption: 'Cold Rolled Steel Sheets' },
      { url: './images-products/product-22-7cb7aa27558d.webp', caption: 'PU Duct Foam Board' },
      { url: './images-products/product-23-d83361ccee7d.webp', caption: 'PU Foam Board' },
      { url: './images-products/product-24-a719746da15b.webp', caption: 'Single Skin Skylight (GRP)' },
      { url: './images-products/product-25-38319c8c6666.webp', caption: 'Double Skin Skylight (PUR)' },
      { url: './images-products/product-52-1c85b04ca4e7.webp', caption: 'GRP Soaker Panel' },
      { url: './images-products/product-53-b45196228fa2.webp', caption: 'GRP Skylight Panel' },
      { url: './images-products/product-07-5e7786e3390a.webp', caption: 'Roof Sandwich Panel' },
      { url: './images-products/product-08-e7cba91ef4fd.webp', caption: 'Wall Sandwich Panel' },
      { url: './images-products/product-10-6e0ceb3d52d2.webp', caption: 'Insulated Tile Roof Panel' },
      { url: './images-products/product-12-814626137c95.webp', caption: 'Tongue & Groove Wall Panel' },
      { url: './images-products/product-13-0074ff3e6cab.webp', caption: 'Concealed Fastener Wall Panel' },
      { url: './images-products/product-16-165d9428e22e.webp', caption: 'Cam Lock Wall Panel' },
      { url: './images-products/product-17-79398eb7822e.webp', caption: 'Insulated Floor Panel' },
      { url: './images-media/sandwich-panel-curved--1-1.webp', caption: 'Curved Insulated Sandwich Panel' },
      { url: './images-media/sandwich-panel-curved--1-2.jpg', caption: 'Curved Insulated Sandwich Panel' },
      { url: './images-media/high-resolution-picture-1-for-single-skin-profile-sheet-page.jpg', caption: 'Single Skin Profile Sheet – High Resolution' },
      { url: './images-media/ss.jpg', caption: 'Single Skin Profile Detail' },
      { url: './images-products/product-01-40526c579404.webp', caption: 'Metal Cladding & Roofing Sheet' },
      { url: './images-media/11-1.png', caption: 'Industrial Roofing Profile' },
      { url: './images-products/product-04-8c3e1f06faac.webp', caption: 'Corrugated Wall Cladding Sheet' },
      { url: './images-media/13-1.png', caption: 'Structural Steel Decking Profile' },
      { url: './images-media/14-1.png', caption: 'Insulated Wall Cladding System' },
      { url: './images-media/15-1.png', caption: 'Cold Storage Panel Installation' },
      { url: './images-media/16-1.png', caption: 'Factory Production Line – Al Ain' },
      { url: './images-media/17-1.png', caption: 'Roll-Forming Machinery Operations' },
      { url: './images-media/18-1.png', caption: 'Precision Sheet Cutting & Stacking' },
      { url: './images-media/19-1.png', caption: 'Warehouse Roofing & Cladding Envelope' },
      { url: './images-media/20-1.png', caption: 'Custom Flashing & Trim Fabrication' },
      { url: './images-media/4b348e01-c113-4737-85e9-2d93b836209c-scaled.webp', caption: 'Pre-Painted Steel Coil Inventory' },
      { url: './images-media/22-1.png', caption: 'Secondary Steel Purlin Framing' },
      { url: './images-media/23-1.png', caption: 'Insulated Roof Panel Joint Detail' },
      { url: './images-media/24-1.png', caption: 'Industrial Facility – Eastern Metal Industries' },
      { url: './images-media/25-1.png', caption: 'Composite Panel Dispatch & Packaging' },
      { url: './images-media/26-1.png', caption: 'Commercial Building Envelope Solutions' },
      { url: './images-media/27-1.png', caption: 'Quality Inspection & Testing' },
      { url: './images-media/28-1.png', caption: 'Galvanized Steel Sheet Bundles' },
      { url: './images-media/e8f8fd78-64d3-4e12-a371-11c2e434969f-scaled.webp', caption: 'Architectural Roof Tile Profile' },
      { url: './images-media/30-1.png', caption: 'Eastern Metal Industries – Al Ain Industrial City 1' }
,
      { url: "./images-products/01-curved-roof-sheets-hd.webp", caption: "Curved Roofing Solutions" },
      { url: "./images-products/02-metal-curved-sheets-hd.webp", caption: "Curved Roofing Solutions" },
      { url: "./images-products/03-red-curved-roof-sheet-hd.webp", caption: "Curved Roofing Solutions" },
      { url: "./images-products/04-orange-curved-roof-sheet-hd.webp", caption: "Curved Roofing Solutions" },
      { url: "./images-products/05-blue-curved-roof-sheet-hd.webp", caption: "Curved Roofing Solutions" }
    ].map(item => ({
      url: normalizeGalleryUrl(item.url),
      caption: item.caption
    }));

    // Use small previews for catalogue cards; full-screen viewers keep the original URLs.
    const optimizedPreviewUrls = Object.freeze({
      "./images-media/vehicle-whatsapp-image-2025-10-27-at-12-08-05-pm-1.jpg": "./images-media/photo-02-1b6f395770c3.webp",
      "./images-products/product-03-188bbc9141f3.webp": "./images-products/product-03-188bbc9141f3.webp",
      "./images-products/product-04-8c3e1f06faac.webp": "./images-products/product-04-8c3e1f06faac.webp",
      "./images-products/product-54-006ce1063904.webp": "./images-products/product-54-006ce1063904.webp",
      "./images-products/product-18-301be3980103.webp": "./images-products/product-18-301be3980103.webp",
      "./images-media/57e99dc0-10e7-4555-bd99-9d74432570af-1-scaled.webp": "./images-media/photo-07-2dbb4c4afd31.webp",
      "./images-media/6668c5c8-475e-4975-bc96-eb5c3d36fc81-scaled.webp": "./images-media/photo-08-cd25ac18544b.webp",
      "./images-media/4b348e01-c113-4737-85e9-2d93b836209c-scaled.webp": "./images-media/photo-09-8e5eda05519d.webp",
      "./images-media/e8f8fd78-64d3-4e12-a371-11c2e434969f-scaled.webp": "./images-media/photo-10-f95f45f62aa6.webp",
      "./images-products/product-01-40526c579404.webp": "./images-products/product-01-40526c579404.webp",
      "./images-products/product-02-0772b305021c.webp": "./images-products/product-02-0772b305021c.webp"
});
    function previewImageAttributes(url) {
      const escaped = value => String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
      const local = optimizedPreviewUrls[url];
      return local ? 'src="' + escaped(window.emiImageSrc(local)) + '" data-original-preview="' + escaped(url) + '"' : 'src="' + escaped(window.emiImageSrc(url)) + '"';
    }

    let currentLightboxIdx = 0;
    let isLightboxZoomed = false;
    let lastViewedGalleryCaption = '';

    function renderGalleryGrids(includeFullGallery = false) {
      const total = verifiedGallerySlides.length;
      const aboutCounter = document.getElementById('aboutGalleryCounter');
      const homeBadge = document.getElementById('homeGalleryTotalBadge');
      if (aboutCounter) aboutCounter.textContent = total + ' Gallery Photos';
      if (homeBadge) homeBadge.textContent = 'Full Gallery (' + total + ')';

      const aboutGrid = document.getElementById('aboutGalleryGrid');
      if (includeFullGallery && aboutGrid && !aboutGrid.children.length) {
        aboutGrid.innerHTML = verifiedGallerySlides.map((slide, idx) => {
          const safeCap = slide.caption.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
          return `
            <button type="button" onclick="openGalleryLightbox(${idx})" aria-label="View ${safeCap}, photo ${String(idx + 1).padStart(2, '0')}" class="group text-left rounded-xl border border-slate-200 hover:border-corpblue bg-lightbg overflow-hidden shadow-sm hover:shadow-md transition flex flex-col focus:outline-none focus:ring-2 focus:ring-accent">
              <div class="aspect-[4/3] w-full bg-white overflow-hidden relative">
                <img ${previewImageAttributes(slide.url)} alt="${safeCap}" loading="lazy" decoding="async" onerror="if(window.restoreOriginalPreview(this))return;if(window.handleAnyGalleryImageRetry(this))return;handleGalleryImageError(this)" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                <span class="absolute top-2 left-2 px-2 py-0.5 rounded bg-deepnavy/80 text-white text-[10px] font-bold tabular-nums">${String(idx + 1).padStart(2, '0')}</span>
              </div>
            </button>
          `;
        }).join('');
      }

      const homeGrid = document.getElementById('homeGalleryPreviewGrid');
      if (homeGrid && !homeGrid.children.length) {
        const previewSlides = verifiedGallerySlides.slice(0, 8);
        homeGrid.innerHTML = [...previewSlides, ...previewSlides].map((slide, position) => {
          const idx = position % previewSlides.length;
          const duplicate = position >= previewSlides.length;
          const safeCap = slide.caption.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
          return `
            <button type="button" onclick="openGalleryLightbox(${idx})" ${duplicate ? 'aria-hidden="true" tabindex="-1"' : 'aria-label="Zoom ' + safeCap + '"'} class="home-gallery-marquee-card group text-left rounded-xl border border-slate-200 hover:border-corpblue bg-white overflow-hidden shadow-sm hover:shadow-lg transition flex flex-col focus:outline-none focus:ring-2 focus:ring-accent">
              <div class="aspect-[4/3] w-full bg-lightbg overflow-hidden relative">
                <img ${previewImageAttributes(slide.url)} alt="${duplicate ? '' : safeCap}" loading="lazy" decoding="async" onerror="if(window.restoreOriginalPreview(this))return;if(window.handleAnyGalleryImageRetry(this))return;handleGalleryImageError(this)" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                <span class="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-deepnavy/85 text-accent text-[10px] font-extrabold">Zoom ↗</span>
              </div>
            </button>
          `;
        }).join('');
        initializeHomeGalleryMarquee(previewSlides.length);
      }
    }

    // Native horizontal touch scrolling with a duplicate sequence for the invisible loop seam.
    // Runs only when visible, and yields to hover, keyboard, touch, a modal or reduced motion.
    function initializeHomeGalleryMarquee(originalCount) {
      const viewport = document.getElementById('homeGalleryMarquee');
      const track = document.getElementById('homeGalleryPreviewGrid');
      const motionButton = document.getElementById('homeGalleryMotion');
      const motionLabel = document.getElementById('homeGalleryMotionLabel');
      const motionIcon = document.getElementById('homeGalleryMotionIcon');
      if (!viewport || !track || !motionButton || !originalCount || viewport.dataset.marqueeReady) return;
      viewport.dataset.marqueeReady = 'true';
      const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
      let paused = motionPreference.matches;
      let inView = false, hovered = false, keyboardFocus = false, touching = false;
      let loopWidth = 0, cardStep = 0, frame = 0, lastTime = 0, position = 0;
      let resumeAfter = 0, resumeTimer = 0;
      const galleryModal = document.getElementById('galleryLightboxModal');
      const isGalleryModalOpen = () => galleryModal && !galleryModal.classList.contains('hidden');
      const canRun = () => !paused && inView && !document.hidden && !hovered && !keyboardFocus &&
        !touching && !isGalleryModalOpen() && performance.now() >= resumeAfter && loopWidth > 0;
      function updateMotionControl() {
        motionLabel.textContent = paused ? 'Play' : 'Pause';
        motionButton.setAttribute('aria-label', paused ? 'Play automatic gallery scrolling' : 'Pause automatic gallery scrolling');
        motionIcon.querySelector('path').setAttribute('d', paused ? 'M9 5l11 7-11 7z' : 'M9 5v14M15 5v14');
      }
      function stop() {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        lastTime = 0;
      }
      function tick(now) {
        frame = 0;
        if (!canRun()) { lastTime = 0; return; }
        if (!lastTime) {
          lastTime = now;
          position = viewport.scrollLeft % loopWidth;
        } else {
          // Keep a fractional position so even slow motion advances on every display refresh.
          position = (position + Math.min(now - lastTime, 70) * 0.028) % loopWidth;
          lastTime = now;
        }
        if (Math.abs(viewport.scrollLeft - position) >= 0.5) viewport.scrollLeft = position;
        frame = requestAnimationFrame(tick);
      }
      function reconcile() {
        if (!canRun()) stop();
        else if (!frame) frame = requestAnimationFrame(tick);
      }
      function measure() {
        if (!viewport.clientWidth || !track.children[originalCount]) return;
        const first = track.children[0].getBoundingClientRect();
        const repeat = track.children[originalCount].getBoundingClientRect();
        const next = track.children[1].getBoundingClientRect();
        const oldLoopWidth = loopWidth;
        loopWidth = repeat.left - first.left;
        cardStep = next.left - first.left;
        if (oldLoopWidth && loopWidth > 0 && Math.abs(oldLoopWidth - loopWidth) > 1) {
          viewport.scrollLeft = ((viewport.scrollLeft % oldLoopWidth) / oldLoopWidth) * loopWidth;
        }
        stop();
        reconcile();
      }
      function pauseBriefly(ms = 2200) {
        resumeAfter = performance.now() + ms;
        clearTimeout(resumeTimer);
        stop();
        resumeTimer = setTimeout(reconcile, ms + 25);
      }
      function manualStep(direction) {
        if (!cardStep || !loopWidth) return;
        pauseBriefly();
        let current = viewport.scrollLeft % loopWidth;
        if (direction < 0 && current < cardStep) current += loopWidth;
        viewport.scrollLeft = current;
        viewport.scrollTo({ left: current + direction * cardStep, behavior: motionPreference.matches ? 'auto' : 'smooth' });
      }
      document.getElementById('homeGalleryPrev').addEventListener('click', () => manualStep(-1));
      document.getElementById('homeGalleryNext').addEventListener('click', () => manualStep(1));
      motionButton.addEventListener('click', () => {
        paused = !paused;
        if (!paused) { resumeAfter = 0; clearTimeout(resumeTimer); }
        updateMotionControl();
        reconcile();
      });
      const preferenceChanged = event => {
        paused = event.matches;
        updateMotionControl();
        reconcile();
      };
      if (motionPreference.addEventListener) motionPreference.addEventListener('change', preferenceChanged);
      else if (motionPreference.addListener) motionPreference.addListener(preferenceChanged);
      viewport.addEventListener('pointerenter', e => {
        if (e.pointerType === 'mouse') { hovered = true; reconcile(); }
      });
      viewport.addEventListener('pointerleave', e => {
        if (e.pointerType === 'mouse') { hovered = false; reconcile(); }
      });
      viewport.addEventListener('pointerdown', () => { touching = true; stop(); });
      const releasePointer = () => {
        if (touching) { touching = false; pauseBriefly(); }
      };
      window.addEventListener('pointerup', releasePointer, { passive: true });
      window.addEventListener('pointercancel', releasePointer, { passive: true });
      viewport.addEventListener('wheel', () => pauseBriefly(), { passive: true });
      viewport.addEventListener('focusin', event => {
        keyboardFocus = event.target.matches(':focus-visible');
        reconcile();
      });
      viewport.addEventListener('focusout', event => {
        if (!viewport.contains(event.relatedTarget)) { keyboardFocus = false; reconcile(); }
      });
      document.addEventListener('visibilitychange', reconcile);
      if (galleryModal) new MutationObserver(reconcile).observe(galleryModal, { attributes: true, attributeFilter: ['class'] });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(entries => {
          inView = entries[0].isIntersecting;
          if (inView) measure();
          else stop();
        }, { threshold: 0.05 }).observe(viewport);
      } else {
        const checkVisible = () => {
          const rect = viewport.getBoundingClientRect();
          inView = rect.width > 0 && rect.bottom > 0 && rect.top < window.innerHeight;
          reconcile();
        };
        window.addEventListener('scroll', checkVisible, { passive: true });
        checkVisible();
      }
      if ('ResizeObserver' in window) new ResizeObserver(measure).observe(viewport);
      else window.addEventListener('resize', measure, { passive: true });
      updateMotionControl();
      measure();
    }

    function updateLightboxSlide() {
      const total = verifiedGallerySlides.length;
      if (!total) return;
      currentLightboxIdx = (currentLightboxIdx + total) % total;
      const slide = verifiedGallerySlides[currentLightboxIdx];
      lastViewedGalleryCaption = slide.caption;

      const imgEl = document.getElementById('lightboxMainImg');
      const capEl = document.getElementById('lightboxCaption');
      const cntEl = document.getElementById('lightboxCounter');
      const zoomLabel = document.getElementById('lightboxZoomLabel');

      isLightboxZoomed = false;
      if (imgEl) {
        delete imgEl.dataset.doorHoodTried;
        delete imgEl.dataset.img29Tried;
        delete imgEl.dataset.all75Tried;
        delete imgEl.dataset.emiExactRetry;
        delete imgEl.dataset.fallbackApplied;
        imgEl.onerror = function () {
          const embedded = window.emiImageSrc(slide.url);
          if (this.src !== new URL(embedded, document.baseURI).href) { this.src = embedded; return; }
          if (window.handleAnyGalleryImageRetry(this)) return;
          handleGalleryImageError(this);
        };
        imgEl.style.transform = 'scale(1)';
        imgEl.classList.remove('cursor-zoom-out');
        imgEl.classList.add('cursor-zoom-in');
        imgEl.src = window.emiImageSrc(slide.url);
        window.emiUpgradeGalleryImage(imgEl, slide.url);
        imgEl.alt = slide.caption;
      }
      if (zoomLabel) zoomLabel.textContent = 'Zoom';
      if (capEl) capEl.textContent = slide.caption;
      if (cntEl) cntEl.textContent = (currentLightboxIdx + 1) + ' / ' + total;
    }

    window.openGalleryLightbox = function (idx) {
      const modal = document.getElementById('galleryLightboxModal');
      if (!modal) return;
      currentLightboxIdx = Number(idx) || 0;
      updateLightboxSlide();
      modal.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
    };

    window.closeGalleryLightbox = function () {
      const modal = document.getElementById('galleryLightboxModal');
      if (modal) modal.classList.add('hidden');
      document.body.style.overflow = '';
    };

    window.nextGallerySlide = function () {
      currentLightboxIdx += 1;
      updateLightboxSlide();
    };

    window.prevGallerySlide = function () {
      currentLightboxIdx -= 1;
      updateLightboxSlide();
    };

    window.toggleLightboxZoom = function () {
      const imgEl = document.getElementById('lightboxMainImg');
      const zoomLabel = document.getElementById('lightboxZoomLabel');
      if (!imgEl) return;
      isLightboxZoomed = !isLightboxZoomed;
      imgEl.style.transform = isLightboxZoomed ? 'scale(1.5)' : 'scale(1)';
      imgEl.classList.toggle('cursor-zoom-out', isLightboxZoomed);
      imgEl.classList.toggle('cursor-zoom-in', !isLightboxZoomed);
      if (zoomLabel) zoomLabel.textContent = isLightboxZoomed ? 'Reset' : 'Zoom';
    };

    window.openInquiryForLastViewedProduct = function () {
      window.enquireDirectoryProduct(lastViewedGalleryCaption || 'General Enquiry');
    };

    window.openCertificateModal = function (url, title) {
      const modal = document.getElementById('certificateZoomModal');
      const imgEl = document.getElementById('certModalImg');
      const titleEl = document.getElementById('certModalTitle');
      if (!modal || !imgEl) return;
      imgEl.src = window.emiImageSrc(normalizeGalleryUrl(url) || url);
      imgEl.alt = title || 'Certificate Preview';
      if (titleEl) titleEl.textContent = title || 'Certificate Preview';
      modal.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
    };

    window.closeCertificateModal = function () {
      const modal = document.getElementById('certificateZoomModal');
      if (modal) modal.classList.add('hidden');
      document.body.style.overflow = '';
    };

    window.selectMissionVisionCard = function (which) {
      const missionCard = document.getElementById('missionCard');
      const visionCard = document.getElementById('visionCard');
      if (!missionCard || !visionCard) return;

      const isMission = which === 'mission';
      const activeCard = isMission ? missionCard : visionCard;
      const inactiveCard = isMission ? visionCard : missionCard;

      const activeClass = 'group cursor-pointer relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#102B46] via-[#174A70] to-[#0B1F34] text-white border-2 border-[#D97724] p-6 sm:p-8 space-y-3.5 shadow-xl -translate-y-1 transition-all duration-300';
      const inactiveClass = 'group cursor-pointer relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#FFF9F3] to-[#FFF0E0] text-slate-700 border border-[#D97724]/30 border-t-4 border-t-[#D97724] hover:border-[#D97724] p-6 sm:p-8 space-y-3.5 shadow-sm hover:shadow-lg transition-all duration-300';

      function applyCardState(card, active) {
        card.className = active ? activeClass : inactiveClass;
        card.setAttribute('aria-pressed', String(active));

        const badge = card.querySelector('.mission-vision-badge');
        const pill = card.querySelector('.mission-vision-pill');
        const text = card.querySelector('.mission-vision-text');

        if (badge) {
          badge.className = active
            ? 'mission-vision-badge text-xs font-extrabold uppercase tracking-widest text-[#F59E0B] bg-white/15 px-3 py-1 rounded-full'
            : 'mission-vision-badge text-xs font-extrabold uppercase tracking-widest text-[#B86118] bg-[#D97724]/15 px-3 py-1 rounded-full';
        }
        if (pill) {
          pill.textContent = active ? 'Active' : 'Click to Focus';
          pill.className = active
            ? 'mission-vision-pill text-[11px] font-bold uppercase tracking-wider text-white/90'
            : 'mission-vision-pill text-[11px] font-bold uppercase tracking-wider text-[#B86118]/80';
        }
        if (text) {
          text.className = active
            ? 'mission-vision-text text-base leading-relaxed text-slate-100'
            : 'mission-vision-text text-base leading-relaxed text-slate-700';
        }
      }

      applyCardState(activeCard, true);
      applyCardState(inactiveCard, false);
    };

    window.openAboutMenu = function (e) {
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
      if (typeof closeMobileDrawer === 'function') closeMobileDrawer();
      window.closeAllProductsPage();
      const aboutView = document.getElementById('aboutPageView');
      const mainContent = document.getElementById('mainSiteContent');
      const dirPanel = document.getElementById('aboutDirectoryPanel');
      const subNav = document.getElementById('aboutSubNavBar');
      if (mainContent) mainContent.classList.add('hidden');
      if (aboutView) aboutView.classList.remove('hidden');
      if (dirPanel) dirPanel.classList.remove('hidden');
      if (subNav) subNav.classList.add('hidden');
      document.querySelectorAll('.about-view-panel').forEach(p => p.classList.add('hidden'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
      try {
        if (!syncingHistory && window.location.hash !== '#about') history.pushState(null, '', '#about');
      } catch (err) {}
    };

    window.switchAboutView = function (viewId) {
      const targetId = viewId || 'about-overview';
      if (typeof closeMobileDrawer === 'function') closeMobileDrawer();
      window.closeAllProductsPage();
      const aboutView = document.getElementById('aboutPageView');
      const mainContent = document.getElementById('mainSiteContent');
      const dirPanel = document.getElementById('aboutDirectoryPanel');
      const subNav = document.getElementById('aboutSubNavBar');
      if (mainContent) mainContent.classList.add('hidden');
      if (aboutView) aboutView.classList.remove('hidden');
      if (dirPanel) dirPanel.classList.add('hidden');
      if (subNav) subNav.classList.remove('hidden');

      document.querySelectorAll('.about-view-panel').forEach(p => {
        p.classList.toggle('hidden', p.getAttribute('data-about-view') !== targetId);
      });
      document.querySelectorAll('.about-tab-btn').forEach(btn => {
        const active = btn.getAttribute('data-about-tab') === targetId;
        btn.classList.toggle('bg-accent', active);
        btn.classList.toggle('bg-white/10', !active);
      });
      if (targetId === 'gallery') renderGalleryGrids(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      try {
        const nextHash = ABOUT_VIEW_HASHES[targetId];
        if (!syncingHistory && nextHash && window.location.hash !== nextHash) history.pushState(null, '', nextHash);
      } catch (err) {}
    };

    window.openAboutPage = function (e, viewId) {
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
      window.switchAboutView(viewId || 'about-overview');
    };

    renderGalleryGrids();

    function syncViewFromHash() {
      syncingHistory = true;
      try {
      const hash = window.location.hash;
      if (hash === '#all-products') {
        window.openAllProductsPage();
        return;
      }
      if (hash === '#about') {
        window.openAboutMenu();
        return;
      }
      const matchedAboutKey = Object.keys(ABOUT_VIEW_HASHES).find(key => ABOUT_VIEW_HASHES[key] === hash);
      if (matchedAboutKey) {
        window.switchAboutView(matchedAboutKey);
        return;
      }
      window.closeAllProductsPage();
      window.closeAboutPage();
      if (hash && hash.length > 1) {
        const targetEl = document.getElementById(hash.slice(1));
        if (targetEl) {
          requestAnimationFrame(() => {
            const headerEl = document.querySelector('header');
            const headerOffset = headerEl ? headerEl.offsetHeight + 8 : 96;
            const topPos = targetEl.getBoundingClientRect().top + window.pageYOffset - headerOffset;
            window.scrollTo({ top: Math.max(0, topPos), behavior: 'smooth' });
          });
        }
      }
      } finally { syncingHistory = false; }
    }

    window.addEventListener('popstate', syncViewFromHash);
    window.addEventListener('hashchange', syncViewFromHash);
    if (window.location.hash) {
      syncViewFromHash();
    }

    // 8. ENQUIRY FORM VALIDATION, WHATSAPP SUBMISSION & POPUP MODAL HANDLERS
    window.closeEnquirySentPopup = function () {
      const popup = document.getElementById('enquirySentPopupModal');
      if (popup) popup.classList.add('hidden');
      document.body.style.overflow = '';
    };

    window.closeEnquiryErrorPopup = function () {
      const popup = document.getElementById('enquiryErrorPopupModal');
      if (popup) popup.classList.add('hidden');
      document.body.style.overflow = '';
    };

    let lastPendingWhatsAppUrl = '';

    window.retryEnquirySubmission = function () {
      window.closeEnquiryErrorPopup();
      if (lastPendingWhatsAppUrl) {
        openQuotationWhatsApp();
      }
    };

    function openQuotationWhatsApp() {
      const tab = window.open('about:blank', '_blank');
      if (tab) {
        tab.opener = null;
        tab.location.replace(lastPendingWhatsAppUrl);
        document.getElementById('enquirySentPopupModal').classList.remove('hidden');
      } else {
        document.getElementById('enquirySentPopupModal').classList.add('hidden');
        document.getElementById('enquiryErrorPopupModal').classList.remove('hidden');
      }
      document.body.style.overflow = 'hidden';
    }

    const enquiryForm = document.getElementById('enquiryForm');
    if (enquiryForm) {
      enquiryForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const fields = [
          { id: 'fullName', errId: 'fullNameError', label: 'Customer Name' },
          { id: 'companyName', errId: 'companyNameError', label: 'Company Name' },
          { id: 'emailAddress', errId: 'emailAddressError', label: 'Email Address', isEmail: true },
          { id: 'mobileNumber', errId: 'mobileNumberError', label: 'Phone / WhatsApp', isPhone: true },
          { id: 'productInterested', errId: 'productInterestedError', label: 'Product Interest' },
          { id: 'locationField', errId: 'locationFieldError', label: 'Project / Delivery Location' },
          { id: 'enquiryMessage', errId: 'enquiryMessageError', label: 'Message / Technical Requirements' }
        ];

        let firstInvalid = null;
        const values = {};

        fields.forEach(f => {
          const input = document.getElementById(f.id);
          const errEl = document.getElementById(f.errId);
          const val = input ? input.value.trim() : '';
          values[f.id] = val;

          let errorMsg = '';
          if (!val) {
            errorMsg = f.label + ' is required.';
          } else if (f.isEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
            errorMsg = 'Please enter a valid email address.';
          } else if (f.isPhone && (!/^\+?[0-9(). -]+$/.test(val) || val.replace(/\D/g, '').length < 7 || val.replace(/\D/g, '').length > 15)) {
            errorMsg = 'Please enter a valid phone number (7–15 digits).';
          } else if (input && input.maxLength > 0 && val.length > input.maxLength) {
            errorMsg = f.label + ' is too long.';
          }
          if (input) input.setAttribute('aria-invalid', String(Boolean(errorMsg)));

          if (errorMsg) {
            if (!firstInvalid && input) firstInvalid = input;
            if (errEl) {
              errEl.textContent = errorMsg;
              errEl.classList.remove('hidden');
            }
            if (input) input.classList.add('border-red-500');
          } else {
            if (errEl) errEl.classList.add('hidden');
            if (input) input.classList.remove('border-red-500');
          }
        });

        if (firstInvalid) {
          firstInvalid.focus();
          firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }

        const waLines = [
          '*Eastern Metal Industries – Quotation Enquiry*',
          '• *Name:* ' + values.fullName,
          '• *Company:* ' + values.companyName,
          '• *Email:* ' + values.emailAddress,
          '• *Phone / WhatsApp:* ' + values.mobileNumber,
          '• *Product Interest:* ' + values.productInterested,
          '• *Location:* ' + values.locationField,
          '• *Requirements:* ' + values.enquiryMessage
        ];
        lastPendingWhatsAppUrl = 'https://wa.me/' + EMI_WHATSAPP_NUMBER + '?text=' + encodeURIComponent(waLines.join('\n'));

        const metaEl = document.getElementById('enquiryPopupMeta');
        if (metaEl) {
          const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
          metaEl.innerHTML =
            '<div><strong>Customer:</strong> ' + esc(values.fullName) + ' (' + esc(values.companyName) + ')</div>' +
            '<div><strong>Product:</strong> ' + esc(values.productInterested) + '</div>' +
            '<div><strong>Location:</strong> ' + esc(values.locationField) + '</div>';
        }

        openQuotationWhatsApp();
      });
    }

    // 9. LIGHTBOX TOUCH SWIPE, KEYBOARD ESC/ARROWS & RESPONSIVE RESIZE GUARDRAILS
    const productViewerStage = document.getElementById('productViewerStage');
    if (productViewerStage) {
      let pvTouchStartX = 0;
      let pvTouchStartY = 0;
      productViewerStage.addEventListener('touchstart', (e) => {
        pvTouchStartX = e.changedTouches[0].screenX;
        pvTouchStartY = e.changedTouches[0].screenY;
      }, { passive: true });
      productViewerStage.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].screenX - pvTouchStartX;
        const dy = e.changedTouches[0].screenY - pvTouchStartY;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
          if (dx < 0) window.nextProductViewerSlide();
          else window.prevProductViewerSlide();
        }
      }, { passive: true });
    }

    const lightboxStage = document.getElementById('lightboxStage');
    if (lightboxStage) {
      let lbTouchStartX = 0;
      let lbTouchStartY = 0;
      lightboxStage.addEventListener('touchstart', (e) => {
        lbTouchStartX = e.changedTouches[0].screenX;
        lbTouchStartY = e.changedTouches[0].screenY;
      }, { passive: true });
      lightboxStage.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].screenX - lbTouchStartX;
        const dy = e.changedTouches[0].screenY - lbTouchStartY;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
          if (dx < 0) window.nextGallerySlide();
          else window.prevGallerySlide();
        }
      }, { passive: true });
    }

    document.addEventListener('keydown', (e) => {
      const pvModal = document.getElementById('productImageViewerModal');
      if (pvModal && !pvModal.classList.contains('hidden')) {
        if (e.key === 'Escape') window.closeProductImageViewer();
        else if (e.key === 'ArrowRight') window.nextProductViewerSlide();
        else if (e.key === 'ArrowLeft') window.prevProductViewerSlide();
        return;
      }
      const lbModal = document.getElementById('galleryLightboxModal');
      if (lbModal && !lbModal.classList.contains('hidden')) {
        if (e.key === 'Escape') window.closeGalleryLightbox();
        else if (e.key === 'ArrowRight') window.nextGallerySlide();
        else if (e.key === 'ArrowLeft') window.prevGallerySlide();
        return;
      }
      if (e.key === 'Escape') {
        window.closeProductDetailModal();
        window.closeCertificateModal();
        window.closeEnquirySentPopup();
        window.closeEnquiryErrorPopup();
        if (typeof closeMobileDrawer === 'function') closeMobileDrawer();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 1200 && typeof closeMobileDrawer === 'function') {
        closeMobileDrawer();
      }
      const anyModalOpen = ['productDetailModal', 'productImageViewerModal', 'enquirySentPopupModal', 'enquiryErrorPopupModal', 'galleryLightboxModal', 'certificateZoomModal']
        .some(id => {
          const el = document.getElementById(id);
          return el && !el.classList.contains('hidden');
        });
      if (!anyModalOpen) {
        document.body.style.overflow = '';
      }
    }, { passive: true });

    window.addEventListener('orientationchange', () => {
      setTimeout(() => {
        if (window.innerWidth >= 1200 && typeof closeMobileDrawer === 'function') {
          closeMobileDrawer();
        }
        const anyModalOpen = ['productDetailModal', 'productImageViewerModal', 'enquirySentPopupModal', 'enquiryErrorPopupModal', 'galleryLightboxModal', 'certificateZoomModal']
          .some(id => {
            const el = document.getElementById(id);
            return el && !el.classList.contains('hidden');
          });
        if (!anyModalOpen) {
          document.body.style.overflow = '';
        }
      }, 150);
    }, { passive: true });

    // Clean, single-path delegated router for About Us, Our Products, and section links
    document.addEventListener('click', function (e) {
      if (!e || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }

      const link = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!link) return;

      const href = (link.getAttribute('href') || '').trim();
      if (!href || href === '#') return;

      if (href === '#about') {
        e.preventDefault();
        if (document.activeElement && typeof document.activeElement.blur === 'function') {
          document.activeElement.blur();
        }
        window.openAboutMenu(e);
        return;
      }

      const aboutMap = {
        '#about-overview': 'about-overview',
        '#emi-profile': 'emi-profile',
        '#qhse-policy': 'qhse-policy',
        '#about-gallery': 'gallery',
        '#about-accreditations': 'accreditations',
        '#mission-vision': 'mission-vision'
      };
      if (aboutMap[href]) {
        e.preventDefault();
        if (document.activeElement && typeof document.activeElement.blur === 'function') {
          document.activeElement.blur();
        }
        window.openAboutPage(e, aboutMap[href]);
        return;
      }

      if (href === '#all-products') {
        e.preventDefault();
        if (document.activeElement && typeof document.activeElement.blur === 'function') {
          document.activeElement.blur();
        }
        window.openAllProductsPage(e);
        return;
      }

      if (href === '#products') {
        e.preventDefault();
        if (document.activeElement && typeof document.activeElement.blur === 'function') {
          document.activeElement.blur();
        }
        const label = (link.textContent || '').toLowerCase();
        let cat = 'all';
        if (label.includes('insulated') || label.includes('composite panel')) cat = 'insulated';
        else if (label.includes('roofing') || label.includes('single-skin') || label.includes('cladding')) cat = 'roofing';
        else if (label.includes('hot rolled')) cat = 'hot-rolled';
        else if (label.includes('purlin')) cat = 'purlins';
        else if (label.includes('floor decking') || label.includes('steel sheets')) cat = 'structural';
        else if (label.includes('flashing') || label.includes('accessories')) cat = 'accessories';
        window.navigateToHomeSection(e, 'products', cat);
        return;
      }

      const homeSections = ['#home', '#company-intro', '#why-choose-emi', '#home-gallery', '#capabilities', '#certifications', '#industries', '#find-us', '#contact'];
      if (homeSections.includes(href)) {
        e.preventDefault();
        if (document.activeElement && typeof document.activeElement.blur === 'function') {
          document.activeElement.blur();
        }
        window.navigateToHomeSection(e, href.slice(1));
      }
    });
    // Keyboard support and focus management for existing dialogs.
    const emiDialogs = Array.from(document.querySelectorAll('[role="dialog"]'));
    const dialogOpen = d => !d.classList.contains('hidden');
    const focusable = d => Array.from(d.querySelectorAll('button, a[href], input, select, textarea, [tabindex="0"]')).filter(el => !el.disabled && el.getClientRects().length);
    const topDialog = () => emiDialogs.filter(dialogOpen).sort((a,b) => (parseInt(getComputedStyle(b).zIndex)||0)-(parseInt(getComputedStyle(a).zIndex)||0))[0];
    const dialogPreviousFocus = new WeakMap();
    emiDialogs.forEach(dialog => {
      let wasOpen = dialogOpen(dialog);
      new MutationObserver(() => {
        const isOpen = dialogOpen(dialog);
        if (isOpen === wasOpen) return;
        wasOpen = isOpen;
        if (isOpen) {
          dialogPreviousFocus.set(dialog, document.activeElement);
          (focusable(dialog)[0] || dialog).focus({preventScroll:true});
        } else {
          const previous = dialogPreviousFocus.get(dialog);
          if (previous && previous.isConnected && previous.getClientRects().length) previous.focus({preventScroll:true});
        }
      }).observe(dialog, {attributes:true, attributeFilter:['class']});
      dialog.tabIndex = -1;
    });
    document.addEventListener('keydown', event => {
      const dialog = topDialog();
      if (event.key === 'Tab' && dialog) {
        const items = focusable(dialog);
        if (!items.length) { event.preventDefault(); dialog.focus(); return; }
        const first = items[0], last = items[items.length-1];
        if (!dialog.contains(document.activeElement) || (event.shiftKey && document.activeElement === first) || (!event.shiftKey && document.activeElement === last)) {
          event.preventDefault(); (event.shiftKey ? last : first).focus();
        }
      }
      if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('img.cursor-zoom-in, img.cursor-zoom-out')) {
        event.preventDefault(); event.target.click();
      }
    });
  