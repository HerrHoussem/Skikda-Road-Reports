/* Skikdi Assistant: responsive navigation, bilingual offline guidance, and saved color theme. */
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
  // Helpful local replies keep the quick prompts useful when the AI service is unavailable.
  const reply = (message) => {
    const t = message.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const hasArabic = /[\u0600-\u06ff]/.test(message);
    const darija = /واش|كاين|راهي|راني|خويا|حبيت|نحب|وين|درت|بغيت|بلادي|حفرة|بلدية|تاع|ماء|ضو|كيفاش|نتبع/.test(message) || /\b(wach|wesh|kifach|n9der|bghit|3lach|win|ntaba3)\b/i.test(message);
    const french = /bonjour|salut|merci|comment|signaler|signalement|suivre|suivi|route|trou|fuite|eclairage|photo|carte|commune|francais|langue|probleme|numero|statut|inclure|ecrire|quoi/.test(t);
    const useFr = !hasArabic && (french || isFrench && !darija);
    const answers = useFr ? {
      language: 'Je comprends le français, l’arabe et la darija algérienne. Écrivez comme vous parlez; vous n’avez pas besoin de choisir des mots-clés.',
      tracking: 'Pour suivre un signalement, saisissez son numéro (par exemple SKK-123456) dans le champ en haut de la page, puis cliquez sur « Suivre ». Je ne peux pas confirmer son statut sans consulter le dossier.',
      photo: 'La photo est facultative. Vous pouvez joindre une image JPG ou PNG de 5 Mo maximum. Évitez les visages et les plaques d’immatriculation.',
      location: 'Indiquez d’abord la commune et le quartier. Vous pouvez cliquer sur la carte pour placer le point exact du problème.',
      category: 'Choisissez « Nid-de-poule » pour une route abîmée, « Fuite d’eau » pour une fuite, ou « Éclairage public en panne » pour un lampadaire. Choisissez « Autre problème » si besoin.',
      report: 'Dans la description, indiquez ce qui s’est passé, l’endroit précis et la commune. Exemple : « Nid-de-poule profond près de [repère], dans la commune de [nom]. » Ajoutez une photo si elle aide à montrer le problème.',
      other: 'Je peux vous guider pour préparer un signalement, choisir sa catégorie, préciser sa localisation, joindre une photo ou suivre un numéro SKK. Dites-moi ce que vous avez constaté.'
    } : {
      language: 'نقدر نفهم الدارجة الجزائرية والعربية والفرنسية. اكتب كيما تهدر، ما تحتاجش تختار كلمات معيّنة.',
      tracking: 'باش تتبع البلاغ، دخل رقم التتبع كيما SKK-123456 في الخانة اللي فوق واضغط «بحث». ما نقدرش نأكد الحالة بلا ما نشوف الملف.',
      photo: 'التصويرة اختيارية. تقدر تزيد صورة JPG ولا PNG ما تفوتش 5 ميغا. حاول ما تبينش الوجوه ولا ترقيم السيارات.',
      location: 'اكتب اسم البلدية والحي، وتقدر تضغط على الخريطة باش تحدد البلاصة بالضبط.',
      category: 'اختار «حفرة في الطريق» للطريق المكسّر، «تسرب مياه» لتسرب الماء، ولا «إنارة عمومية معطلة» للضو المعطّل. إذا ما لقيتش النوع، اختار «مشكلة أخرى».',
      report: 'في الوصف اكتب واش صرا، البلاصة بالضبط، واسم البلدية. مثال: «حفرة كبيرة حدّ [معلم] في بلدية [الاسم]». زيد تصويرة إذا تعاون باش توضح المشكل.',
      other: 'نقدر نعاونك تحضّر بلاغ، تختار النوع، تحدد البلاصة، تزيد تصويرة، ولا تتبع رقم SKK. احكيلي واش شفت.'
    };
    if (/langue|francais|darija|اللغة|عربي|اللغات/.test(t)) return answers.language;
    if (/skk-|suiv|statut|track|تتبع|متابع|بلاغي|بلاغ قديم|درت|نتبع|نتابع/.test(t)) return answers.tracking;
    if (/photo|صورة|تصوير|صور|تصويرة/.test(t)) return answers.photo;
    if (/carte|localis|position|وين|موقع|خريطة|بلدية|commune/.test(t)) return answers.location;
    if (/type|categor|choisir|catégorie|نوع|حفرة|طريق|تسرب|fuite|ماء|ضو|eclairage/.test(t)) return answers.category;
    if (/inclure|ecrire|quoi|prepar|signalement|signaler|بلاغ|اكتب|نكتب|تجهيز|نبعث|نرسل|تبلّغ|تبلغ/.test(t)) return answers.report;
    return answers.other;
  };
  if (typeof localChatReply === 'function') localChatReply = reply;
  const widget = document.getElementById('chatWidget');
  if (widget) {
    widget.setAttribute('aria-label', 'Skikdi Assistant | مساعد سكيكدي');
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
        description.textContent = 'Skikdi Assistant vous guide pour votre signalement.';
      } else {
        title.textContent = 'حاب مساعدة؟';
        description.textContent = 'سكيكدي Assistant يسهّل عليك إرسال البلاغ.';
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
  let theme = 'dark';
  try { theme = localStorage.getItem('skikda-theme-v2') === 'light' ? 'light' : 'dark'; } catch { /* storage may be disabled */ }
  const updateThemeButton = () => {
    document.documentElement.dataset.theme = theme;
    if (isFrench) {
      themeButton.textContent = theme === 'dark' ? '☀ Clair' : '☾ Sombre';
      themeButton.setAttribute('aria-label', theme === 'dark' ? 'Activer le thème clair' : 'Activer le thème sombre');
    } else {
      themeButton.textContent = theme === 'dark' ? '☀ فاتح' : '☾ داكن';
      themeButton.setAttribute('aria-label', theme === 'dark' ? 'تفعيل المظهر الفاتح' : 'تفعيل المظهر الداكن');
    }
  };
  updateThemeButton();
  themeButton.addEventListener('click', () => {
    theme = theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('skikda-theme-v2', theme); } catch { /* storage may be disabled */ }
    updateThemeButton();
  });
})();
