/* ==========================================================================
   ARFCODE — Refined Editorial Interactions
   Searchable catalog, scroll-spy, click-to-inquire, restrained motion.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const isEnglish = document.documentElement.lang === 'en';

  function normalizeText(str) {
    return (str || '')
      .toLocaleLowerCase('tr-TR')
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ş/g, 's')
      .replace(/ı/g, 'i')
      .replace(/İ/g, 'i')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c')
      .replace(/â/g, 'a')
      .trim();
  }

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
  // 2. Hero Product Showcase Tabs + Restrained Auto-Rotation
  // --------------------------------------------------------------------------
  const showcase = document.querySelector('.hero-showcase');
  const showcaseTabs = Array.from(document.querySelectorAll('.showcase-tab'));
  const showcasePanels = document.querySelectorAll('.showcase-panel');
  const showcaseCaption = document.getElementById('showcase-caption');
  const progressFill = document.getElementById('showcase-progress-fill');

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

  let activeTabIndex = 0;
  let showcasePaused = false;
  let progressTick = 0;
  const ROTATE_MS = 6000;
  const TICK_MS = 100;

  function activateShowcaseTab(index) {
    const tab = showcaseTabs[index];
    if (!tab) return;
    activeTabIndex = index;
    const targetId = tab.dataset.target;

    showcaseTabs.forEach((t, i) => {
      const active = i === index;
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

    progressTick = 0;
    if (progressFill) progressFill.style.width = '0%';
  }

  showcaseTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      activateShowcaseTab(index);
      showcasePaused = true;
    });
  });

  showcase?.addEventListener('mouseenter', () => { showcasePaused = true; });
  showcase?.addEventListener('mouseleave', () => { showcasePaused = false; });

  if (showcaseTabs.length > 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setInterval(() => {
      if (showcasePaused) return;
      progressTick += TICK_MS;
      const pct = Math.min(100, (progressTick / ROTATE_MS) * 100);
      if (progressFill) progressFill.style.width = `${pct}%`;
      if (progressTick >= ROTATE_MS) {
        activateShowcaseTab((activeTabIndex + 1) % showcaseTabs.length);
      }
    }, TICK_MS);
  }

  // --------------------------------------------------------------------------
  // 3. 10-Category Catalog Filter, Instant Search & Scroll-Spy
  // --------------------------------------------------------------------------
  const catalogButtons = document.querySelectorAll('.catalog-index-btn');
  const serviceBlocks = Array.from(document.querySelectorAll('.service-block'));
  const resetBtn = document.getElementById('catalog-reset');
  const searchInput = document.getElementById('catalog-search');
  const searchClear = document.getElementById('catalog-search-clear');
  const catalogCount = document.getElementById('catalog-count');
  const catalogEmpty = document.getElementById('catalog-empty');

  let currentFilter = 'all';

  function updateCatalogView(shouldScroll = false) {
    const rawQuery = searchInput ? searchInput.value.trim() : '';
    const query = normalizeText(rawQuery);

    if (searchClear) {
      searchClear.classList.toggle('is-visible', rawQuery.length > 0);
    }

    let visibleBlocks = 0;
    let visibleItems = 0;

    serviceBlocks.forEach((block) => {
      const matchesFilter = currentFilter === 'all' || block.id === currentFilter;
      const titleText = normalizeText(block.querySelector('.service-title')?.textContent);
      const descText = normalizeText(block.querySelector('.service-desc')?.textContent);
      const items = Array.from(block.querySelectorAll('.service-items-grid li'));

      let blockHasItemMatch = false;
      let matchedItemCount = 0;

      items.forEach((li) => {
        const itemText = normalizeText(li.textContent);
        if (!query) {
          li.classList.remove('is-match-dim', 'is-match-hit');
          matchedItemCount++;
        } else if (itemText.includes(query)) {
          li.classList.remove('is-match-dim');
          li.classList.add('is-match-hit');
          blockHasItemMatch = true;
          matchedItemCount++;
        } else {
          li.classList.remove('is-match-hit');
          li.classList.add('is-match-dim');
        }
      });

      const matchesQuery = !query || titleText.includes(query) || descText.includes(query) || blockHasItemMatch;
      const isVisible = matchesFilter && matchesQuery;

      block.classList.toggle('is-hidden', !isVisible);

      if (isVisible) {
        visibleBlocks++;
        visibleItems += query && !blockHasItemMatch ? items.length : matchedItemCount;
      }
    });

    if (catalogCount) {
      catalogCount.textContent = isEnglish
        ? `${visibleBlocks} categories · ${visibleItems} services`
        : `${visibleBlocks} kategori · ${visibleItems} hizmet`;
    }

    if (catalogEmpty) {
      catalogEmpty.classList.toggle('is-visible', visibleBlocks === 0);
    }

    if (resetBtn) {
      resetBtn.classList.toggle('is-visible', currentFilter !== 'all' || rawQuery.length > 0);
    }

    if (shouldScroll) {
      const target = currentFilter === 'all'
        ? document.getElementById('hizmetler') || document.getElementById('services')
        : document.getElementById(currentFilter);
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  catalogButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentFilter = btn.dataset.filter;
      catalogButtons.forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.classList.remove('is-inview');
      });
      updateCatalogView(true);
    });
  });

  searchInput?.addEventListener('input', () => {
    if (currentFilter !== 'all' && searchInput.value.trim().length > 0) {
      currentFilter = 'all';
      catalogButtons.forEach((b) => b.classList.toggle('is-active', b.dataset.filter === 'all'));
    }
    updateCatalogView(false);
  });

  searchClear?.addEventListener('click', () => {
    if (searchInput) searchInput.value = '';
    updateCatalogView(false);
    searchInput?.focus();
  });

  resetBtn?.addEventListener('click', () => {
    currentFilter = 'all';
    if (searchInput) searchInput.value = '';
    catalogButtons.forEach((b) => b.classList.toggle('is-active', b.dataset.filter === 'all'));
    updateCatalogView(false);
  });

  document.querySelectorAll('.discipline-pill, .footer-col a[href^="#hizmet-"], .footer-col a[href^="#service-"]').forEach((link) => {
    link.addEventListener('click', () => {
      currentFilter = 'all';
      if (searchInput) searchInput.value = '';
      catalogButtons.forEach((b) => b.classList.toggle('is-active', b.dataset.filter === 'all'));
      updateCatalogView(false);
    });
  });

  // Scroll-Spy for Sticky Left Catalog Index
  if ('IntersectionObserver' in window && serviceBlocks.length) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        if (currentFilter !== 'all') return;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            catalogButtons.forEach((b) => {
              b.classList.toggle('is-inview', b.dataset.filter === entry.target.id);
            });
          }
        });
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: 0 }
    );
    serviceBlocks.forEach((block) => spyObserver.observe(block));
  }

  // --------------------------------------------------------------------------
  // 4. Pre-select Service (Category Buttons & Click-to-Inquire Service Items)
  // --------------------------------------------------------------------------
  const serviceSelect = document.getElementById('service');
  const messageTextarea = document.getElementById('message');
  const contactSection = document.getElementById('iletisim') || document.getElementById('contact');

  document.querySelectorAll('[data-select-service]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const val = trigger.getAttribute('data-select-service');
      if (serviceSelect && val) serviceSelect.value = val;
    });
  });

  serviceBlocks.forEach((block) => {
    const serviceKey = block.getAttribute('data-service-key');
    block.querySelectorAll('.service-items-grid li').forEach((li) => {
      li.title = isEnglish ? 'Click to request a quote for this service' : 'Bu hizmet için teklif istemek üzere tıklayın';
      li.addEventListener('click', () => {
        const itemName = li.textContent.trim();
        if (serviceSelect && serviceKey) serviceSelect.value = serviceKey;
        if (messageTextarea) {
          messageTextarea.value = isEnglish
            ? `I would like to request information and a quote regarding "${itemName}".`
            : `"${itemName}" hizmeti hakkında detaylı bilgi ve teklif almak istiyorum.`;
        }
        contactSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(() => document.getElementById('name')?.focus(), 450);
      });
    });
  });

  // --------------------------------------------------------------------------
  // 5. Subtle Scroll Reveal & Back-to-Top
  // --------------------------------------------------------------------------
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && revealEls.length) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-revealed'));
  }

  const backToTopBtn = document.getElementById('back-to-top');
  const readingProgress = document.getElementById('reading-progress');

  if (backToTopBtn || readingProgress) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (backToTopBtn) backToTopBtn.classList.toggle('is-visible', y > 520);
      if (readingProgress) {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docH > 0 ? Math.min(100, (y / docH) * 100) : 0;
        readingProgress.style.width = `${pct}%`;
      }
    }, { passive: true });

    backToTopBtn?.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // --------------------------------------------------------------------------
  // 5b. Sector Solution Configurator Tabs & Package Pre-fill
  // --------------------------------------------------------------------------
  const sectorTabs = document.querySelectorAll('.sector-tab');
  const sectorPanels = document.querySelectorAll('.sector-panel');

  sectorTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetId = tab.dataset.sector;
      sectorTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      sectorPanels.forEach((panel) => {
        panel.classList.toggle('is-active', panel.id === targetId);
      });
    });
  });

  document.querySelectorAll('[data-sector-inquire]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-sector-inquire');
      const label = btn.getAttribute('data-sector-label');
      if (serviceSelect && key) serviceSelect.value = key;
      if (messageTextarea && label) {
        messageTextarea.value = `${label} hakkında kapsam ve fiyat teklifi almak istiyorum.`;
      }
    });
  });

  // --------------------------------------------------------------------------
  // 5c. Editorial FAQ Accordion
  // --------------------------------------------------------------------------
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    const icon = item.querySelector('.faq-icon');
    trigger?.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');
      faqItems.forEach((other) => {
        other.classList.remove('is-open');
        other.querySelector('.faq-trigger')?.setAttribute('aria-expanded', 'false');
        const otherIcon = other.querySelector('.faq-icon');
        if (otherIcon) otherIcon.textContent = '+';
      });
      if (!isOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        if (icon) icon.textContent = '−';
      }
    });
  });

  // --------------------------------------------------------------------------
  // 5d. Multi-Select Scope Chips
  // --------------------------------------------------------------------------
  const scopeChips = document.querySelectorAll('.scope-chip');
  scopeChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chip.classList.toggle('is-selected');
    });
  });

  // --------------------------------------------------------------------------
  // 5e. Interactive WhatsApp AI Simulation Playground
  // --------------------------------------------------------------------------
  const demoButtons = document.querySelectorAll('.demo-scenario-btn');
  const demoThread = document.getElementById('demo-thread');
  const demoRecordTitle = document.getElementById('demo-record-title');
  const demoRecordStatus = document.getElementById('demo-record-status');
  const demoRecordRows = document.getElementById('demo-record-rows');

  const demoData = {
    order: {
      title: 'SİPARİŞ KAYDI #4821',
      status: 'MUTFAĞA İLETİLDİ',
      messages: [
        { role: 'user', meta: 'Müşteri · Sesli Mesaj (0:06)', text: '“İki adet dana antrikot, bir tane ev yapımı limonata gönderebilir misiniz? Adres aynı.”' },
        { role: 'ai', meta: 'ARFCODE WhatsApp AI · 1.2 sn', text: 'Sesli mesajınız alındı. 2x Dana Antrikot ve 1x Limonata siparişiniz kayıtlı adresiniz için oluşturuldu. Tahmini teslimat 25 dk.' }
      ],
      rows: [
        ['KANAL', 'WhatsApp Sesli -> Metin'],
        ['ÜRÜNLER', '2x Antrikot, 1x Limonata'],
        ['ADRES', 'Kayıtlı Müşteri Profili'],
        ['ERP / POS', 'Stoktan otomatik düşüldü']
      ]
    },
    appointment: {
      title: 'RANDEVU KAYDI #1094',
      status: 'TAKVİME EKLENDİ',
      messages: [
        { role: 'user', meta: 'Müşteri · Yazılı Mesaj', text: 'Yarın öğleden sonra 14:30 civarı müsait randevunuz var mı?' },
        { role: 'ai', meta: 'ARFCODE WhatsApp AI · 0.9 sn', text: 'Yarın 14:30 seansı müsait. Randevunuzu adınıza oluşturdum; 2 saat önce otomatik hatırlatma mesajı iletilecektir.' }
      ],
      rows: [
        ['TARİH / SAAT', 'Yarın · 14:30'],
        ['DURUM', 'Çakışma kontrolü geçti'],
        ['HATIRLATMA', 'SMS & WhatsApp zamanlandı'],
        ['CRM', 'Müşteri kartına işlendi']
      ]
    },
    school: {
      title: 'DERSHANEERP · VELİ TALEBİ',
      status: 'VELİYE YANITLANDI',
      messages: [
        { role: 'user', meta: 'Veli · Yazılı Mesaj', text: 'Merhaba, 11. sınıf TYT grubu kayıt ve taksit bilgisi alabilir miyim?' },
        { role: 'ai', meta: 'ARFCODE WhatsApp AI · 1.1 sn', text: 'Merhaba. 11. sınıf TYT hafta sonu ve hafta içi gruplarımız mevcut. Eğitim danışmanımızla ücretsiz görüşme için yarın 16:00 uygun mu?' }
      ],
      rows: [
        ['PROGRAM', '11. Sınıf TYT Hazırlık'],
        ['KAYNAK', 'WhatsApp Ön Kayıt'],
        ['DERSHANEERP', 'Aday veli listesine eklendi'],
        ['SONRAKİ ADIM', 'Görüşme randevusu önerildi']
      ]
    }
  };

  function renderDemoScenario(key) {
    const scenario = demoData[key];
    if (!scenario || !demoThread || !demoRecordRows) return;

    demoButtons.forEach((b) => b.classList.toggle('is-active', b.dataset.demo === key));

    demoThread.innerHTML = scenario.messages
      .map((m) => `
        <div class="demo-msg demo-msg-${m.role}">
          <span class="demo-msg-meta">${m.meta}</span>
          ${m.text}
        </div>
      `)
      .join('');

    if (demoRecordTitle) demoRecordTitle.textContent = scenario.title;
    if (demoRecordStatus) demoRecordStatus.textContent = scenario.status;

    demoRecordRows.innerHTML = scenario.rows
      .map(([k, v]) => `
        <div class="demo-record-row">
          <span>${k}</span>
          <strong>${v}</strong>
        </div>
      `)
      .join('');
  }

  demoButtons.forEach((btn) => {
    btn.addEventListener('click', () => renderDemoScenario(btn.dataset.demo));
  });

  if (demoThread) renderDemoScenario('order');

  // --------------------------------------------------------------------------
  // 5f. Copy-to-Clipboard Contact Buttons
  // --------------------------------------------------------------------------
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.getAttribute('data-copy');
      if (!value || !navigator.clipboard) return;
      navigator.clipboard.writeText(value).then(() => {
        const original = btn.textContent;
        btn.textContent = 'Kopyalandı';
        btn.classList.add('is-copied');
        setTimeout(() => {
          btn.textContent = original;
          btn.classList.remove('is-copied');
        }, 1800);
      }).catch(() => {});
    });
  });

  // --------------------------------------------------------------------------
  // 6. KVKK / Privacy Modal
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
  // 7. Contact Form Submission (CallMeBot WhatsApp Notification)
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

    const selectedScopes = Array.from(document.querySelectorAll('.scope-chip.is-selected'))
      .map((c) => c.getAttribute('data-scope'))
      .filter(Boolean)
      .join(', ') || '-';

    const whatsappText =
      `ARFCODE Web Talebi\n` +
      `Ad Soyad: ${name}\n` +
      `Kurum: ${company}\n` +
      `Telefon: ${phone}\n` +
      `Hizmet: ${serviceLabel}\n` +
      `Kapsam: ${selectedScopes}\n` +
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
    scopeChips.forEach((c) => c.classList.remove('is-selected'));
    if (submitBtn) submitBtn.disabled = false;
  });

  // Initial count sync
  updateCatalogView(false);
});
