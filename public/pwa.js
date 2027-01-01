
export function setupPWA() {
  let installPrompt=null, updating=false;
  const standalone=()=>matchMedia('(display-mode: standalone)').matches || navigator.standalone===true;
  const dialog=document.createElement('dialog');
  dialog.className='pwa-dialog';
  dialog.innerHTML=`<form method="dialog"><button class="pwa-close" aria-label="Cerrar">×</button></form>
    <div class="section-kicker">PULSO LAB</div><h2>Instalar en tu dispositivo</h2>
    <p>En Android, abre el menú del navegador y elige «Instalar aplicación» o «Añadir a pantalla de inicio».</p>
    <p>En iPhone o iPad, abre la web en Safari, pulsa Compartir y elige «Añadir a pantalla de inicio».</p>
    <form method="dialog"><button class="primary">Entendido</button></form>`;
  document.body.append(dialog);
  const showInstructions=()=>{
    if(typeof dialog.showModal==='function') dialog.showModal();
    else dialog.setAttribute('open','');
  };
  window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;});
  window.addEventListener('appinstalled',()=>{installPrompt=null;document.querySelectorAll('[data-install-app]').forEach(b=>b.hidden=true);});
  document.addEventListener('click',async event=>{
    const button=event.target.closest('[data-install-app]');
    if(!button) return;
    if(installPrompt) {
      const prompt=installPrompt; installPrompt=null;
      try { await prompt.prompt(); await prompt.userChoice; }
      catch { showInstructions(); }
    } else showInstructions();
  });
  const register=async()=>{
    if(!('serviceWorker' in navigator) || !window.isSecureContext) return;
    try {
      const registration=await navigator.serviceWorker.register(new URL('./sw.js',import.meta.url),{scope:new URL('./',import.meta.url).href});
      const offerUpdate=()=>{
        if(!registration.waiting || !navigator.serviceWorker.controller || document.querySelector('#pwa-update')) return;
        const banner=document.createElement('div');
        banner.id='pwa-update'; banner.className='pwa-update'; banner.setAttribute('role','status');
        banner.innerHTML='<span>Hay una actualización disponible.</span><button class="primary">Actualizar</button>';
        banner.querySelector('button').addEventListener('click',()=>{
          updating=true; registration.waiting?.postMessage('ACTIVATE_UPDATE');
        });
        document.body.append(banner);
      };
      offerUpdate();
      registration.addEventListener('updatefound',()=>{
        const worker=registration.installing;
        worker?.addEventListener('statechange',()=>{if(worker.state==='installed') offerUpdate();});
      });
      navigator.serviceWorker.addEventListener('controllerchange',()=>{if(updating) location.reload();});
    } catch { }
  };
  if(document.readyState==='complete') register();
  else window.addEventListener('load',register,{once:true});
  if(standalone()) document.documentElement.classList.add('pwa-standalone');
}
