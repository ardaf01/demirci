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
  // 5g. Live Custom Message Input inside WhatsApp AI Demo
  // --------------------------------------------------------------------------
  const demoInputForm = document.getElementById('demo-input-form');
  const demoCustomInput = document.getElementById('demo-custom-input');

  demoInputForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const raw = demoCustomInput?.value.trim();
    if (!raw || !demoThread || !demoRecordRows) return;

    const clean = normalizeText(raw);
    let reply = 'Mesajınız alındı. Talebinizi analiz edip ilgili birime aktardım; müşteri temsilcimiz veya sistemimiz birkaç saniye içinde detayları paylaşacaktır.';
    let title = 'OTOMATİK TALEP KAYDI';
    let status = 'CRM\'E AKTARILDI';
    let rows = [
      ['KANAL', 'WhatsApp AI Canlı Test'],
      ['NİYET ANALİZİ', 'Bilgi / Teklif Talebi'],
      ['YANIT SÜRESİ', '0.8 sn'],
      ['DURUM', 'Müşteri kartı oluşturuldu']
    ];

    if (clean.includes('randevu') || clean.includes('rezervasyon') || clean.includes('saat') || clean.includes('yarin')) {
      reply = `Talebinizi anladım ("${raw}"). Takvimdeki müsaitlik kontrol edildi; randevu ön kaydınız oluşturuldu ve otomatik hatırlatma zamanlandı.`;
      title = 'RANDEVU KAYDI #2048';
      status = 'TAKVİME İŞLENDİ';
      rows = [
        ['NİYET', 'Randevu / Rezervasyon'],
        ['MESAJ', raw.slice(0, 34)],
        ['ÇAKIŞMA', 'Kontrol edildi · Müsait'],
        ['BİLDİRİM', 'WhatsApp & SMS aktif']
      ];
    } else if (clean.includes('siparis') || clean.includes('kahve') || clean.includes('yemek') || clean.includes('menu') || clean.includes('adet') || clean.includes('gonder')) {
      reply = `Siparişiniz alındı ("${raw}"). Ürünler stoktan kontrol edildi ve hazırlık ekranına iletildi. Onay mesajınız paylaşıldı.`;
      title = 'SİPARİŞ KAYDI #4892';
      status = 'STOKTAN DÜŞÜLDÜ';
      rows = [
        ['NİYET', 'Otonom Sipariş'],
        ['İÇERİK', raw.slice(0, 34)],
        ['STOK / POS', 'Anlık senkronize'],
        ['TESLİMAT', 'Hazırlık sırasına alındı']
      ];
    } else if (clean.includes('dershane') || clean.includes('okul') || clean.includes('ogrenci') || clean.includes('sinif') || clean.includes('taksit')) {
      reply = 'DershaneERP kayıt ve program bilgisi talebiniz alındı. Veli ön kayıt kartınız oluşturuldu; eğitim danışmanımız için görüşme saati önerildi.';
      title = 'DERSHANEERP · ÖN KAYIT';
      status = 'ADAY LİSTESİNDE';
      rows = [
        ['MODÜL', 'DershaneERP Veli Akışı'],
        ['TALEP', raw.slice(0, 34)],
        ['PORTAL', 'Veli & Öğretmen hazır'],
        ['SONRAKİ ADIM', 'Demo / Görüşme planlandı']
      ];
    } else if (clean.includes('nfc') || clean.includes('qr') || clean.includes('yorum') || clean.includes('instagram')) {
      reply = 'Logonuza özel Akıllı NFC & QR masa standı ve dijital menü talebiniz kaydedildi. Tasarım önizlemesi hazırlanmak üzere ekibe iletildi.';
      title = 'NFC & QR ÜRETİM TALEBİ';
      status = 'TASARIM SIRASINDA';
      rows = [
        ['ÜRÜN', 'Logolu NFC & QR Stand'],
        ['BAĞLANTI', 'Google Yorum · Menü · IG'],
        ['TESLİMAT', 'Özel baskı & kurulum'],
        ['DEMO', 'menu-demo.html aktif']
      ];
    }

    demoButtons.forEach((b) => b.classList.remove('is-active'));
    demoThread.innerHTML = `
      <div class="demo-msg demo-msg-user">
        <span class="demo-msg-meta">Siz · Canlı Test</span>
        ${raw.replace(/</g, '&lt;').replace(/>/g, '&gt;')}
      </div>
      <div class="demo-msg demo-msg-ai">
        <span class="demo-msg-meta">ARFCODE WhatsApp AI · 0.8 sn</span>
        ${reply}
      </div>
    `;
    if (demoRecordTitle) demoRecordTitle.textContent = title;
    if (demoRecordStatus) demoRecordStatus.textContent = status;
    demoRecordRows.innerHTML = rows
      .map(([k, v]) => `<div class="demo-record-row"><span>${k}</span><strong>${v}</strong></div>`)
      .join('');

    demoCustomInput.value = '';
  });

  // --------------------------------------------------------------------------
  // 5h. Interactive Project Scope & Timeline Estimator
  // --------------------------------------------------------------------------
  const scaleBtns = document.querySelectorAll('#est-scale-grid .est-scale-btn');
  const modBtns = document.querySelectorAll('#est-modules-grid .est-module-btn, #est-integrations-grid .est-module-btn');
  const estScaleBadge = document.getElementById('est-scale-badge');
  const estDuration = document.getElementById('est-duration');
  const estCount = document.getElementById('est-count');
  const estStackList = document.getElementById('est-stack-list');
  const estDeliverables = document.getElementById('est-deliverables');
  const estTransferBtn = document.getElementById('est-transfer-btn');

  let estMult = 1;
  let estScaleLabel = 'Tek Şube / KOBİ';

  function updateEstimator() {
    if (!estDuration || !estStackList || !estDeliverables) return;
    const selected = Array.from(modBtns).filter((b) => b.classList.contains('is-selected'));

    if (selected.length === 0) {
      estDuration.textContent = '1 – 2 Hafta';
      if (estCount) estCount.textContent = '0 Modül';
      estStackList.innerHTML = '<span class="est-stack-pill">Keşif &amp; Mimari Analiz</span>';
      estDeliverables.innerHTML = '<li>En az bir modül seçerek tahmini teslim planını oluşturun.</li>';
      return;
    }

    // Parallel engineering efficiency: additional modules overlap slightly
    const rawWeeks = selected.reduce((sum, b) => sum + parseFloat(b.dataset.weeks || '1'), 0);
    const effective = Math.max(1, rawWeeks * (selected.length > 2 ? 0.78 : 0.92) * estMult);
    const minW = Math.max(1, Math.floor(effective));
    const maxW = Math.max(minW + 1, Math.ceil(effective * 1.25));

    estDuration.textContent = `${minW} – ${maxW} Hafta`;
    if (estCount) estCount.textContent = `${selected.length} Modül`;
    if (estScaleBadge) estScaleBadge.textContent = estScaleLabel.split('/')[0].trim().toUpperCase();

    const stackSet = new Set(['Bulut Altyapı', 'KVKK & Güvenlik']);
    selected.forEach((b) => {
      (b.dataset.stack || '').split(',').forEach((s) => {
        if (s.trim()) stackSet.add(s.trim());
      });
    });

    estStackList.innerHTML = Array.from(stackSet)
      .map((s) => `<span class="est-stack-pill">${s}</span>`)
      .join('');

    estDeliverables.innerHTML = selected
      .map((b) => `<li>${b.dataset.mod}</li>`)
      .join('');
  }

  scaleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      scaleBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      estMult = parseFloat(btn.dataset.mult || '1');
      estScaleLabel = btn.querySelector('strong')?.textContent.trim() || 'KOBİ';
      updateEstimator();
    });
  });

  modBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('is-selected');
      updateEstimator();
    });
  });

  estTransferBtn?.addEventListener('click', () => {
    const selected = Array.from(modBtns)
      .filter((b) => b.classList.contains('is-selected'))
      .map((b) => b.dataset.mod);
    if (messageTextarea) {
      messageTextarea.value =
        `Mimari Planlayıcı Özeti:\n` +
        `• Ölçek: ${estScaleLabel}\n` +
        `• Tahmini Süre: ${estDuration?.textContent || ''}\n` +
        `• Seçili Modüller: ${selected.length ? selected.join(', ') : 'Özel kapsam'}`;
    }
  });

  if (estDuration) updateEstimator();

  // --------------------------------------------------------------------------
  // 5i. Command Palette (⌘K / Ctrl+K)
  // --------------------------------------------------------------------------
  const cmdOpenBtn = document.getElementById('cmd-open');
  const cmdBackdrop = document.getElementById('cmd-backdrop');
  const cmdInput = document.getElementById('cmd-input');
  const cmdResults = document.getElementById('cmd-results');

  const cmdEntries = [];
  if (cmdBackdrop && cmdResults) {
    // Sections & Quick Actions
    cmdEntries.push(
      { group: 'Hızlı Erişim', label: 'İnteraktif Mimari Planlayıcı', sub: 'Süre & Kapsam', href: '#planlayici' },
      { group: 'Hızlı Erişim', label: 'Sektörel Çözüm Paketleri', sub: '5 Sektör', href: '#sektorler' },
      { group: 'Hızlı Erişim', label: 'Canlı WhatsApp AI Simülasyonu', sub: 'İnteraktif Demo', href: '#urunler' },
      { group: 'Hızlı Erişim', label: 'Canlı QR Menü Demosunu Aç', sub: 'menu-demo.html', href: 'menu-demo.html', external: true },
      { group: 'Hızlı Erişim', label: 'Teklif Al / İletişime Geç', sub: 'Form & WhatsApp', href: '#iletisim' }
    );

    // 10 Categories & individual items
    serviceBlocks.forEach((block) => {
      const num = block.querySelector('.service-num')?.textContent.trim() || '';
      const title = block.querySelector('.service-title')?.textContent.trim() || '';
      const key = block.getAttribute('data-service-key') || '';
      if (title) {
        cmdEntries.push({ group: 'Kategoriler', label: `${num} · ${title}`, sub: 'Kategori', href: `#${block.id}` });
      }
      block.querySelectorAll('.service-items-grid li').forEach((li) => {
        const text = li.textContent.trim();
        cmdEntries.push({
          group: 'Hizmetler',
          label: text,
          sub: title,
          href: '#iletisim',
          selectKey: key,
          prefill: `"${text}" hizmeti hakkında bilgi ve teklif almak istiyorum.`
        });
      });
    });
  }

  let cmdHighlightIdx = 0;

  function renderCmdResults(queryRaw = '') {
    if (!cmdResults) return;
    const q = normalizeText(queryRaw);
    const filtered = q
      ? cmdEntries.filter((e) => normalizeText(e.label).includes(q) || normalizeText(e.sub).includes(q)).slice(0, 14)
      : cmdEntries.slice(0, 10);

    if (filtered.length === 0) {
      cmdResults.innerHTML = '<div class="cmd-group-label">Eşleşen sonuç bulunamadı — Özel yazılım talebi için İletişim bölümünü kullanabilirsiniz.</div>';
      return;
    }

    cmdHighlightIdx = 0;
    let currentGroup = '';
    cmdResults.innerHTML = filtered
      .map((item, idx) => {
        let html = '';
        if (item.group !== currentGroup) {
          currentGroup = item.group;
          html += `<div class="cmd-group-label">${currentGroup}</div>`;
        }
        html += `
          <button type="button" class="cmd-item ${idx === 0 ? 'is-highlighted' : ''}" data-cmd-idx="${idx}">
            <span>${item.label}</span>
            <span class="cmd-item-sub">${item.sub}</span>
          </button>
        `;
        return html;
      })
      .join('');

    cmdResults.querySelectorAll('.cmd-item').forEach((btn, idx) => {
      btn.addEventListener('click', () => executeCmdItem(filtered[idx]));
      btn.addEventListener('mouseenter', () => {
        cmdHighlightIdx = idx;
        cmdResults.querySelectorAll('.cmd-item').forEach((el, i) => el.classList.toggle('is-highlighted', i === idx));
      });
    });

    cmdResults._currentItems = filtered;
  }

  function executeCmdItem(item) {
    if (!item) return;
    setCmdOpen(false);
    if (item.external) {
      window.open(item.href, '_blank', 'noopener,noreferrer');
      return;
    }
    if (item.selectKey && serviceSelect) serviceSelect.value = item.selectKey;
    if (item.prefill && messageTextarea) messageTextarea.value = item.prefill;
    if (item.href.startsWith('#hizmet-')) {
      currentFilter = 'all';
      if (searchInput) searchInput.value = '';
      updateCatalogView(false);
    }
    const target = document.querySelector(item.href);
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function setCmdOpen(open) {
    if (!cmdBackdrop) return;
    cmdBackdrop.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) {
      if (cmdInput) cmdInput.value = '';
      renderCmdResults('');
      setTimeout(() => cmdInput?.focus(), 20);
    }
  }

  cmdOpenBtn?.addEventListener('click', () => setCmdOpen(true));
  cmdBackdrop?.addEventListener('click', (e) => {
    if (e.target === cmdBackdrop) setCmdOpen(false);
  });
  cmdInput?.addEventListener('input', (e) => renderCmdResults(e.target.value));

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      setCmdOpen(!cmdBackdrop?.classList.contains('is-open'));
      return;
    }
    if (!cmdBackdrop?.classList.contains('is-open')) return;
    const items = cmdResults?._currentItems || [];
    const btns = cmdResults?.querySelectorAll('.cmd-item') || [];
    if (e.key === 'ArrowDown' && items.length) {
      e.preventDefault();
      cmdHighlightIdx = (cmdHighlightIdx + 1) % items.length;
      btns.forEach((b, i) => b.classList.toggle('is-highlighted', i === cmdHighlightIdx));
      btns[cmdHighlightIdx]?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'ArrowUp' && items.length) {
      e.preventDefault();
      cmdHighlightIdx = (cmdHighlightIdx - 1 + items.length) % items.length;
      btns.forEach((b, i) => b.classList.toggle('is-highlighted', i === cmdHighlightIdx));
      btns[cmdHighlightIdx]?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && items[cmdHighlightIdx]) {
      e.preventDefault();
      executeCmdItem(items[cmdHighlightIdx]);
    } else if (e.key === 'Escape') {
      setCmdOpen(false);
    }
  });

  // --------------------------------------------------------------------------
  // 5j. Active Header Navigation Scroll-Spy
  // --------------------------------------------------------------------------
  const headerLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  if ('IntersectionObserver' in window && headerLinks.length) {
    const sections = headerLinks
      .map((a) => document.querySelector(a.getAttribute('href')))
      .filter(Boolean);
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            headerLinks.forEach((a) => a.classList.toggle('is-current', a.getAttribute('href') === id));
          }
        });
      },
      { rootMargin: '-30% 0px -60% 0px', threshold: 0 }
    );
    sections.forEach((s) => navObserver.observe(s));
  }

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
