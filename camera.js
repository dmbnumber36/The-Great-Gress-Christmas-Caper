'use strict';
// Caper camera: local decoding and optional souvenir preview; no image uploads.
const CaperCamera=(()=>{
 let session=null, souvenirURL=null;
 const routePath=p=>p.replace(/\/index\.html$/,'/').replace(/\/$/,'');
 function tokenFrom(raw){
  const u=new URL(raw);
  if(u.protocol!==location.protocol||u.origin!==location.origin||routePath(u.pathname)!==routePath(location.pathname))throw Error('That is not a Christmas Caper QR. Find the matching card or checkpoint.');
  const token=u.searchParams.get('p');
  if(!token||u.searchParams.getAll('p').length!==1)throw Error('That QR does not contain a Caper case code.');
  return token;
 }
 function stop(){
  const s=session;session=null;if(!s)return;
  clearTimeout(s.timer);s.stream?.getTracks().forEach(t=>t.stop());s.video.pause();s.video.srcObject=null;s.dialog.remove();
 }
 function cleanup(){stop();if(souvenirURL){URL.revokeObjectURL(souvenirURL);souvenirURL=null}}
 function scannerMarkup(label){return '<button type="button" class="full caper-scan" id="caperScan">📷 '+label+'</button><p class="small camera-note">Scan here without leaving the game. Your regular phone Camera app also works.</p>'}
 function souvenirMarkup(){return '<section class="paper caper-souvenir"><h3>📸 Christmas case photo</h3><p class="small">Optional: take a picture of your adventure. It is never uploaded. Save it before moving to another clue.</p><button type="button" class="secondary full" id="caperPhoto">Take a photo</button><input hidden id="caperPhotoFile" type="file" accept="image/*" capture="environment"><img hidden id="caperPhotoPreview" alt="Your private Christmas photo"><a hidden id="caperPhotoSave" download="christmas-caper-photo.jpg">Save photo</a><button hidden type="button" class="secondary full" id="caperPhotoRemove">Remove photo</button></section>'}
 function decode(s,source,w,h){
  if(!w||!h)return '';
  const scale=Math.min(1,1200/Math.max(w,h));s.canvas.width=Math.max(1,Math.round(w*scale));s.canvas.height=Math.max(1,Math.round(h*scale));
  s.ctx.drawImage(source,0,0,s.canvas.width,s.canvas.height);
  const pixels=s.ctx.getImageData(0,0,s.canvas.width,s.canvas.height);
  return window.jsQR?.(pixels.data,pixels.width,pixels.height,{inversionAttempts:'attemptBoth'})?.data||'';
 }
 async function validate(raw,expected){
  const token=tokenFrom(raw);
  let d;try{d=await getPayload(token)}catch{throw Error('This is not a valid Caper case code. Try your matching QR.')}
  if(expected&&(d.kind!=='hunt'||d.id!==expected.id||d.step!==expected.step)){
   if(d.id===expected.id&&d.kind==='hunt')throw Error('This is a different checkpoint. Look for checkpoint '+expected.step+'.');
   throw Error('That belongs to another adventurer. Look for your own color and symbol.');
  }
  return token;
 }
 async function open(expected){
  stop();
  const dialog=document.createElement('dialog');dialog.className='caper-camera';
  dialog.innerHTML='<h2>Scan the Christmas QR</h2><p class="small">Point your rear camera at the whole code.</p><video autoplay muted playsinline aria-label="Live QR camera preview"></video><p role="status" class="camera-status">Opening camera…</p><button type="button" class="secondary full camera-file">Take or choose QR photo</button><input hidden type="file" accept="image/*" capture="environment"><button type="button" class="full camera-close">Close scanner</button><p class="small camera-note">If camera access is unavailable, scan with the iPhone Camera app and tap the link.</p>';
  document.body.append(dialog);
  const video=dialog.querySelector('video');video.muted=true;video.playsInline=true;
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
  const status=dialog.querySelector('.camera-status'),file=dialog.querySelector('input');
  const s={dialog,video,canvas,ctx,stream:null,timer:null,busy:false,last:'',lastAt:0};session=s;
  const active=()=>session===s;
  const update=msg=>{if(active())status.textContent=msg};
  const accept=async raw=>{
   if(!raw||!active())return;
   const now=Date.now();if(raw===s.last&&now-s.lastAt<2000)return;s.last=raw;s.lastAt=now;
   try{const token=await validate(raw,expected);if(!active())return;stop();const dest=new URL(location.href);dest.search='';dest.hash='';dest.searchParams.set('p',token);location.assign(dest.href)}
   catch(e){update(e.message||'Could not read this QR. Try again.')}
  };
  dialog.querySelector('.camera-close').onclick=stop;
  dialog.addEventListener('cancel',e=>{e.preventDefault();stop()});
  dialog.addEventListener('close',()=>{if(active())stop()});
  dialog.querySelector('.camera-file').onclick=()=>file.click();
  file.onchange=async()=>{
   const selected=file.files?.[0];file.value='';if(!selected||!active())return;
   const url=URL.createObjectURL(selected);
   try{const img=new Image();img.src=url;await img.decode();if(!active())return;const raw=decode(s,img,img.naturalWidth,img.naturalHeight);if(raw){s.last='';await accept(raw)}else update('No QR found in that picture. Try again with the code centered and in focus.')}
   catch{update('This photo could not be read. Try the live camera or your normal Camera app.')}
   finally{URL.revokeObjectURL(url)}
  };
  try{dialog.showModal()}catch{dialog.setAttribute('open','')}
  if(!navigator.mediaDevices?.getUserMedia||!window.jsQR||!ctx){update('Live scanning is unavailable. Try a QR photo or your regular Camera app.');return}
  const loop=async()=>{
   if(!active())return;
   if(video.readyState>=2&&!s.busy){
    s.busy=true;
    try{const raw=decode(s,video,video.videoWidth,video.videoHeight);if(raw)await accept(raw)}catch{}finally{s.busy=false}
   }
   if(active())s.timer=setTimeout(loop,180);
  };
  try{
   const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false});
   if(!active()||document.hidden){stream.getTracks().forEach(t=>t.stop());update("Camera paused. Close and reopen to resume, or choose a QR photo.");return}
   s.stream=stream;video.srcObject=stream;await video.play();if(!active())return;
   update('Looking for a QR code…');loop();
  }catch{if(active()){s.stream?.getTracks().forEach(t=>t.stop());s.stream=null;video.srcObject=null;update('Camera could not open. Allow access in Safari, use a QR photo, or use your normal Camera app.')}}
 }
 function bind(expected){
  document.getElementById('caperScan')?.addEventListener('click',()=>open(expected));
  const input=document.getElementById('caperPhotoFile');if(!input)return;
  const preview=document.getElementById('caperPhotoPreview'),save=document.getElementById('caperPhotoSave'),remove=document.getElementById('caperPhotoRemove');
  const clear=()=>{if(souvenirURL)URL.revokeObjectURL(souvenirURL);souvenirURL=null;preview.removeAttribute('src');save.removeAttribute('href');preview.hidden=save.hidden=remove.hidden=true;input.value=''};
  document.getElementById('caperPhoto').onclick=()=>input.click();remove.onclick=clear;
  input.onchange=()=>{const f=input.files?.[0];if(!f)return;clear();souvenirURL=URL.createObjectURL(f);preview.src=souvenirURL;save.href=souvenirURL;save.download='christmas-caper.'+(f.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'');preview.hidden=save.hidden=remove.hidden=false};
 }
 window.addEventListener('pagehide',()=>{document.getElementById('caperPhotoRemove')?.click();cleanup()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&session?.stream){session.stream.getTracks().forEach(t=>t.stop());session.stream=null;clearTimeout(session.timer);session.video.srcObject=null;session.dialog.querySelector('.camera-status').textContent='Camera paused. Close and reopen to resume, or choose a QR photo.'}});
 return {scannerMarkup,souvenirMarkup,bind,cleanup,validate};
})();
