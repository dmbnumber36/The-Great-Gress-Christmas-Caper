'use strict';
const $=id=>document.getElementById(id), game=$('game'),sound=$('sound'), music=$('christmasMusic'),voice=$('clueVoice'),status=$('musicStatus');
const tracks=[['Jingle Bells','../express/assets/jingle-bells.mp3'],['Deck the Halls','../express/assets/deck-the-halls.mp3'],['We Wish You a Merry Christmas','../express/assets/we-wish-you.mp3'],['Silent Night','../assets/music/silent-night.mp3'],['Joy to the World','../assets/music/joy-to-the-world.mp3'],['O Christmas Tree','../assets/music/o-christmas-tree.mp3']];
let wanted=false,reading=false,track=tracks[0],request=0,voiceRequest=0,step=0;
try{wanted=localStorage.getItem('express2-music')==='on'}catch{}
function remember(v){wanted=v;try{localStorage.setItem('express2-music',v?'on':'off')}catch{}}
function syncMusic(msg){const p=!music.paused&&!music.ended;sound.textContent=p?'❚❚ Pause music':'♫ Play music';sound.setAttribute('aria-pressed',String(p));status.textContent=msg||(p?'Now playing: '+track[0]:'Tap Play music to hear '+track[0]);}
function startMusic(){if(reading)return;const id=++request;try{music.play().catch(()=>{if(id===request)syncMusic('Tap Play music to start the song.')})}catch{syncMusic('Tap Play music to start the song.')}}
music.addEventListener('playing',()=>syncMusic());music.addEventListener('pause',()=>syncMusic());music.addEventListener('error',()=>syncMusic('Music could not load. Try refreshing.'));
sound.onclick=()=>{if(reading)finishReading(false);if(!music.paused){remember(false);request++;music.pause();syncMusic()}else{remember(true);startMusic()}};
function label(){return step===12?'🔊 Santa’s message':'🔊 Read my clue'}
function readButton(t,active=false){const b=$('read');if(b){b.textContent=t;b.setAttribute('aria-pressed',String(active))}}
function finishReading(resume=true){voiceRequest++;reading=false;voice.pause();readButton(label());if(resume&&wanted&&!document.hidden)startMusic()}
voice.addEventListener('playing',()=>{if(reading)readButton('⏹ Stop reading',true)});
voice.addEventListener('ended',()=>finishReading());
voice.addEventListener('error',()=>{if(reading){finishReading();readButton('🔊 Retry reading')}});
function speak(){if(reading){finishReading();return}reading=true;request++;music.pause();readButton('🔊 Starting clue…',true);const id=++voiceRequest;try{voice.currentTime=0;voice.play().catch(()=>{if(id===voiceRequest){finishReading();readButton('🔊 Retry reading')}})}catch{finishReading();readButton('🔊 Retry reading')}}
window.addEventListener('pagehide',()=>{request++;music.pause();if(reading)finishReading(false)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){music.pause();if(reading)finishReading(false)}else if(wanted&&!reading)startMusic()});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function ticket(){return '<div class="ticket"><div class="progress-line"><span>⭐ MAGIC STARS</span><span>'+step+' / 12</span></div><div class="stars" aria-hidden="true">'+Array.from({length:12},(_,i)=>'<span class="star '+(i<step?'got':'')+'">'+(i<step?'★':'☆')+'</span>').join('')+'</div><div class="bar"><div style="width:'+step/12*100+'%"></div></div></div>'}
function confetti(){const el=$('confetti');el.replaceChildren();if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;for(let i=0;i<65;i++){let s=document.createElement('span');s.className='paper';s.style.left=Math.random()*100+'%';s.style.background=['#ffdc78','#f76762','#40c9a0','#ffffff'][i%4];s.style.animationDelay=Math.random()*1.2+'s';el.append(s)}setTimeout(()=>el.replaceChildren(),5000)}
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const digest=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
const hex=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
async function open(){
 const token=new URLSearchParams(location.search).get('p');
 if(!token){game.innerHTML='<div class="card"><div class="banner"><span>🚂</span></div><div class="content"><h1>All aboard!</h1><p>Scan the QR code inside your new Christmas card to start.</p></div></div>';return}
 try{
  const path='assets/'+hex(await digest('express2-index:'+token))+'.txt';
  const response=await fetch(path,{cache:'no-store'});if(!response.ok)throw Error('Invalid clue');
  const b=bytes(await response.text());
  const key=await crypto.subtle.importKey('raw',await digest('express2-key:'+token),{name:'AES-GCM'},false,['decrypt']);
  const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},key,b.slice(12));
  const r=JSON.parse(new TextDecoder().decode(raw));step=r.step;track=tracks[step%tracks.length];
  music.src=track[1];music.volume=.75;voice.src=URL.createObjectURL(new Blob([bytes(r.audio)],{type:'audio/mpeg'}));voice.preload='auto';syncMusic();if(wanted)startMusic();
  if(step===12){
   game.innerHTML=ticket()+'<article class="card final"><div class="banner"><span>🏆</span></div><div class="content"><p class="eyebrow">Mission complete</p><h1>YOU DID IT, OLIVER!</h1><p>You found all twelve missing stars and saved Christmas again!</p><p>Show Dad your completed adventure. You are a superstar!</p><div class="actions"><button id="celebrate">🎉 Celebrate again!</button><button class="secondary" id="read">🔊 Santa’s message</button></div></div></article>';confetti();$('celebrate').onclick=()=>{confetti();remember(true);if(reading)finishReading(false);startMusic()};$('read').onclick=speak;return
  }
  game.innerHTML=ticket()+'<article class="card"><div class="banner"><span>'+esc(r.icon)+'</span></div><div class="content"><p class="eyebrow">'+(step===0?'Your first mission':'Star '+step+' collected')+'</p><h1>'+esc(r.title)+'</h1><p>'+esc(r.intro)+'</p><div class="riddle">'+esc(r.riddle)+'</div><div class="actions"><button id="read">🔊 Read my clue</button><button class="secondary" id="hint" aria-expanded="false">📸 Show me a picture!</button></div><div class="hint" id="picture" hidden><img id="photo" alt="Photo hint for your next star"><p>'+esc(r.hint)+'</p></div><p class="scan">Find star '+(step+1)+' and scan its QR code.</p><div class="joke">😄 '+esc(r.joke)+'</div></div></article>';
  $('read').onclick=speak;
  $('hint').onclick=()=>{const p=$('picture'),b=$('hint');p.hidden=!p.hidden;b.setAttribute('aria-expanded',String(!p.hidden));b.textContent=p.hidden?'📸 Show me a picture!':'🙈 Hide picture';if(!p.hidden){if(!$('photo').getAttribute('src'))$('photo').src=URL.createObjectURL(new Blob([bytes(r.photo)],{type:'image/jpeg'}));p.scrollIntoView({behavior:'smooth',block:'nearest'})}};
 }catch(e){console.error(e);game.innerHTML='<div class="card"><div class="content"><h1>Oops!</h1><p>This star could not open. Ask Dad to check the QR code or refresh the page.</p></div></div>'}
}
open();
