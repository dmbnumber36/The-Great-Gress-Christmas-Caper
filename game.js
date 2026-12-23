'use strict';
/* QR links are bearer access to individual clue payloads. Static hosting cannot provide
   shared accounts or a server-enforced scoreboard; physical evidence exchange is the game. */
const app=document.getElementById('app'), audio=document.getElementById('audio');
const $=(id)=>document.getElementById(id), textEncoder=new TextEncoder(), textDecoder=new TextDecoder();
const norm=s=>String(s??'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bytes=s=>Uint8Array.from(atob(s), c=>c.charCodeAt(0));
const digest=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',textEncoder.encode(s)));
const sha=async s=>Array.from(await digest(s),b=>b.toString(16).padStart(2,'0')).join('');
const decrypt=async (secret,record)=>{
 if(!record)throw new Error('Missing record');
 const key=await crypto.subtle.importKey('raw',await digest('caper-v1:key:'+secret),{name:'AES-GCM'},false,['decrypt']);
 return JSON.parse(textDecoder.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(record.iv)},key,bytes(record.data))));
};
const getPayload=async token=>decrypt(token,window.CAPER_PAYLOADS[await sha('caper-v1:index:'+token)]);
const read=(key,def)=>{try{return JSON.parse(localStorage.getItem('caper-2026:'+key))??def}catch{return def}};
const save=(key,value)=>{try{localStorage.setItem('caper-2026:'+key,JSON.stringify(value))}catch{}};
let sound=read('sound',false);
// The appearance layer is keyed by existing QR IDs. It never changes a route, key or puzzle.
const characters={
 'red-belt':'Christmas Champion','blue-wave':'Wave Rider','orange-baseball':'Slugger','purple-star':'Leading Star','teal-block':'Master Builder','green-compass':'Trail Scout',
 'case-01':'Chief Detective Santa','case-02':'Frosty the Snowman','case-03':'Mrs. Claus','case-04':'Rudolph','case-05':'Gingerbread Man','case-06':'Christmas Elf','case-07':'Sugar Plum Fairy','case-08':'The Grinch'
};
const adultByRole=Object.fromEntries(Object.entries(characters).filter(([id])=>id.startsWith('case-')).map(([id,n])=>[n,id]));
const fieldPartner={'case-02':'red-belt','case-03':'blue-wave','case-04':'orange-baseball','case-05':'purple-star','case-06':'red-belt','case-07':'teal-block'};
const huntTile={'red-belt':0,'blue-wave':1,'orange-baseball':2,'purple-star':3,'teal-block':4};
const helperActivities={
 'case-06':{title:'Build an invisible tower!',action:'Stack three pretend blocks together. Count 1, 2, 3. Give each other a high five!',joke:'Why did the elf build a tower? He wanted to reach the North Pole!'},
 'case-04':{title:'Reindeer nose test!',action:'Point to your nose. What color is Rudolph’s nose? Say “Beep beep!” together.',joke:'What do reindeer say before a race? Ready, set, glow!'},
 'case-02':{title:'Snowball counting!',action:'Pretend to roll three little snowballs together. Count them out loud!',joke:'What do snowmen eat for breakfast? Frosted flakes!'},
 'case-03':{title:'Christmas cookie test!',action:'Name your favorite Christmas treat. Pretend to take a giant bite together!',joke:'What does a gingerbread man sleep on? A cookie sheet!'},
 'case-07':{title:'Magic sparkle!',action:'Wiggle your fingers like a magic wand and say “Christmas magic!” together.',joke:'What is a fairy’s favorite kind of music? A little bit of sparkle!'}
};
const exchangeActivities={
 'case-02':{title:'The Frosty face-off',action:'The champion and Frosty strike their best championship pose. Frosty has to try not to melt! Then swap evidence.',joke:'Why was the snowman a terrible wrestler? He always melted under pressure.'},
 'case-03':{title:'Name that holiday tune',action:'The Wave Rider hums a few notes of a Christmas song. Mrs. Claus guesses; then swap roles. A wild guess counts!',joke:'What do elves listen to on the radio? Wrap music!'},
 'case-04':{title:'The reindeer replay',action:'The Slugger narrates an imaginary home run in slow motion. Rudolph gives the official “SAFE!” call. Then trade evidence.',joke:'What is Rudolph’s favorite baseball position? Lead-off reindeer.'},
 'case-05':{title:'A five-second cookie drama',action:'The Leading Star delivers a dramatic line: “The cookie has vanished!” Gingerbread gives a dramatic reaction. Take a bow together.',joke:'Why was the gingerbread man a great actor? He never crumbled under pressure.'},
 'case-06':{title:'The North Pole main event',action:'Give each other a ridiculous wrestling announcer introduction. The Elf announces the Champion, and the Champion introduces the Elf.',joke:'Why did the elf win the wrestling match? He had the best wrapping technique.'},
 'case-07':helperActivities['case-07']
};
function characterImage(id,cls='character-photo'){
 return characters[id]?'<img class="'+cls+'" src="assets/characters/'+id+'.jpg" alt="'+esc(characters[id])+' in their personalized Christmas card artwork" '+(cls==='cover-photo'?'fetchpriority="high"':'loading="lazy"')+'>':'';
}
function personCard(id,label){return '<div class="person-card">'+characterImage(id,'partner-photo')+'<div><span class="person-kicker">'+esc(label)+'</span><strong>'+esc(characters[id]||'Holiday helper')+'</strong></div></div>'}
function sceneArt(sheet,tile,desc,cls=''){const x=(tile%3)*50,y=Math.floor(tile/3)*50;return '<div class="scene-art '+cls+'" role="img" aria-label="'+esc(desc)+'" style="background-image:url(assets/story/'+sheet+'.jpg);background-position:'+x+'% '+y+'%"></div>'}
function activity(a){return a?'<div class="activity"><span class="activity-label">🎄 Together challenge</span><h3>'+esc(a.title)+'</h3><p>'+esc(a.action)+'</p><button type="button" class="cheer" aria-pressed="false">🎉 We did it!</button><details class="joke"><summary>🎁 Bonus Christmas joke</summary><p>'+esc(a.joke)+'</p></details></div>':''}
const trackList=[
 {name:'Jingle Bells',tempo:128,notes:'E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1 D4:1 E4:4 F4:1 F4:1 F4:1 F4:1 F4:1 E4:1 E4:1 E4:.5 E4:.5 D4:1 D4:1 E4:1 D4:2 G4:2'},
 {name:'Deck the Halls',tempo:120,notes:'G4:1.5 F4:.5 E4:1 D4:1 C4:1 D4:1 E4:1 C4:1 D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5 C4:1 B3:1 C4:2 G4:1.5 F4:.5 E4:1 D4:1 C4:1 D4:1 E4:1 C4:1 D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5 C4:1 B3:1 C4:2'},
 {name:'We Wish You a Merry Christmas',tempo:116,notes:'G3:1 C4:1 C4:.5 D4:.5 C4:.5 B3:.5 A3:2 A3:1 D4:1 D4:.5 E4:.5 D4:.5 C4:.5 B3:2 G3:1 E4:1 E4:.5 F4:.5 E4:.5 D4:.5 C4:2 A3:1 G3:.5 G3:.5 A3:1 D4:1 B3:1 C4:3'},
 {name:'Silent Night',tempo:86,notes:'G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3'},
 {name:'Joy to the World',tempo:116,notes:'C5:2 B4:1 A4:1 G4:1.5 F4:.5 E4:2 D4:2 C4:3 G4:1 A4:2 A4:1 B4:2 B4:1 C5:3 C5:1 C5:1 B4:1 A4:1 G4:1 G4:1.5 F4:.5 E4:1 C5:1 C5:1 B4:1 A4:1 G4:1 G4:1.5 F4:.5 E4:1 E4:1 E4:1 E4:1 E4:1 F4:1 G4:3'},
 {name:'O Christmas Tree',tempo:108,notes:'G3:1 C4:1 C4:.5 C4:.5 D4:1 E4:1 E4:.5 E4:.5 E4:1 D4:1 E4:1 F4:1 B3:1 D4:1 C4:3 G3:1 C4:1 C4:.5 C4:.5 D4:1 E4:1 E4:.5 E4:.5 E4:1 D4:1 E4:1 F4:1 B3:1 D4:1 C4:3'}
];
const trackOffsets={'red-belt':0,'blue-wave':1,'orange-baseball':2,'purple-star':3,'teal-block':4,'green-compass':5,'case-08':2};
let trackIndex=0,playing=false,reading=false,musicRequest=0;
const musicPlayer=$('caperMusic');
const trackPaths=['express/assets/jingle-bells.mp3','express/assets/deck-the-halls.mp3','express/assets/we-wish-you.mp3','assets/music/silent-night.mp3','assets/music/joy-to-the-world.mp3','assets/music/o-christmas-tree.mp3'];
function setTrack(d,step=1){
 const n=((trackOffsets[d.id]??(parseInt(String(d.id||'').slice(-2),10)||0))+Math.max(0,step-1))%trackList.length;
 if(n===trackIndex&&musicPlayer?.getAttribute('src'))return;
 stopMusic();trackIndex=n;
 if(musicPlayer){musicPlayer.src=trackPaths[n];musicPlayer.preload='auto';musicPlayer.loop=true;musicPlayer.volume=.65}
 if(sound&&!reading)startMusic(false)
}
function stopMusic(){musicRequest++;musicPlayer?.pause();playing=false;syncAudio()}
function startMusic(){if(reading||!musicPlayer)return;const id=++musicRequest;try{if(!musicPlayer.getAttribute('src'))musicPlayer.src=trackPaths[trackIndex];const p=musicPlayer.play();p?.catch(()=>{if(id===musicRequest){playing=false;syncAudio()}})}catch{playing=false;syncAudio()}}
function syncAudio(){const song=trackList[trackIndex].name;audio.textContent=playing?'♫ Music on':'♫ Music off';audio.setAttribute('aria-pressed',String(playing));const b=$('musicStart');if(b){b.textContent=playing?'❚❚ Pause music':'♫ Play music';b.setAttribute('aria-pressed',String(playing))}const l=$('musicTitle');if(l)l.textContent=song}
function toggleMusic(){if(playing){sound=false;save('sound',false);stopMusic()}else{if(activeVoice){activeVoice.player.pause();activeVoice.button.textContent=activeVoice.label;activeVoice=null;reading=false}sound=true;save('sound',true);startMusic()}}
musicPlayer?.addEventListener('playing',()=>{playing=true;syncAudio()});
musicPlayer?.addEventListener('pause',()=>{playing=false;syncAudio()});
musicPlayer?.addEventListener('error',()=>{playing=false;syncAudio();const b=$('musicStart');if(b)b.textContent='♫ Retry music'});
audio.addEventListener('click',toggleMusic);
function soundtrack(){return '<div class="soundtrack"><div><span class="sound-caption">Christmas soundtrack</span><span id="musicTitle">'+esc(trackList[trackIndex].name)+'</span></div><button type="button" id="musicStart" class="music-btn" aria-pressed="false">♫ Play music</button></div>'}
function bindMusic(){const b=$('musicStart');if(b)b.onclick=toggleMusic;syncAudio();if(sound&&!playing&&!reading)startMusic(false)}
window.addEventListener?.('pagehide',()=>{if(activeVoice){activeVoice.player.pause();activeVoice.button.textContent=activeVoice.label;activeVoice=null;reading=false}stopMusic()});document.addEventListener?.('visibilitychange',()=>{if(document.hidden){if(activeVoice){activeVoice.player.pause();activeVoice.button.textContent=activeVoice.label;activeVoice=null;reading=false}stopMusic();}else if(sound&&!reading)startMusic(false)});
function chime(){if(!sound)return;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=new C();[523,659,784].forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+i*.09;o.frequency.value=f;o.type='sine';g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.14,t+.025);g.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+.27)});setTimeout(()=>c.close(),750)}catch{}}
// Preload a recording whose encrypted contents are keyed by the visible narration.
let activeVoice=null;const voiceSessions=new Map();
function stopVoice(resume=false){
 if('speechSynthesis' in window)window.speechSynthesis.cancel();
 for(const v of voiceSessions.values()){v.player?.pause();if(v.url)URL.revokeObjectURL(v.url);if(v.button)v.button.textContent=v.label}
 voiceSessions.clear();activeVoice=null;
 const was=reading;reading=false;
 if(resume&&was&&sound&&!document.hidden)startMusic(false)
}
function listen(id,message){
 const b=$(id);if(!b)return;
 const v={button:b,label:b.dataset.voiceLabel||b.textContent,player:null,url:null};b.dataset.voiceLabel=v.label;voiceSessions.set(id,v);
 // Tests and older browsers without media support can still render every clue.
 if(typeof Audio==='undefined'||typeof fetch==='undefined'){b.disabled=true;return}
 b.disabled=true;b.textContent='🔊 Loading narration…';
 const failure=()=>{if(voiceSessions.get(id)!==v)return;b.disabled=false;b.textContent='🔊 Read aloud';b.onclick=()=>{if(!('speechSynthesis' in window)){b.textContent='Narration unavailable';return}if(window.speechSynthesis.speaking){window.speechSynthesis.cancel();b.textContent='🔊 Read aloud';reading=false;if(sound)startMusic(false);return}stopMusic();reading=true;const u=new SpeechSynthesisUtterance(message);u.lang='en-US';u.rate=.93;u.onend=u.onerror=()=>{reading=false;b.textContent='🔊 Read aloud';if(sound&&!document.hidden)startMusic(false)};b.textContent='⏹ Stop reading';window.speechSynthesis.speak(u)}};
 (async()=>{
  const hash=await sha('caper-voice-v1:'+message);
  const response=await fetch('assets/narration/'+hash+'.bin');
  if(!response.ok)throw new Error('Recording unavailable');
  let blob=new Uint8Array(await response.arrayBuffer());
  if(blob[0]===66&&blob[1]===54&&blob[2]===52&&blob[3]===58)blob=bytes(textDecoder.decode(blob.slice(4)));
  const key=await crypto.subtle.importKey('raw',await digest('caper-voice-key:'+message),{name:'AES-GCM'},false,['decrypt']);
  const mp3=await crypto.subtle.decrypt({name:'AES-GCM',iv:blob.slice(0,12)},key,blob.slice(12));
  if(voiceSessions.get(id)!==v)return;
  v.url=URL.createObjectURL(new Blob([mp3],{type:'audio/mpeg'}));
  const player=v.player=new Audio(v.url);player.preload='auto';player.setAttribute('playsinline','');
  b.disabled=false;b.textContent=v.label;
  const finish=()=>{if(voiceSessions.get(id)!==v)return;if(activeVoice!==v)return;activeVoice=null;reading=false;b.textContent=v.label;if(sound&&!document.hidden)startMusic(false)};
  player.addEventListener('ended',finish);player.addEventListener('error',()=>{finish();failure()});
  b.onclick=()=>{
   if(activeVoice===v){player.pause();finish();return}
   if(activeVoice){activeVoice.player.pause();activeVoice.button.textContent=activeVoice.label}
   activeVoice=v;reading=true;stopMusic();b.textContent='⏹ Stop reading';
   try{player.currentTime=0;const play=player.play();play?.catch(()=>{finish();b.textContent='🔊 Retry reading'})}catch{finish();b.textContent='🔊 Retry reading'}
  };
 })().catch(failure)
}
const panel=(inner,light=false)=>'<section class="paper'+(light?' light':'')+'">'+inner+'</section>';
const hero=(d,sub,extra='')=>{
 const large=d.id&&(d.kind==='hunt'?d.step===1:d.kind==='solo'?extra.includes('Story panel 1<'):true);
 const artwork=large?'<div class="cover-frame">'+characterImage(d.id,'cover-photo')+'<span class="cover-mark">'+esc(d.mark||'✦')+'</span></div>':'';
 const identity=!large&&characters[d.id]?characterImage(d.id,'hero-avatar'):'<div class="icon" aria-hidden="true">'+esc(d.mark||'✦')+'</div>';
 const intro=d.id==='teal-block'?(d.step===1?d.intro:''):(d.kind==='hunt'&&d.step>1||d.kind==='solo'&&!large?'':d.intro);
 return '<section class="hero'+(large?' has-cover':'')+'">'+artwork+'<div class="hero-content"><div class="hero-label">'+(!large?identity:'')+'<p class="eyebrow">'+esc(sub)+'</p></div><h1>'+esc(d.title)+'</h1>'+(intro?'<p class="subtitle">'+esc(intro)+'</p>':'')+extra+soundtrack()+'</div></section>'
};
const feedback=(id,msg,ok=false)=>{const e=$(id);if(e){e.textContent=msg;e.classList.toggle('success',ok)}};
let cameraPage=null, cameraExpected=null;
function mount(html){stopVoice();CaperCamera.cleanup();app.innerHTML=html+(cameraPage?CaperCamera.souvenirMarkup():'');CaperCamera.bind(cameraExpected);app.setAttribute('aria-busy','false');bindMusic();document.querySelectorAll('.cheer').forEach(b=>b.onclick=()=>{const done=b.getAttribute?.('aria-pressed')==='true';b.setAttribute('aria-pressed',String(!done));b.textContent=done?'🎉 We did it!':'⭐ Great teamwork!';if(!done)chime()})}
function theme(d){document.body.dataset.theme=d.theme||'gold';document.documentElement.style.setProperty('--accent',d['#']||'#d8b77a');setTrack(d,d.step||1)}
function codeBox(label,val){return '<div class="codebox"><small>'+esc(label)+'</small><strong>'+esc(val)+'</strong></div>'}
function photoMarkup(photos){return '<div class="photo-grid">'+photos.map((p,i)=>'<figure class="photo"><a href="'+esc(p)+'" target="_blank" rel="noopener"><img src="'+esc(p)+'" alt="'+(i?'Wider view of the clue area':'Clue object close-up')+'" loading="lazy"></a><figcaption>'+(i?'Wider view':'Tap the picture to enlarge')+'</figcaption></figure>').join('')+'</div>'}
function invalidPage(reason){cameraPage=null;cameraExpected=null;mount(hero({title:'A mystery link',mark:'?',intro:'This QR does not open a playable case file.'},'Christmas Caper')+panel('<p>'+esc(reason)+'</p><div class="notice">Scan the QR printed inside your own Christmas card, or your next matching hidden code. If the problem persists, ask the host.</div>'))}
// New Year emergency help: midnight in America/Chicago (CST).
const CRYPTEX_HELP_AT=Date.parse('2027-01-01T06:00:00Z');
function cryptexHelpMarkup(d){
 if(!d.cryptexHelp)return '';
 return '<div class="activity cryptex-help"><h3>🔐 Emergency Christmas dispatch</h3><p class="small" id="cryptexLockNote">Sealed until January 1, 2027, at midnight Central time.</p><button type="button" class="secondary full" id="cryptexHelpButton" disabled>🔒 New Year emergency help</button><p hidden id="cryptexHelpText" role="status"></p></div>';
}
function bindCryptexHelp(d){
 const button=$('cryptexHelpButton'),note=$('cryptexLockNote'),answer=$('cryptexHelpText');if(!button||!d.cryptexHelp)return;
 const refresh=()=>{if(!button.isConnected)return;const unlocked=Date.now()>=CRYPTEX_HELP_AT;button.disabled=!unlocked;button.textContent=unlocked?'🎉 Open emergency dispatch':'🔒 New Year emergency help';note.textContent=unlocked?'Still stuck? The emergency dispatch is ready.':'Sealed until January 1, 2027, at midnight Central time.';if(!unlocked){answer.hidden=true;answer.textContent=''}};
 refresh();button.onclick=()=>{if(Date.now()<CRYPTEX_HELP_AT){refresh();return}answer.textContent=d.cryptexHelp;answer.hidden=false;button.textContent='🎉 Dispatch opened'};
 // Recheck on returning to a tab, or while a player leaves it open at midnight.
 const timer=setInterval(()=>{if(!button.isConnected){clearInterval(timer);return}if(button.disabled)refresh()},1000);
}
function renderHunt(d,token){
 cameraExpected={id:d.id,step:d.step+1};
 const progress=Array.from({length:6},(_,i)=>'<span class="'+(i+1===d.step?'current':(i+1<d.step?'done':''))+'" aria-label="Checkpoint '+(i+1)+(i+1===d.step?' current':'')+'">'+(i+1<d.step?'✓':i+1)+'</span>').join('');
 const highest=read('hunt:'+d.id,{step:0,token:null});if(d.step>=highest.step)save('hunt:'+d.id,{step:d.step,token});
 const kid=d.id==='teal-block';setTrack(d,d.step);const head=hero(d,kid?'Block '+d.step+' of 6':d.call+' · Checkpoint '+d.step+' of 6','<div class="steps">'+progress+'</div><p class="stepnote">'+esc(d.stage)+'</p>');
 if(d.final){
   const cryptex=d.id==='red-belt'?'<div class="notice"><h3>Final championship riddle</h3><p>'+esc(d.cryptexRiddle||'Six challengers line up. Each sends one fighter through the curtain before the rest. Put those six opening fighters in entrance order, and you’ll hear the sound of the main event.')+'</p></div>'+cryptexHelpMarkup(d):'';
   mount(head+panel('<p class="eyebrow">Adventure complete</p><h2>'+(kid?'You found every block! 🎉':esc(d.stage))+'</h2>'+sceneArt('hunt',8,'Glowing wrapped Christmas presents','clue-art')+'<p>'+esc(d.message)+'</p><div class="finalletter"><small>Finale letter '+d.final.number+' of 5</small><strong>'+esc(d.final.letter)+'</strong></div><p class="small">Tell Chief Detective Santa your numbered letter. Keep your printed card for the shared finale.</p>'+cryptex+'<button class="secondary full" id="readFinal">🔊 Read my finale</button>'));
   listen('readFinal',d.message+' Your letter number '+d.final.number+' is '+d.final.letter+(d.cryptexRiddle?' '+d.cryptexRiddle:''));bindCryptexHelp(d);chime();return;
 }
 const storyHTML=d.step>1&&d.story?panel('<p class="eyebrow">Case update</p><p class="lead">'+esc(d.story)+'</p>'):'';
 const gate=d.gate;
 const unlocked=gate?read('gate:'+token,false):true;
 const partnerId=gate?adultByRole[gate.role]:null;
 const challenge=gate?(kid?helperActivities[partnerId]:exchangeActivities[partnerId]):null;
 const gateHTML=gate&&!unlocked?panel('<p class="eyebrow">'+(kid?'Find your Christmas helper':gate.mode==='exchange'?'Your detective match':'Holiday helper')+'</p><h2>'+ (kid?'Go find your helper!':'Find '+esc(gate.role))+'</h2>'+personCard(partnerId,'Your partner')+activity(challenge)+'<p class="exchange-instructions">'+(kid?'Do the challenge together. Your helper will tell you your magic code!':gate.mode==='exchange'?'Show the detective your evidence code. After the challenge, ask for your return code.':'Ask this detective for your magic code.')+'</p>'+'<button id="readChallenge" class="secondary full">🔊 '+(kid?'Read to me':'Read challenge')+'</button>'+(gate.code?codeBox(kid?'Show your helper this code':'Your evidence code',gate.code):'')+'<form id="gateForm"><div class="form-row"><label for="gateCode">'+(kid?'Type your magic code':gate.mode==='exchange'?'Return code':'Helper code')+'</label><input id="gateCode" class="code" autocomplete="off" autocapitalize="characters" spellcheck="false" required></div><button class="full" type="submit">'+(kid?'✨ Open my next block!':'Unlock my next clue')+'</button><p class="feedback" id="gateFeedback" role="status"></p></form><p class="small">'+(kid?'Stuck? Ask a grown-up.':'If a helper is unavailable, ask the host for the recovery code.')+'</p>'):'';
 const clueArt=d.step===1||kid?'':sceneArt('hunt',d.step===2?(huntTile[d.id]??7):d.step===3?5:d.step===4?6:7,'Festive '+(characters[d.id]||'Christmas')+' adventure illustration','clue-art');
 const clueHTML=panel('<p class="eyebrow">'+(kid?'🎁 Your next block':'Your next hiding place')+'</p><h2>'+(kid?'Find block ':'Checkpoint ')+d.next+'</h2>'+clueArt+'<p class="lead">'+esc(d.clue)+'</p><div class="tag">'+esc(d.mark)+' '+esc(d.color)+' · '+esc(d.symbol)+'</div><div class="controls"><button id="readClue" class="secondary">🔊 '+(kid?'Read to me':'Read clue')+'</button></div>'+(d.easy?'<p class="hint small">This is what to look for:</p>'+photoMarkup(d.photos):'<details><summary>Need a photo hint?</summary><p>'+esc(d.hint)+'</p>'+photoMarkup(d.photos)+'</details>')+'<p class="small" style="margin-top:17px">'+(kid?'Find teal code '+d.next+'. Scan it with a grown-up. Walking feet!':'Find and scan the matching '+esc(d.color.toLowerCase())+' code marked '+d.next+'. Leave it in place. Walk, do not run.')+'</p>'+CaperCamera.scannerMarkup(kid?'Scan my next block':'Scan next checkpoint'),true);
 mount(head+storyHTML+gateHTML+(unlocked?clueHTML:'')+panel(kid?'<h3>🟩 Teal blocks only!</h3><p class="small">Walk. Look. Scan. Ask for help if you need it!</p>':'<h3>Quest reminder</h3><p class="small">Scan only your color and symbol. If you accidentally scan someone else’s, return to your own QR. Ask the host if you get stuck.</p>'));
 if(unlocked)listen('readClue',(d.story?d.story+' ':'')+d.clue+' '+(d.easy?d.hint:'')+' Find '+(kid?'block':'checkpoint')+' '+d.next+'.');else listen('readChallenge',(d.story?d.story+' ':'')+' Find '+gate.role+'. '+(challenge?.action||'Ask for your code.')+' Then ask for your magic code.');
 if(gate&&!unlocked){$('gateForm').onsubmit=async e=>{e.preventDefault();const h=await sha(norm($('gateCode').value));if(h===gate.check||h===gate.recovery){save('gate:'+token,true);chime();renderHunt(d,token);$('readClue')?.scrollIntoView({behavior:'smooth',block:'center'})}else feedback('gateFeedback',kid?'Oops! Try again with your helper.':'That code did not match. Ask your detective or the host to read it again.')}}
 // A newer scan is a physical proof, not a browser session lock: adult-assisted phones may change.
}
function renderAdult(d,token){
 const stored=read('adult:'+d.id,null);
 const helperHTML=d.helper&&d.id!=='case-07'?panel('<p class="eyebrow">Your junior investigator</p><h2>Help the Master Builder</h2>'+personCard('teal-block','Look for this adventurer')+activity(helperActivities[d.id])+'<p>Do the little challenge together, then give the builder the code.</p>'+(d.helper.code?codeBox('Helper code',d.helper.code):'<p class="small">Use the evidence exchange below to reveal the magic return code.</p>')):'';
 const unlocked=stored?panel('<p class="eyebrow">Report unlocked</p><h2>New evidence recovered</h2>'+personCard(fieldPartner[d.id],'Your adventurer')+'<p class="lead">'+esc(stored.bonus)+'</p>'+codeBox('Return code for adventurer',stored.return)+codeBox('Report stamp for Chief Detective',stored.stamp)+'<p>'+esc(stored.instruction)+'</p><button class="secondary full" id="readEvidence">🔊 Read both findings</button>'):'';
 const exchangeHTML=!stored?panel('<p class="eyebrow">Awaiting field report</p><h2>Meet your adventurer</h2>'+personCard(fieldPartner[d.id],d.from)+activity(exchangeActivities[d.id])+'<p>After the challenge, enter their evidence code. Your second clue and report stamp will unlock, along with the code they need to continue.</p><form id="adultForm"><div class="form-row"><label for="evidence">Evidence code</label><input id="evidence" class="code" required autocomplete="off" autocapitalize="characters" spellcheck="false"></div><button type="submit" class="full">Open field report</button><p id="adultFeedback" class="feedback" role="status"></p></form>'):'';
 mount(hero(d,d.role+' · Detective dossier')+panel('<p class="eyebrow">Confidential initial report</p><h2>Evidence statement 1</h2><p class="lead">'+esc(d.initial)+'</p><button class="secondary full" id="readInitial">🔊 Read report</button><p class="small" style="margin-top:12px">Share this with Chief Detective Santa, but wait for your matching adventurer to unlock the second statement.</p>',true)+helperHTML+exchangeHTML+unlocked+panel('<p class="small">Keep your physical Christmas card. The final investigation needs its unnumbered CASE SEAL.</p>'));
 listen('readInitial',d.intro+' '+d.initial);
 if(stored)listen('readEvidence',d.initial+' '+stored.bonus);
 else $('adultForm').onsubmit=async e=>{e.preventDefault();try{const r=await decrypt(norm($('evidence').value),d.exchange);save('adult:'+d.id,r);chime();renderAdult(d,token);$('readEvidence')?.scrollIntoView({behavior:'smooth',block:'center'})}catch{feedback('adultFeedback','No matching report. Double-check the adventurer’s code.')}};}
function chiefForm(d,state){
 const reportFields=d.reportNames.map((n,i)=>'<div class="form-row"><label class="report-label" for="stamp'+i+'">'+characterImage('case-0'+(i+2),'report-avatar')+esc(n)+'</label><input class="code" id="stamp'+i+'" value="'+esc(state.stamps?.[i]||'')+'" placeholder="6 characters" inputmode="text" autocapitalize="characters" autocomplete="off" spellcheck="false" required></div>').join('');
 const cats=d.categories.map((cat,i)=>'<div class="form-row"><label for="cat'+i+'">'+esc(cat.label)+'</label><select id="cat'+i+'" required><option value="">Select…</option>'+cat.options.map(o=>'<option '+(state.cats?.[i]===o?'selected ':'')+'value="'+esc(o)+'">'+esc(o)+'</option>').join('')+'</select></div>').join('');
 return '<form id="caseForm"><p class="eyebrow">Six detective reports</p><h2>Collect evidence stamps</h2><p>Each detective must bring both findings and a report stamp. Discuss the evidence aloud and enter the stamps below.</p><div class="proof-grid">'+reportFields+'</div><hr class="separator"><p class="eyebrow">The five adventurers</p><h2>Assemble their letters</h2><p>Each final checkpoint gives one numbered letter. Ask them to line up in numerical order.</p><div class="crew-strip">'+Object.keys(huntTile).map(id=>characterImage(id,'crew-avatar')).join('')+'</div><div class="form-row"><label for="cards">Five-letter word</label><input class="code" id="cards" placeholder="5 letters" autocomplete="off" maxlength="12" value="'+esc(state.cards||'')+'" required></div><hr class="separator"><p class="eyebrow">Your final accusation</p><h2>Solve the Christmas case</h2>'+cats+'<button type="submit" class="full">Submit the team’s investigation</button><p id="caseFeedback" class="feedback" role="status"></p></form>';
}
async function renderChief(d){
 let state=read('chief',{});let order=null,final=null;
 if(state.caseKey&&await sha(state.caseKey)===d.caseCheck){try{order=await decrypt(state.caseKey,d.order);if(state.seal)final=await decrypt(state.caseKey+'|'+norm(state.seal),d.finale)}catch{}}
 if(final){
 mount(hero(d,'Case closed · Chief Detective')+panel('<p class="eyebrow">Congratulations, Caper crew!</p><h2>'+esc(final.title)+'</h2><p class="lead">'+esc(final.story)+'</p><div class="callout"><h3>Final treasure location</h3><p>'+esc(final.clue)+'</p></div>'+photoMarkup(final.photos)+'<p style="margin-top:16px">'+esc(final.extra)+'</p><button class="secondary full" id="readTreasure">🔊 Read the final reveal</button>',true));listen('readTreasure',final.story+' '+final.clue);chime();return
 }
 if(order){
 mount(hero(d,'Investigation solved · Card finale')+panel('<p class="eyebrow">Evidence accepted</p><h2>All hands on deck!</h2><p>'+esc(order.instructions)+'</p><ol class="order">'+order.order.map((n,i)=>'<li><span>'+(i+1)+'</span>'+esc(n)+'</li>').join('')+'</ol><form id="sealForm"><div class="form-row"><label for="seal">The secret phrase (spaces optional)</label><input id="seal" class="code" required autocomplete="off" autocapitalize="characters"></div><button type="submit" class="full">Reveal the Christmas treasure</button><p id="sealFeedback" class="feedback" role="status"></p></form><p class="small">If a card is missing, ask the host for the substitute seal.</p>'));
 $('sealForm').onsubmit=async e=>{e.preventDefault();const s=norm($('seal').value);try{await decrypt(state.caseKey+'|'+s,d.finale);state.seal=s;save('chief',state);if(!read('chief',{}).seal){mount(panel('<p>Your browser could not save progress. Re-enter the case in a browser with local storage enabled.</p>'));return}chime();await renderChief(d)}catch{feedback('sealFeedback','Not quite. Recheck the order of all twelve case seals.')}};return
 }
 mount(hero(d,'Chief Detective · Master dossier')+panel('<p class="eyebrow">Case briefing</p><h2>'+esc(d.case)+'</h2><p>Build your case by comparing two findings from each detective. The adventurers bring missing field evidence, not just letters. Eliminate possibilities until only one courier, marker and staging room remain. Then assemble the original cards to unlock the final delivery.</p><button class="secondary full" id="readChief">🔊 Read the briefing</button>',true)+panel(chiefForm(d,state))+panel('<p class="small">The seven detectives are your team. Keep all the Christmas cards close and ask the host for help if a participant is missing. Phone data is local; stamps and letters are exchanged in person.</p>'));
 listen('readChief',d.intro+' Build your case by comparing two findings from each detective. The adventurers bring missing field evidence, not just letters. Eliminate possibilities until only one courier, marker and staging room remain. Then assemble the original cards to unlock the final delivery.');
 const form=$('caseForm');
 const capture=()=>{state={stamps:d.reportNames.map((_,i)=>$('stamp'+i).value),cats:d.categories.map((_,i)=>$('cat'+i).value),cards:$('cards').value};save('chief',state);return state};
 form.addEventListener('input',capture);
 form.onsubmit=async e=>{e.preventDefault();const s=capture();const stamps=s.stamps.map(norm);const matches=await Promise.all(stamps.map(async (v,i)=>await sha(v)===d.reportChecks[i]));const wrong=matches.findIndex(v=>!v);if(wrong>=0){feedback('caseFeedback','Report stamp does not match: '+d.reportNames[wrong]+'. Ask that detective to double-check it.');return}if(await sha(norm(s.cards))!==d.cardsCheck){feedback('caseFeedback','The adventurers’ letters are not in the right order. Recheck their numbered letters.');return}const caseKey=[...s.cats.map(norm),...stamps,norm(s.cards)].join('|');if(await sha(caseKey)!==d.caseCheck){feedback('caseFeedback','The reports and letters are correct, but one or more deductions are wrong. Compare both clues from each detective and try again.');return}state.caseKey=caseKey;save('chief',state);if(!read('chief',{}).caseKey){feedback('caseFeedback','Your browser could not save progress. Open this QR in your regular browser.');return}chime();await renderChief(d);window.scrollTo(0,0)};
}
function renderSolo(d){
 let state=read('solo:'+d.id,{index:0,log:[]});if(!Number.isInteger(state.index)||!d.scenes[state.index])state={index:0,log:[]};
 if(d.id==='green-compass')state.log=state.log.map(v=>/first letters|each checklist entry starts|first step is the start of the code|beginnings of the lines/i.test(v)?'You study the mysterious clue again.':v);
 const sc=d.scenes[state.index];setTrack(d,state.log.length+1);const tile=[0,1,2,3,4,5,6,8,8,8,7,6][state.index];const sheet=d.id==='green-compass'?'trail':'mischief';const finished=!sc.choices.length;
 mount(hero(d,d.call+' · Take-home adventure','<p class="stepnote">Story panel '+(state.log.length+1)+'</p>')+panel('<p class="eyebrow">'+(sc.choices.length?'Choose your path':'Your ending')+'</p><h2>'+esc(sc.title)+'</h2>'+sceneArt(finished&&d.id==='green-compass'?'hunt':sheet,finished?8:d.id==='case-08'&&state.index===7?5:tile,sc.title+' – Christmas story illustration','story-illustration')+'<p class="lead">'+esc(sc.body)+'</p><button class="secondary full" id="readScene">🔊 Read this scene</button>',true)+(state.log.length?panel('<p class="small">Last choice</p><p>'+esc(state.log.at(-1))+'</p>'):'')+panel(sc.choices.length?'<h3>What do you do?</h3>'+sc.choices.map((c,i)=>'<button class="choice" data-choice="'+i+'">'+esc(c.label)+'</button>').join(''):'<h3>Happy Christmas!</h3><p>You can play again to discover a different ending.</p><button id="restart" class="full">Start again</button>')+(finished?cryptexHelpMarkup(d):'')+'<p class="small">This side mission unfolds alongside the family investigation. You can finish it independently.</p>');bindCryptexHelp(d);
 listen('readScene',sc.title+'. '+sc.body+(sc.choices.length?' Your choices are: '+sc.choices.map(c=>c.label).join('. ')+'.':''));
 document.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{const c=sc.choices[Number(b.dataset.choice)];state={index:c.next,log:[...state.log,c.effect]};save('solo:'+d.id,state);chime();renderSolo(d);window.scrollTo(0,0)});
 if($('restart'))$('restart').onclick=()=>{save('solo:'+d.id,{index:0,log:[]});renderSolo(d);window.scrollTo(0,0)};
}
function renderWelcome(d){mount(hero(d,'Guest adventure')+panel('<h2>Your bonus riddle</h2><p>'+esc(d.riddle)+'</p>'+d.choices.map((c,i)=>'<button class="choice" data-welcome="'+i+'">'+esc(c)+'</button>').join('')+'<p id="welcomeFeedback" class="feedback"></p>'));document.querySelectorAll('[data-welcome]').forEach(b=>b.onclick=()=>{if(d.choices[+b.dataset.welcome]===d.correct){feedback('welcomeFeedback',d.ending,true);chime()}else feedback('welcomeFeedback','Not quite! Give it another try.')})}
(async()=>{
 if(!window.crypto?.subtle){invalidPage('Open the QR in a modern browser using HTTPS.');return}
 const token=new URLSearchParams(location.search).get('p');
 if(!token){mount(hero({title:'The Great Gress Christmas Caper',mark:'🎄',intro:'The Christmas delivery list has gone missing. Adventurers and detectives, your mission begins with the QR code inside your own card.'},'A family Christmas mystery')+panel('<h2>Ready to investigate?</h2><p>Use your phone’s camera to scan your card. Every adventurer follows a different route. Detectives open personalized dossiers and help the Caper Crew solve the case.</p><div class="notice">Keep your printed card. You will need it at the finale.</div>'+CaperCamera.scannerMarkup('Scan my Christmas card')));return}
 try{const d=await getPayload(token);cameraPage=d;theme(d);if(d.kind==='hunt')renderHunt(d,token);else if(d.kind==='adult')renderAdult(d,token);else if(d.kind==='chief')await renderChief(d);else if(d.kind==='solo')renderSolo(d);else if(d.kind==='welcome')renderWelcome(d);else invalidPage('This code is not recognized.')}catch(e){console.error(e);invalidPage('This case file could not be opened. Check the QR link and internet connection.')}
})();

