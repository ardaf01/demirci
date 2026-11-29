/* ==========================================================================
   ARFCODE — Clean Interactions
   No bloat, no gimmicks.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const isEnglish = document.documentElement.lang === 'en';

  // --------------------------------------------------------------------------
  // 1. Mobile Navigation Drawer
  // --------------------------------------------------------------------------
  const menuOpenBtn = document.getElementById('menu-open');
  const menuCloseBtn = document.getElementById('menu-close');
  const drawer = document.getElementById('mobile-drawer');
  const backdrop = document.getElementById('drawer-backdrop');

  function toggleDrawer(open) {
    if (!drawer || !backdrop) return;
    drawer.classList.toggle('is-open', open);
    backdrop.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (menuOpenBtn) menuOpenBtn.setAttribute('aria-expanded', String(open));
  }

  menuOpenBtn?.addEventListener('click', () => toggleDrawer(true));
  menuCloseBtn?.addEventListener('click', () => toggleDrawer(false));
  backdrop?.addEventListener('click', () => toggleDrawer(false));

  drawer?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => toggleDrawer(false));
  });

  // --------------------------------------------------------------------------
  // 2. Hero Product Showcase Tabs
  // --------------------------------------------------------------------------
  const showcaseTabs = document.querySelectorAll('.showcase-tab');
  const showcasePanels = document.querySelectorAll('.showcase-panel');
  const showcaseCaption = document.getElementById('showcase-caption');

  const captions = isEnglish
    ? {
        'panel-erp': '<strong>DershaneERP</strong> — Students, parents, billing, and schedules in one dashboard.',
        'panel-wa': '<strong>WhatsApp AI</strong> — 24/7 AI-assisted orders, appointments, and customer replies.',
        'panel-stock': '<strong>Operations &amp; Inventory</strong> — Real-time stock, branch, and order tracking.'
      }
    : {
        'panel-erp': '<strong>DershaneERP</strong> — Öğrenci, veli, ödeme ve ders programı tek panelde.',
        'panel-wa': '<strong>WhatsApp AI</strong> — 7/24 sipariş, randevu ve bilgi taleplerini karşılayan asistan.',
        'panel-stock': '<strong>Stok &amp; Otomasyon</strong> — Anlık stok, şube ve sipariş takip yönetimi.'
      };

  showcaseTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetId = tab.dataset.target;
      showcaseTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      showcasePanels.forEach((panel) => {
        panel.classList.toggle('is-active', panel.id === targetId);
      });
      if (showcaseCaption && captions[targetId]) {
        const span = showcaseCaption.querySelector('span');
        if (span) span.innerHTML = captions[targetId];
      }
    });
  });

  // --------------------------------------------------------------------------
  // 3. 10-Category Catalog Filter & Quick Jump
  // --------------------------------------------------------------------------
  const catalogButtons = document.querySelectorAll('.catalog-index-btn');
  const serviceBlocks = document.querySelectorAll('.service-block');
  const resetBtn = document.getElementById('catalog-reset');

  function applyCatalogFilter(filterId, shouldScroll = false) {
    catalogButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.filter === filterId);
    });

    serviceBlocks.forEach((block) => {
      const visible = filterId === 'all' || block.id === filterId;
      block.classList.toggle('is-hidden', !visible);
    });

    if (resetBtn) {
      resetBtn.classList.toggle('is-visible', filterId !== 'all');
    }

    if (shouldScroll) {
      const target = filterId === 'all'
        ? document.getElementById('hizmetler') || document.getElementById('services')
        : document.getElementById(filterId);
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  catalogButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyCatalogFilter(btn.dataset.filter, true);
    });
  });

  resetBtn?.addEventListener('click', () => {
    applyCatalogFilter('all', false);
  });

  // Ensure discipline strip anchor pills reset any active filter before jumping
  document.querySelectorAll('.discipline-pill, .footer-col a[href^="#hizmet-"], .footer-col a[href^="#service-"]').forEach((link) => {
    link.addEventListener('click', () => {
      applyCatalogFilter('all', false);
    });
  });

  // --------------------------------------------------------------------------
  // 4. Pre-select Service in Contact Form
  // --------------------------------------------------------------------------
  const serviceSelect = document.getElementById('service');
  document.querySelectorAll('[data-select-service]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const val = trigger.getAttribute('data-select-service');
      if (serviceSelect && val) {
        serviceSelect.value = val;
      }
    });
  });

  // --------------------------------------------------------------------------
  // 5. KVKK / Privacy Modal
  // --------------------------------------------------------------------------
  const kvkkModal = document.getElementById('kvkk-modal');
  const openKvkkLinks = [document.getElementById('open-kvkk'), document.getElementById('footer-kvkk')];
  const closeKvkkBtn = document.getElementById('close-kvkk');

  function setModalOpen(open) {
    if (!kvkkModal) return;
    kvkkModal.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }

  openKvkkLinks.forEach((el) => {
    el?.addEventListener('click', (e) => {
      e.preventDefault();
      setModalOpen(true);
    });
  });

  closeKvkkBtn?.addEventListener('click', () => setModalOpen(false));
  kvkkModal?.addEventListener('click', (e) => {
    if (e.target === kvkkModal) setModalOpen(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      toggleDrawer(false);
      setModalOpen(false);
    }
  });

  // --------------------------------------------------------------------------
  // 6. Contact Form Submission (CallMeBot WhatsApp Notification)
  // --------------------------------------------------------------------------
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  const submitBtn = document.getElementById('submit-btn');

  contactForm?.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('name')?.value.trim();
    const company = document.getElementById('company')?.value.trim() || '-';
    const phone = document.getElementById('phone')?.value.trim();
    const serviceEl = document.getElementById('service');
    const serviceLabel = serviceEl && serviceEl.selectedIndex > 0
      ? serviceEl.options[serviceEl.selectedIndex].text
      : '-';
    const message = document.getElementById('message')?.value.trim() || '-';
    const consent = document.getElementById('kvkk-consent');

    if (!name || !phone || (consent && !consent.checked)) {
      contactForm.reportValidity();
      return;
    }

    if (submitBtn) submitBtn.disabled = true;

    const whatsappText =
      `ARFCODE Web Talebi\n` +
      `Ad Soyad: ${name}\n` +
      `Kurum: ${company}\n` +
      `Telefon: ${phone}\n` +
      `Hizmet: ${serviceLabel}\n` +
      `Mesaj: ${message}`;

    const callMeBotUrl =
      `https://api.callmebot.com/whatsapp.php?phone=905384478018&text=${encodeURIComponent(whatsappText)}&apikey=7924408`;

    fetch(callMeBotUrl, { mode: 'no-cors' }).catch(() => {});

    if (formStatus) {
      formStatus.className = 'form-status is-success';
      formStatus.textContent = isEnglish
        ? 'Thank you. Your inquiry has been received and our team will contact you shortly.'
        : 'Talebiniz alındı. Ekibimiz en kısa sürede sizinle iletişime geçecektir.';
    }

    contactForm.reset();
    if (submitBtn) submitBtn.disabled = false;
  });
});
