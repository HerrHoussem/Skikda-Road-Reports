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
      other: 'L’assistant intelligent est indisponible pour le moment. Je peux seulement vous aider pour les signalements : catégorie, localisation, photo et suivi.'
    } : {
      language: 'نقدر نفهم الدارجة الجزائرية والعربية والفرنسية. اكتب كيما تهدر، ما تحتاجش تختار كلمات معيّنة.',
      tracking: 'باش تتبع البلاغ، دخل رقم التتبع كيما SKK-123456 في الخانة اللي فوق واضغط «بحث». ما نقدرش نأكد الحالة بلا ما نشوف الملف.',
      photo: 'التصويرة اختيارية. تقدر تزيد صورة JPG ولا PNG ما تفوتش 5 ميغا. حاول ما تبينش الوجوه ولا ترقيم السيارات.',
      location: 'اكتب اسم البلدية والحي، وتقدر تضغط على الخريطة باش تحدد البلاصة بالضبط.',
      category: 'اختار «حفرة في الطريق» للطريق المكسّر، «تسرب مياه» لتسرب الماء، ولا «إنارة عمومية معطلة» للضو المعطّل. إذا ما لقيتش النوع، اختار «مشكلة أخرى».',
      report: 'في الوصف اكتب واش صرا، البلاصة بالضبط، واسم البلدية. مثال: «حفرة كبيرة حدّ [معلم] في بلدية [الاسم]». زيد تصويرة إذا تعاون باش توضح المشكل.',
      other: 'المساعد الذكي ماهوش متاح حاليا. نقدر نعاونك غير في البلاغات: النوع، البلاصة، التصويرة والمتابعة.'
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

// Modern chat launcher: animated bot icon, intent buttons and gentle reminders
(() => {
  const widget = document.getElementById('chatWidget');
  const launcher = document.getElementById('chatToggle');
  const input = document.getElementById('chatInput');
  const invite = widget && widget.querySelector('.chat-invite');
  if (!launcher || !input || !invite) return;
  const fr = document.documentElement.lang.startsWith('fr');
  const t = fr
    ? { hi: 'Salut ! Que voulez-vous faire ?', form: 'Besoin d’aide pour le formulaire ?', chips: [['Signaler un problème', 'Comment signaler un problème ?'], ['Suivre mon signalement', 'Comment suivre mon signalement ?'], ['Poser une question', '']] }
    : { hi: 'سلام! واش حاب تدير؟', form: 'تحتاج مساعدة في الاستمارة؟', chips: [['نبلّغ على مشكل', 'كيفاش نبعث بلاغ؟'], ['نتبع بلاغي', 'كيفاش نتبع بلاغي؟'], ['عندي سؤال', '']] };

  const bot = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 12V6" stroke="#04211d" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="5" r="3" fill="#ffb020"/><rect x="6" y="12" width="36" height="28" rx="12" fill="#04211d"/><g class="bot-eyes" fill="#6ff5e2"><ellipse cx="17" cy="24" rx="3.5" ry="4.5"/><ellipse cx="31" cy="24" rx="3.5" ry="4.5"/></g><path d="M18 33q6 4 12 0" fill="none" stroke="#6ff5e2" stroke-width="2.5" stroke-linecap="round"/></svg>';
  widget.querySelectorAll('.chat-brand-mark, .chat-avatar').forEach((el) => { el.innerHTML = bot; });

  const css = document.createElement('style');
  css.textContent = `
  .chat-widget .chat-toggle{position:relative;background:linear-gradient(135deg,#6ff5e2,#3cc6b5);animation:bot-float 3.5s ease-in-out infinite}
  .chat-widget .chat-toggle::after{content:"";position:absolute;inset-block-start:2px;inset-inline-end:4px;width:11px;height:11px;border-radius:50%;background:#35e06f;border:2px solid #07151c}
  .chat-brand-mark svg,.chat-avatar svg{width:100%;height:100%;stroke-width:0}
  .chat-brand-mark,.chat-widget .chat-avatar{width:44px;height:44px}
  .bot-eyes{transition:translate .15s}.bot-eyes ellipse{transform-box:fill-box;transform-origin:center;animation:bot-blink 4s infinite}
  .chat-widget .chat-invite{display:block;position:absolute;bottom:calc(100% + 12px);inset-inline-end:0;width:min(290px,calc(100vw - 32px));padding:14px;background:var(--surface);color:var(--text);border:1px solid var(--line);border-radius:18px;box-shadow:0 16px 40px #0007;opacity:0;visibility:hidden;translate:0 10px;transition:.25s}
  .chat-widget .chat-invite.is-visible{opacity:1;visibility:visible;translate:0 0}
  .chat-widget.chat-is-open .chat-invite{display:none}
  .chat-invite-mark,.chat-invite-copy>span{display:none}.chat-invite-copy strong{display:block;padding-inline-end:28px}
  .chat-invite-close{position:absolute;top:8px;inset-inline-end:8px;width:32px;height:32px;border:0;background:none;font-size:20px}
  .bot-chips{display:grid;gap:6px;margin-top:10px}
  .bot-chips button{min-height:40px;border:1px solid var(--line);border-radius:10px;background:var(--field);text-align:start;padding:6px 12px}
  .bot-chips button:hover{border-color:var(--sea)}
  @keyframes bot-float{50%{translate:0 -6px}}
  @keyframes bot-blink{0%,92%,100%{scale:1 1}95%{scale:1 .1}}
  @media(prefers-reduced-motion:reduce){.chat-toggle,.bot-eyes ellipse{animation:none!important}}`;
  document.head.appendChild(css);

  const title = invite.querySelector('.chat-invite-copy strong');
  title.textContent = t.hi;
  const chips = document.createElement('div');
  chips.className = 'bot-chips';
  t.chips.forEach(([label, question]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      invite.classList.remove('is-visible');
      launcher.click();
      if (!question) return;
      input.value = question;
      const form = input.closest('form');
      if (form) form.requestSubmit();
    });
    chips.appendChild(button);
  });
  invite.appendChild(chips);

  // Eyes follow the mouse
  document.addEventListener('pointermove', (e) => {
    const box = launcher.getBoundingClientRect();
    const x = Math.sign(e.clientX - box.x) * 2;
    const y = Math.sign(e.clientY - box.y) * 1.5;
    widget.querySelectorAll('.bot-eyes').forEach((el) => { el.style.translate = `${x}px ${y}px`; });
  }, { passive: true });

  // One reminder when the visitor reaches the report form
  const report = document.getElementById('report');
  let dismissed = false;
  invite.querySelector('.chat-invite-close').addEventListener('click', () => { dismissed = true; });
  if (report && 'IntersectionObserver' in window) {
    const watcher = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || dismissed || launcher.getAttribute('aria-expanded') === 'true') return;
      watcher.disconnect();
      title.textContent = t.form;
      invite.classList.add('is-visible');
      setTimeout(() => invite.classList.remove('is-visible'), 9000);
    }, { threshold: 0.3 });
    watcher.observe(report);
  }
})();

// Phones: keep the chat inside the visible screen, above the keyboard
(() => {
  const panel = document.getElementById('chatPanel');
  const launcher = document.getElementById('chatToggle');
  const viewport = window.visualViewport;
  if (!panel || !launcher || !viewport) return;
  const phone = window.matchMedia('(max-width: 760px)');
  const messages = panel.querySelector('.chat-messages');
  const css = document.createElement('style');
  css.textContent = '@media(max-width:760px){.chat-panel>*:not(.chat-messages){flex:none}.chat-panel .chat-messages{min-height:0}.chat-panel .chat-header{padding-top:calc(12px + env(safe-area-inset-top))}}';
  document.head.appendChild(css);
  const fit = () => {
    const open = !panel.hidden && phone.matches;
    document.documentElement.style.overflow = open ? 'hidden' : '';
    panel.style.top = open ? `${viewport.offsetTop}px` : '';
    panel.style.height = open ? `${viewport.height}px` : '';
    panel.style.bottom = open ? 'auto' : '';
    panel.style.paddingBottom = open && window.innerHeight - viewport.height > 150 ? '0' : '';
  };
  const fitAndScroll = () => {
    fit();
    if (messages) messages.scrollTop = messages.scrollHeight;
  };
  viewport.addEventListener('resize', fitAndScroll);
  viewport.addEventListener('scroll', fit);
  new MutationObserver(fitAndScroll).observe(panel, { attributes: true, attributeFilter: ['hidden'] });
  // Do not pop the keyboard up as soon as the chat opens
  launcher.addEventListener('click', () => {
    if (phone.matches && !panel.hidden) document.activeElement.blur();
  });
})();

// Show the chat button again however the chat gets closed
(() => {
  const widget = document.getElementById('chatWidget');
  const panel = document.getElementById('chatPanel');
  if (!widget || !panel) return;
  new MutationObserver(() => widget.classList.toggle('chat-is-open', !panel.hidden))
    .observe(panel, { attributes: true, attributeFilter: ['hidden'] });
})();

// Make the website installable as an app
(() => {
  const base = new URL('./', document.currentScript.src);
  const add = (tag, attrs) => document.head.appendChild(Object.assign(document.createElement(tag), attrs));
  add('link', { rel: 'manifest', href: new URL('manifest.webmanifest', base).href });
  add('link', { rel: 'apple-touch-icon', href: new URL('apple-touch-icon.png', base).href });
  add('link', { rel: 'icon', href: new URL('icon-192.png', base).href });
  add('meta', { name: 'theme-color', content: '#07151c' });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register(new URL('sw.js', base).href).catch(() => {});
})();

// Help visitors keep their tracking number
(() => {
  const message = document.getElementById('formMessage');
  if (!message) return;
  const fr = document.documentElement.lang.startsWith('fr');
  const t = fr
    ? { title: 'Gardez votre numéro de suivi', last: 'Vos derniers signalements', copy: 'Copier', copied: 'Copié ✓', text: 'Mon signalement à Skikda. Numéro de suivi : ', open: 'Suivre', email: 'E-mail' }
    : { title: 'احتفظ برقم التتبع', last: 'آخر بلاغاتك', copy: 'نسخ', copied: 'تم النسخ ✓', text: 'بلاغي في سكيكدة. رقم التتبع: ', open: 'تتبع', email: 'البريد' };
  const key = 'skikda-reports';
  const read = () => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; } };

  const css = document.createElement('style');
  css.textContent = '.keep-box{margin-top:14px;padding:14px;border:1px solid var(--line);border-radius:12px;display:grid;gap:10px}.keep-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.keep-row b{width:100%;font-size:1.2rem;color:var(--accent);direction:ltr;text-align:start}.keep-row>*:not(b){min-height:42px;padding:0 14px;display:inline-flex;align-items:center;border:1px solid var(--line);border-radius:10px;background:var(--field);font-size:.9rem}';
  document.head.appendChild(css);
  const box = document.createElement('div');
  box.className = 'keep-box';
  message.after(box);

  const row = (id) => {
    const link = new URL(`track.html?reportId=${id}`, location.href).href;
    const text = encodeURIComponent(`${t.text}${id}\n${link}`);
    const line = document.createElement('div');
    line.className = 'keep-row';
    line.innerHTML = `<b>${id}</b><button type="button">${t.copy}</button><a href="https://wa.me/?text=${text}" target="_blank" rel="noopener">WhatsApp</a><a href="sms:?&body=${text}">SMS</a><a href="mailto:?subject=${id}&body=${text}">${t.email}</a><a href="${link}">${t.open}</a>`;
    const button = line.querySelector('button');
    button.addEventListener('click', () => navigator.clipboard.writeText(id).then(() => { button.textContent = t.copied; }));
    return line;
  };
  const render = (title) => {
    const ids = read().filter((id) => /^SKK-\d{6}$/.test(id));
    box.hidden = !ids.length;
    const heading = document.createElement('strong');
    heading.textContent = title;
    box.replaceChildren(heading, ...ids.slice(0, 3).map(row));
  };
  render(t.last);

  new MutationObserver(() => {
    const found = message.textContent.match(/SKK-\d{6}/);
    if (!found || !message.classList.contains('success')) return;
    try { localStorage.setItem(key, JSON.stringify([found[0], ...read().filter((id) => id !== found[0])].slice(0, 3))); } catch { /* storage may be disabled */ }
    render(t.title);
    if (box.hidden) { box.hidden = false; box.replaceChildren(row(found[0])); }
  }).observe(message, { childList: true, attributes: true });
})();

// "Install the app" section
(() => {
  const anchor = document.querySelector('.stats-section') || document.querySelector('.footer');
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (!anchor || standalone) return;
  const fr = document.documentElement.lang.startsWith('fr');
  const icon = new URL('icon-192.png', new URL('./', document.querySelector('link[rel=manifest]').href)).href;
  const t = fr ? {
    nav: 'Installer l’appli', title: 'Skikda dans votre poche', lead: 'Ajoutez le site à votre écran d’accueil : gratuit, sans App Store, et signalez un problème en un geste.',
    button: 'Installer maintenant', tip: 'Touchez chaque étape quand elle est faite.', done: 'Bravo ! Cherchez l’icône Skikda sur votre écran d’accueil.', wa: 'Vous venez de WhatsApp ? Copiez l’adresse et ouvrez-la dans', copy: 'Copier l’adresse', copied: 'Adresse copiée ✓',
    ios: ['Ouvrez ce site dans <b>Safari</b>', 'Touchez <b>Partager</b> ⬆️ (ou d’abord <b>•••</b>)', 'Choisissez <b>Sur l’écran d’accueil</b>', 'Touchez <b>Ajouter</b>'],
    android: ['Ouvrez ce site dans <b>Chrome</b>', 'Touchez le menu <b>⋮</b> en haut', 'Choisissez <b>Installer l’application</b> ou <b>Ajouter à l’écran d’accueil</b>', 'Confirmez avec <b>Installer</b> ou <b>Ajouter</b>']
  } : {
    nav: 'ثبّت التطبيق', title: 'سكيكدة في جيبك', lead: 'زيد الموقع للشاشة الرئيسية تاع هاتفك: مجاني، بلا متجر، وبلّغ على أي مشكل بلمسة وحدة.',
    button: 'ثبّت الآن', tip: 'المس كل خطوة كي تكمّلها.', done: 'برافو! راك تلقى أيقونة سكيكدة في الشاشة الرئيسية.', wa: 'جيت من واتساب؟ انسخ الرابط وحلّو في', copy: 'انسخ الرابط', copied: 'تم نسخ الرابط ✓',
    ios: ['حلّ الموقع في <b>Safari</b>', 'المس زر <b>المشاركة</b> ⬆️ (أو <b>•••</b> الأول)', 'اختار <b>إضافة إلى الشاشة الرئيسية</b>', 'المس <b>إضافة</b>'],
    android: ['حلّ الموقع في <b>Chrome</b>', 'المس القائمة <b>⋮</b> الفوق', 'اختار <b>تثبيت التطبيق</b> أو <b>الإضافة إلى الشاشة الرئيسية</b>', 'أكّد بـ <b>تثبيت</b> أو <b>إضافة</b>']
  };
  const css = document.createElement('style');
  css.textContent = '.install{padding:56px 0}.install-card{background:linear-gradient(140deg,var(--surface),var(--field));border:1px solid var(--line);border-radius:24px;padding:28px;display:grid;grid-template-columns:1fr 1.2fr;gap:32px}.install img{width:112px;border-radius:26px;box-shadow:0 14px 34px #0008;animation:app-float 3.5s ease-in-out infinite;margin-bottom:18px}.install p{color:var(--muted)}.install-tabs{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}.install button{min-height:48px;border:1px solid var(--line);border-radius:12px;background:var(--field);padding:10px 14px}.install .install-tabs [aria-pressed=true]{background:var(--sea);color:#04211d;font-weight:600}.install ol{list-style:none;display:grid;gap:8px;margin:10px 0}.install li button{width:100%;display:flex;gap:12px;align-items:center;text-align:start}.install li i{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--accent);color:#17110a;font-style:normal;font-weight:700}.install li button[aria-pressed=true]{border-color:var(--sea);opacity:.7}.install li button[aria-pressed=true] i{background:var(--sea)}.install progress{width:100%;height:8px;accent-color:var(--sea)}.install .install-now{background:var(--accent);color:#17110a;font-weight:700;margin-top:16px}@keyframes app-float{50%{translate:0 -8px}}@media(max-width:760px){.install-card{grid-template-columns:1fr;padding:18px}}@media(prefers-reduced-motion:reduce){.install img{animation:none}}';
  document.head.appendChild(css);
  const section = document.createElement('section');
  section.id = 'install';
  section.className = 'install';
  section.innerHTML = `<div class="container install-card"><div><img src="${icon}" alt=""><h2>${t.title}</h2><p>${t.lead}</p><button type="button" class="install-now" hidden>${t.button}</button></div>
    <div><div class="install-tabs"><button type="button" data-os="ios">iPhone</button><button type="button" data-os="android">Android</button></div>
    <p>${t.tip}</p><ol></ol><progress max="4" value="0"></progress><p class="install-done" aria-live="polite"></p>
    <p>${t.wa} <span class="browser"></span>.</p><button type="button" class="install-copy">${t.copy}</button></div></div>`;
  anchor.before(section);
  const list = section.querySelector('ol');
  const bar = section.querySelector('progress');
  const done = section.querySelector('.install-done');
  const show = (os) => {
    section.querySelectorAll('[data-os]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.os === os)));
    section.querySelector('.browser').textContent = os === 'ios' ? 'Safari' : 'Chrome';
    list.innerHTML = t[os].map((step, i) => `<li><button type="button" aria-pressed="false"><i>${i + 1}</i><span>${step}</span></button></li>`).join('');
    bar.value = 0;
    done.textContent = '';
  };
  section.querySelectorAll('[data-os]').forEach((b) => b.addEventListener('click', () => show(b.dataset.os)));
  list.addEventListener('click', (e) => {
    const step = e.target.closest('button');
    if (!step) return;
    step.setAttribute('aria-pressed', String(step.getAttribute('aria-pressed') !== 'true'));
    bar.value = list.querySelectorAll('[aria-pressed=true]').length;
    done.textContent = bar.value === 4 ? `🎉 ${t.done}` : '';
  });
  const copy = section.querySelector('.install-copy');
  copy.addEventListener('click', () => navigator.clipboard.writeText(location.href).then(() => { copy.textContent = t.copied; }));
  show(/android/i.test(navigator.userAgent) ? 'android' : 'ios');

  // Android/Chrome can install with one tap when the browser allows it
  const now = section.querySelector('.install-now');
  let prompt;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); prompt = e; now.hidden = false; });
  now.addEventListener('click', async () => { if (!prompt) return; prompt.prompt(); await prompt.userChoice; prompt = null; now.hidden = true; });
  window.addEventListener('appinstalled', () => { now.hidden = true; done.textContent = `🎉 ${t.done}`; });

  const nav = document.querySelector('.navbar');
  if (nav) nav.appendChild(Object.assign(document.createElement('a'), { href: '#install', textContent: `📲 ${t.nav}` }));
})();

// Smaller map that does not trap page scrolling
(() => {
  const css = document.createElement('style');
  css.textContent = '.map-box-large{height:min(52svh,380px)}@media(max-width:760px){.map-box-large{height:42svh}}.map-box .maplibregl-ctrl-top-left{display:none}';
  document.head.appendChild(css);
  const fr = document.documentElement.lang.startsWith('fr');
  const help = fr
    ? { Windows: 'Ctrl + molette pour zoomer', Mac: '⌘ + molette pour zoomer', Mobile: 'Utilisez deux doigts pour déplacer la carte' }
    : { Windows: 'اضغط Ctrl مع العجلة للتكبير', Mac: 'اضغط ⌘ مع العجلة للتكبير', Mobile: 'استعمل صبعين لتحريك الخريطة' };
  const done = new WeakSet();
  const apply = () => {
    const maps = [typeof pickerMap !== 'undefined' && pickerMap, typeof reportsMap !== 'undefined' && reportsMap];
    maps.filter((map) => map && !done.has(map)).forEach((map) => {
      done.add(map);
      Object.entries(help).forEach(([key, value]) => { if (map._locale) map._locale[`CooperativeGesturesHandler.${key}HelpText`] = value; });
      if (map.cooperativeGestures) map.cooperativeGestures.enable();
      else map.scrollZoom.disable();
      map.resize();
    });
  };
  apply();
  window.addEventListener('load', apply);
  setTimeout(apply, 2500);
})();

// Report guard: Skikda only, hidden spam trap, one report per minute
(() => {
  const form = document.getElementById('reportForm');
  if (!form) return;
  const message = document.getElementById('formMessage');
  const fr = document.documentElement.lang.startsWith('fr');
  const trap = document.createElement('input');
  trap.name = 'website'; trap.tabIndex = -1; trap.autocomplete = 'off';
  trap.setAttribute('aria-hidden', 'true');
  trap.style.cssText = 'position:absolute;width:1px;height:1px;min-height:0;padding:0;opacity:0;pointer-events:none';
  form.append(trap);
  const lastSent = () => { try { return Number(localStorage.getItem('skikda-last-report')) || 0; } catch { return 0; } };
  // "capture" on window runs before the page's own submit handler
  window.addEventListener('submit', (event) => {
    if (event.target !== form) return;
    const lat = document.getElementById('latitude').value, lng = document.getElementById('longitude').value;
    let text = '';
    if (lat && lng && !(lat >= 36.5 && lat <= 37.15 && lng >= 6.15 && lng <= 7.6)) {
      text = fr ? 'Ce point est hors de la wilaya de Skikda. Choisissez un autre point sur la carte.' : 'هذا الموقع خارج ولاية سكيكدة. اختر نقطة أخرى على الخريطة.';
    } else if (Date.now() - lastSent() < 60000) {
      text = fr ? 'Veuillez patienter une minute avant un nouveau signalement.' : 'انتظر دقيقة قبل إرسال بلاغ جديد.';
    } else if (!trap.value) return;
    event.preventDefault(); event.stopImmediatePropagation();
    message.textContent = text; message.className = 'form-message error';
  }, true);
  new MutationObserver(() => {
    if (message.classList.contains('success')) try { localStorage.setItem('skikda-last-report', Date.now()); } catch {}
  }).observe(message, { attributes: true });
})();

// Tracking page: show the admin's reply under the report
(() => {
  const result = document.getElementById('result');
  const id = new URLSearchParams(location.search).get('reportId');
  if (!result || !id) return;
  let asked = false;
  const show = async () => {
    const info = result.querySelector('.report-info');
    if (!info || asked) return;
    asked = true;
    const { data } = await supabaseClient.from('reports').select('admin_note').eq('report_id', id).single();
    if (!data || !data.admin_note) return;
    const box = document.createElement('div'), label = document.createElement('strong');
    box.className = 'info-row'; box.style.whiteSpace = 'pre-line';
    label.textContent = document.documentElement.lang.startsWith('fr') ? 'Réponse de l’administration : ' : 'رد الإدارة: ';
    box.append(label, data.admin_note); info.append(box);
  };
  new MutationObserver(show).observe(result, { childList: true });
  show();
})();

// Install button in the top bar, for visitors who have not installed the app
(() => {
  const header = document.querySelector('.header-content');
  if (!header || !document.getElementById('install')) return;
  const fr = document.documentElement.lang.startsWith('fr');
  const css = document.createElement('style');
  css.textContent = '.install-top{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 16px;border-radius:10px;background:var(--sea);color:#04211d;font-weight:700;animation:install-pulse 2s ease-out 4}@keyframes install-pulse{0%{box-shadow:0 0 0 0 var(--sea)}100%{box-shadow:0 0 0 12px transparent}}@media(max-width:768px){.install-top{order:9;width:100%}}@media(prefers-reduced-motion:reduce){.install-top{animation:none}}';
  document.head.appendChild(css);
  const link = document.createElement('a');
  link.href = '#install';
  link.className = 'install-top';
  link.textContent = fr ? '📲 Installez l’appli sur votre téléphone' : '📲 ثبّت التطبيق في هاتفك';
  header.append(link);
})();

// Shrink photos in the browser before upload (longest side 1600px, JPEG)
(() => {
  const input = document.getElementById('photo');
  const submit = document.getElementById('submitBtn');
  if (!input || !window.createImageBitmap || !window.DataTransfer) return;
  let ready = false;
  window.addEventListener('change', async (event) => {
    if (event.target !== input) return;
    if (ready) { ready = false; return; }
    const file = input.files[0];
    if (!file || !file.type.startsWith('image/')) return;
    event.stopImmediatePropagation(); // the page's own checks run on the smaller file
    if (submit) submit.disabled = true;
    try {
      const image = await createImageBitmap(file);
      const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(image.width * scale); canvas.height = Math.round(image.height * scale);
      const draw = canvas.getContext('2d');
      draw.fillStyle = '#fff'; draw.fillRect(0, 0, canvas.width, canvas.height);
      draw.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((done) => canvas.toBlob(done, 'image/jpeg', 0.8));
      if (blob && blob.size < file.size && input.files[0] === file) {
        const list = new DataTransfer();
        list.items.add(new File([blob], 'photo.jpg', { type: 'image/jpeg' }));
        input.files = list.files;
      }
    } catch { /* unreadable format: keep the original */ }
    if (submit) submit.disabled = false;
    ready = true;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }, true);
})();

// Privacy notice under the report form
(() => {
  const form = document.getElementById('reportForm');
  if (!form) return;
  const fr = document.documentElement.lang.startsWith('fr');
  const t = fr ? {
    warn: '⚠️ Les signalements et les photos sont visibles par tous. N’indiquez ni votre nom ni votre numéro, et évitez les visages et les plaques d’immatriculation.',
    title: 'Confidentialité', collect: 'Nous enregistrons le type de problème, le lieu, le point sur la carte, la description, la photo et la date. Ils sont conservés chez Supabase ; la carte est fournie par MapTiler. Les messages à l’assistant peuvent être traités par un service d’IA.',
    remove: 'Pour faire retirer un signalement ou une photo, envoyez son numéro de suivi à '
  } : {
    warn: '⚠️ البلاغات والصور يمكن أن يراها الجميع. لا تكتب اسمك أو رقم هاتفك، ولا تصوّر الوجوه أو لوحات السيارات.',
    title: 'الخصوصية', collect: 'نسجّل نوع المشكلة والمكان ونقطة الخريطة والوصف والصورة والتاريخ. تُحفظ لدى Supabase، والخريطة من MapTiler. قد تُعالج رسائل المساعد بواسطة خدمة ذكاء اصطناعي.',
    remove: 'لطلب حذف بلاغ أو صورة، أرسل رقم التتبع إلى '
  };
  const note = document.createElement('div');
  note.style.cssText = 'margin-top:14px;font-size:.85rem;color:var(--muted);display:grid;gap:8px';
  const warn = document.createElement('p'), more = document.createElement('details'), title = document.createElement('summary');
  const collect = document.createElement('p'), remove = document.createElement('p'), mail = document.createElement('a');
  warn.textContent = t.warn; title.textContent = t.title; title.style.cursor = 'pointer';
  collect.textContent = t.collect; remove.textContent = t.remove;
  mail.href = 'mailto:lavilledeskikda@gmail.com'; mail.textContent = 'lavilledeskikda@gmail.com'; mail.style.textDecoration = 'underline';
  remove.append(mail); more.append(title, collect, remove); note.append(warn, more);
  (document.getElementById('submitBtn') || form.lastElementChild).before(note);
})();

// Map popups: small photo, and move the map so the whole popup is visible
(() => {
  const container = document.getElementById('reportsMapContainer');
  if (!container) return;
  const css = document.createElement('style');
  css.textContent = '#reportsMapContainer .maplibregl-popup-content img{width:160px!important;height:100px!important;object-fit:contain}';
  document.head.appendChild(css);
  container.addEventListener('click', (event) => {
    if (!event.target.closest('.maplibregl-marker')) return;
    setTimeout(() => {
      const popup = container.querySelector('.maplibregl-popup');
      if (!popup || typeof reportsMap === 'undefined') return;
      const box = popup.getBoundingClientRect(), area = container.getBoundingClientRect();
      const shift = (start, end, min, max) => start < min + 8 ? start - min - 8 : end > max - 8 ? end - max + 8 : 0;
      const x = shift(box.left, box.right, area.left, area.right), y = shift(box.top, box.bottom, area.top, area.bottom);
      if (x || y) reportsMap.panBy([x, y]);
    }, 300);
  });
})();
