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
    return useFr ? 'Bonjour ! Je suis SKIKDI Assistant. Je peux vous guider pour créer un signalement, choisir une catégorie ou retrouver la page de suivi. Que souhaitez-vous faire ?' : 'سلام! أنا سكيكدي 🇩🇿 نعاونك تسجل بلاغ، تختار نوع المشكل، ولا تتبع بلاغ قديم. واش حاب تدير؟';
  };
  if (typeof localChatReply === 'function') localChatReply = reply;
  const widget = document.getElementById('chatWidget');
  if (widget) widget.setAttribute('aria-label', 'SKIKDI Assistant | المساعد السكيكدي');
})();
