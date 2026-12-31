/* Counts taps on the Telegram invite. Sends nothing if the visitor declined analytics. */
(()=>{'use strict';
document.addEventListener('click',e=>{
 const a=e.target.closest&&e.target.closest('a[data-ge-invite]');if(!a)return;
 let no=false;try{no=localStorage.getItem('ck_consent')==='denied';}catch(x){}
 if(!no&&/(^|\.)goldempirefx\.com$/.test(location.hostname)&&typeof window.gtag==='function')window.gtag('event','tg_invite_'+a.dataset.geInvite,{transport_type:'beacon'});
});
})();
