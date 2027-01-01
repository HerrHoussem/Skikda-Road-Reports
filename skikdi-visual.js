(() => {
const root=document.documentElement, widget=document.getElementById('chatWidget'),toggle=document.getElementById('chatToggle'),panel=document.getElementById('chatPanel');
const fr=root.lang==='fr';
const themeButton=document.createElement('button');themeButton.type='button';themeButton.className='site-theme-toggle';themeButton.setAttribute('aria-label',fr?'Changer le thème du site':'تغيير مظهر الموقع');
const stored=(()=>{try{return localStorage.getItem('skikdi-site-theme')}catch{return null}})();
function setTheme(light){root.classList.toggle('site-light',light);themeButton.textContent=light?'☾ '+(fr?'Sombre':'داكن'):'☀ '+(fr?'Clair':'فاتح');themeButton.setAttribute('aria-pressed',String(light));try{localStorage.setItem('skikdi-site-theme',light?'light':'dark')}catch{}}
setTheme(stored==='light');themeButton.addEventListener('click',()=>setTheme(!root.classList.contains('site-light')));
const header=document.querySelector('.header-content')||document.querySelector('.card');if(header)header.appendChild(themeButton);
if(!widget||!toggle||!panel)return;
const badge=document.createElement('span');badge.className='skikdi-invite';badge.textContent=fr?'Besoin d’aide ? Parlons-en !':'تحتاج مساعدة؟ اسقسي سكيكدي!';widget.appendChild(badge);
toggle.addEventListener('click',()=>badge.classList.add('dismissed'));
const old=panel.querySelector('.skikdi-theme');if(old)old.remove();
const msg=panel.querySelector('.chat-messages');if(msg)msg.setAttribute('tabindex','0');
})();
