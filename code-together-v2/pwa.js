let installPrompt=null;
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;});
window.addEventListener('appinstalled',()=>{installPrompt=null;document.getElementById('installBtn').hidden=true;});
async function installApp(){if(installPrompt){await installPrompt.prompt();installPrompt=null;return;}const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);alert(ios?'In Safari, tap Share → Add to Home Screen → Add.':'Open your browser menu and choose Install app or Add to Home screen. On Safari for Mac, use File → Add to Dock if supported.');}
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)document.getElementById('installBtn').hidden=true;
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(e=>console.warn('Install support:',e));
