(() => {
const widget=document.getElementById('chatWidget'),toggle=document.getElementById('chatToggle'),panel=document.getElementById('chatPanel');
if(!widget||!toggle||!panel)return;
const fr=document.documentElement.lang==='fr';
const badge=document.createElement('span');badge.className='skikdi-invite';badge.textContent=fr?'Besoin d’aide ? Parlons-en !':'تحتاج مساعدة؟ اسقسي سكيكدي!';
widget.appendChild(badge);
const closeInvite=()=>{badge.classList.add('dismissed');};
toggle.addEventListener('click',closeInvite);
const light=document.createElement('button');light.type='button';light.className='skikdi-theme';light.setAttribute('aria-label',fr?'Changer le thème':'تغيير المظهر');light.textContent='☀';
const header=panel.querySelector('.chat-header');if(header)header.appendChild(light);
let isLight=false;
light.addEventListener('click',()=>{isLight=!isLight;widget.classList.toggle('skikdi-light',isLight);light.textContent=isLight?'☾':'☀';light.setAttribute('aria-pressed',String(isLight));});
const msg=panel.querySelector('.chat-messages');if(msg)msg.setAttribute('tabindex','0');
})();
