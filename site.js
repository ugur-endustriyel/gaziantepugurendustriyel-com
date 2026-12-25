(() => {
  const WHATSAPP_PHONE = '905375617852';

  // Mobil menü
  const menu = document.getElementById('mobile-menu');
  const openBtn = document.getElementById('menu-open');
  const closeBtn = document.getElementById('menu-close');

  if (menu && openBtn && closeBtn) {
    const setMenuOpen = (isOpen) => {
      menu.setAttribute('aria-hidden', String(!isOpen));
      openBtn.setAttribute('aria-expanded', String(isOpen));
      document.body.toggleAttribute('data-menu-open', isOpen);
      (isOpen ? closeBtn : openBtn).focus();
    };

    openBtn.addEventListener('click', () => setMenuOpen(true));
    closeBtn.addEventListener('click', () => setMenuOpen(false));
    menu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.getAttribute('aria-hidden') === 'false') {
        setMenuOpen(false);
      }
    });
  }

  // Açılır teklif formu ve WhatsApp yönlendirmesi (web & mobil doğrudan geçiş)
  const quoteSection = document.getElementById('teklif');
  if (!quoteSection) return;

  const toggleBtn = quoteSection.querySelector('button[aria-expanded]');
  const form = quoteSection.querySelector('form');
  const topicSelect = form ? form.querySelector('select[name="grup"]') : null;
  if (!toggleBtn || !form) return;

  const setFormOpen = (isOpen, shouldFocus = false) => {
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
    form.setAttribute('aria-hidden', String(!isOpen));
    form.inert = !isOpen;
    if (isOpen && shouldFocus) {
      const firstInput = form.querySelector('input[type="text"], select');
      if (firstInput) setTimeout(() => firstInput.focus({ preventScroll: true }), 260);
    }
  };

  toggleBtn.addEventListener('click', () => {
    const isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
    setFormOpen(!isOpen, !isOpen);
  });

  const targetHash = '#' + quoteSection.id;
  document.querySelectorAll(`a[href="${targetHash}"]`).forEach((link) => {
    link.addEventListener('click', () => {
      const konu = link.getAttribute('data-konu');
      if (konu && topicSelect) {
        topicSelect.value = konu;
      }
      setFormOpen(true, true);
    });
  });
  if (location.hash === targetHash) {
    setFormOpen(true, false);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const ad = String(data.get('ad') || '').trim();
    const grup = String(data.get('grup') || '').trim();

    const isEn = (document.documentElement.lang || '').toLowerCase().startsWith('en');

    const lines = isEn
      ? [
          grup
            ? `Hello Uğur Endüstriyel, I would like information and a quote regarding ${grup}.`
            : 'Hello Uğur Endüstriyel, I would like information and a quote regarding your products and services.',
        ]
      : [
          grup
            ? `Merhaba Uğur Endüstriyel, ${grup} hakkında bilgi ve teklif almak istiyorum.`
            : 'Merhaba Uğur Endüstriyel, ürünleriniz ve hizmetleriniz hakkında bilgi ve teklif almak istiyorum.',
        ];

    if (ad) {
      lines.push('', isEn ? `• Name / Company: ${ad}` : `• Ad / Firma: ${ad}`);
    }

    const text = encodeURIComponent(lines.join('\n'));
    const isMobile =
      /Android|iPhone|iPad|iPod|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
      (navigator.maxTouchPoints > 1 && window.innerWidth < 1024);

    const url = isMobile
      ? `https://api.whatsapp.com/send?phone=${WHATSAPP_PHONE}&text=${text}`
      : `https://web.whatsapp.com/send?phone=${WHATSAPP_PHONE}&text=${text}`;

    if (isMobile) {
      window.location.href = url;
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  });
})();
