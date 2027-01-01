/* SKIKDI Assistant: navigation and multilingual offline help. AI uses existing Supabase function when deployed. */
(() => {
  const menu = document.querySelector('.mobile-menu-toggle');
  const nav = document.getElementById('siteNav');
  if (menu && nav) {
    menu.addEventListener('click', () => {
      const open = menu.getAttribute('aria-expanded') !== 'true';
      menu.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('mobile-open', open);
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      nav.classList.remove('mobile-open'); menu.setAttribute('aria-expanded', 'false');
    }));
  }
  const isFrench = document.documentElement.lang === 'fr';
  // Local fallback only. Genuine AI answers require a deployed Edge Function.
  const reply = (message) => {
    const t = message.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const french = /bonjour|salut|merci|comment|signaler|signalement|suivre|suivi|route|trou|fuite|eclairage|photo|carte|commune|francais|langue|probleme|numero|statut/.test(t);
    const darija = /واش|كاين|راهي|راني|خويا|حبيت|نحب|وين|درت|بغيت|بلادي|حفرة|بلدية|تاع|ماء|ضو/.test(t);
    const useFr = french && !darija || (!darija && isFrench && !/[\u0600-\u06ff]/.test(t));
    if (/skk-|suiv|statut|تتبع|متابع|بلاغي|درت/.test(t)) return useFr ? 'Pour suivre votre signalement, saisissez votre identifiant SKK-XXXXXX dans le champ de suivi en haut de la page. Je ne peux pas confirmer un statut sans consulter le dossier.' : 'باش تتبع البلاغ تاعك، دخل رقم SKK-XXXXXX في خانة التتبع لفوق. ما نقدرش نأكد الحالة بلا ما نشوف الملف.';
    if (/photo|صورة|تصوير|صور/.test(t)) return useFr ? 'Vous pouvez joindre une photo JPG ou PNG de 5 Mo maximum. Évitez les visages et les plaques d’immatriculation.' : 'تقدر تزيد تصويرة JPG ولا PNG ما تفوتش 5 ميغا. حاول ما تبينش الوجوه ولا ترقيم السيارات.';
    if (/carte|localis|position|وين|موقع|خريطة|بلدية|commune/.test(t)) return useFr ? 'Indiquez la commune et cliquez sur la carte pour placer le point exact du problème.' : 'قولّي اسم البلدية والحي، وتقدر تضغط على الخريطة باش تحدد البلاصة بالضبط.';
    if (/langue|francais|دارجة|اللغة|عربي/.test(t)) return 'نقدر نعاونك بالدارجة والعربية والفرنسية. / Je peux vous aider en darija, arabe et français.';
    if (/trou|route|nid|حفرة|طريق|تسرب|fuite|ماء|ضو|eclairage/.test(t)) return useFr ? 'Je peux vous guider : choisissez le type de problème, indiquez la commune et décrivez le lieu. Confirmez les informations avant d’envoyer le formulaire.' : 'نعاونك تسجل بلاغ: اختار نوع المشكل، اكتب البلدية ووصف البلاصة، ومن بعد راجع المعلومات قبل ما تبعث.';
    return useFr ? 'Bonjour ! Moi, c’est Rafiq. Je vous guide pour créer un signalement, choisir sa catégorie ou retrouver son suivi. Que souhaitez-vous faire ?' : 'سلام! أنا رفيق سكيكدة 🇩🇿 نعاونك تسجل بلاغ، تختار نوع المشكل، ولا تتبع بلاغ قديم. واش حاب تدير؟';
  };
  if (typeof localChatReply === 'function') localChatReply = reply;
  const widget = document.getElementById('chatWidget');
  if (widget) {
    widget.setAttribute('aria-label', 'Rafiq de Skikda | رفيق سكيكدة');
    const launcher = document.getElementById('chatToggle');
    const panel = document.getElementById('chatPanel');
    if (launcher && panel) {
      const invite = document.createElement('aside');
      invite.className = 'chat-invite';
      invite.setAttribute('role', 'note');
      const mark = document.createElement('span');
      mark.className = 'chat-invite-mark';
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = '✦';
      const copy = document.createElement('span');
      copy.className = 'chat-invite-copy';
      const title = document.createElement('strong');
      const description = document.createElement('span');
      const closeInvite = document.createElement('button');
      closeInvite.type = 'button';
      closeInvite.className = 'chat-invite-close';
      closeInvite.setAttribute('aria-label', isFrench ? 'Masquer le conseil' : 'إخفاء التلميح');
      closeInvite.textContent = '×';
      if (isFrench) {
        title.textContent = 'Besoin d’un coup de main ?';
        description.textContent = 'Rafiq vous guide pour votre signalement.';
      } else {
        title.textContent = 'حاب مساعدة؟';
        description.textContent = 'رفيق يسهّل عليك إرسال البلاغ.';
      }
      copy.append(title, description);
      invite.append(mark, copy, closeInvite);
      widget.insertBefore(invite, launcher);
      invite.addEventListener('click', (event) => {
        if (event.target === closeInvite) return;
        launcher.click();
        invite.classList.remove('is-visible');
      });
      closeInvite.addEventListener('click', (event) => {
        event.stopPropagation();
        invite.classList.remove('is-visible');
        try { sessionStorage.setItem('skikda-chat-invite-dismissed', '1'); } catch { /* storage may be disabled */ }
      });
      launcher.addEventListener('click', () => {
        const open = launcher.getAttribute('aria-expanded') === 'true';
        widget.classList.toggle('chat-is-open', open);
        if (open) invite.classList.remove('is-visible');
      });
      try {
        if (!sessionStorage.getItem('skikda-chat-invite-dismissed')) {
          window.setTimeout(() => {
            if (launcher.getAttribute('aria-expanded') !== 'true') invite.classList.add('is-visible');
            window.setTimeout(() => invite.classList.remove('is-visible'), 10000);
          }, 1600);
        }
      } catch { /* storage may be disabled */ }
    }
  }

  const themeButton = document.createElement('button');
  themeButton.type = 'button';
  themeButton.className = 'theme-toggle';
  themeButton.id = 'themeToggle';
  const header = document.querySelector('.header-content');
  if (header) header.appendChild(themeButton);
  else {
    themeButton.classList.add('is-floating');
    document.body.appendChild(themeButton);
  }
  let theme = 'light';
  try { theme = localStorage.getItem('skikda-theme') === 'dark' ? 'dark' : 'light'; } catch { /* storage may be disabled */ }
  const updateThemeButton = () => {
    document.documentElement.dataset.theme = theme;
    if (isFrench) {
      themeButton.textContent = theme === 'light' ? '☾ Sombre' : '☀ Clair';
      themeButton.setAttribute('aria-label', theme === 'light' ? 'Activer le thème sombre' : 'Activer le thème clair');
    } else {
      themeButton.textContent = theme === 'light' ? '☾ داكن' : '☀ فاتح';
      themeButton.setAttribute('aria-label', theme === 'light' ? 'تفعيل المظهر الداكن' : 'تفعيل المظهر الفاتح');
    }
  };
  updateThemeButton();
  themeButton.addEventListener('click', () => {
    theme = theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('skikda-theme', theme); } catch { /* storage may be disabled */ }
    updateThemeButton();
  });
})();
