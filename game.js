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
function syncAudio(){audio.textContent=sound?'Sound on':'Sound off';audio.setAttribute('aria-pressed',String(sound))}
audio.addEventListener('click',()=>{sound=!sound;save('sound',sound);syncAudio();if(sound)chime()});syncAudio();
function chime(){if(!sound)return;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=new C();[523,659,784].forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+i*.09;o.frequency.value=f;o.type='sine';g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.14,t+.025);g.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+.27)});setTimeout(()=>c.close(),750)}catch{}}
function speak(message){if(!('speechSynthesis' in window))return false;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(message);u.lang='en-US';u.rate=.9;speechSynthesis.speak(u);return true}catch{return false}}
function listen(id,message){const b=$(id);if(!b)return;if(!('speechSynthesis'in window)){b.hidden=true;return}b.onclick=()=>{if(!speak(message)){b.textContent='Audio unavailable on this phone'}}}
const panel=(inner,light=false)=>'<section class="paper'+(light?' light':'')+'">'+inner+'</section>';
const hero=(d,sub,extra='')=>'<section class="hero"><div class="icon" aria-hidden="true">'+esc(d.mark||'✦')+'</div><p class="eyebrow">'+esc(sub)+'</p><h1>'+esc(d.title)+'</h1>'+(d.intro?'<p class="subtitle">'+esc(d.intro)+'</p>':'')+extra+'</section>';
const feedback=(id,msg,ok=false)=>{const e=$(id);if(e){e.textContent=msg;e.classList.toggle('success',ok)}};
function mount(html){app.innerHTML=html;app.setAttribute('aria-busy','false')}
function theme(d){document.body.dataset.theme=d.theme||'gold';document.documentElement.style.setProperty('--accent',d['#']||'#d8b77a')}
function codeBox(label,val){return '<div class="codebox"><small>'+esc(label)+'</small><strong>'+esc(val)+'</strong></div>'}
function photoMarkup(photos){return '<div class="photo-grid">'+photos.map((p,i)=>'<figure class="photo"><a href="'+esc(p)+'" target="_blank" rel="noopener"><img src="'+esc(p)+'" alt="'+(i?'Wider view of the clue area':'Clue object close-up')+'" loading="lazy"></a><figcaption>'+(i?'Wider view':'Tap the picture to enlarge')+'</figcaption></figure>').join('')+'</div>'}
function invalidPage(reason){mount(hero({title:'A mystery link',mark:'?',intro:'This QR does not open a playable case file.'},'Christmas Caper')+panel('<p>'+esc(reason)+'</p><div class="notice">Scan the QR printed inside your own Christmas card, or your next matching hidden code. If the problem persists, ask the host.</div>'))}
function renderHunt(d,token){
 const progress=Array.from({length:6},(_,i)=>'<span class="'+(i+1===d.step?'current':(i+1<d.step?'done':''))+'" aria-label="Checkpoint '+(i+1)+(i+1===d.step?' current':'')+'">'+(i+1<d.step?'✓':i+1)+'</span>').join('');
 const highest=read('hunt:'+d.id,{step:0,token:null});if(d.step>=highest.step)save('hunt:'+d.id,{step:d.step,token});
 const head=hero(d,d.call+' · Checkpoint '+d.step+' of 6','<div class="steps">'+progress+'</div><p class="stepnote">'+esc(d.stage)+'</p>');
 if(d.final){
   const cryptex=d.id==='red-belt'?'<div class="notice">Your belt is won. A six-letter lock still stands between you and the prize. The secret has been in your hands since the first bell. Read your card carefully, especially how each of the six entries begins.</div>':'';
   mount(head+panel('<p class="eyebrow">Adventure complete</p><h2>'+esc(d.stage)+'</h2><p>'+esc(d.message)+'</p><div class="finalletter"><small>Finale letter '+d.final.number+' of 5</small><strong>'+esc(d.final.letter)+'</strong></div><p class="small">Tell Chief Detective Santa your numbered letter. Keep your printed card for the shared finale.</p>'+cryptex+'<button class="secondary full" id="readFinal">🔊 Read my finale</button>'));
   listen('readFinal',d.message+' Your letter number '+d.final.number+' is '+d.final.letter);chime();return;
 }
 const gate=d.gate;
 const unlocked=gate?read('gate:'+token,false):true;
 const gateHTML=gate&&!unlocked?panel('<p class="eyebrow">'+(gate.mode==='exchange'?'Evidence exchange':'Holiday helper')+'</p><h2>Find '+esc(gate.role)+'</h2><p>'+(gate.mode==='exchange'?'Show this evidence code to the detective. They must enter it in their dossier. Ask them for your return code to continue.':'Ask this detective to help you with a quick holiday challenge. They have your magic code!')+'</p>'+(gate.code?codeBox('Your evidence code',gate.code):'')+'<form id="gateForm"><div class="form-row"><label for="gateCode">'+(gate.mode==='exchange'?'Return code':'Helper code')+'</label><input id="gateCode" class="code" autocomplete="off" autocapitalize="characters" spellcheck="false" required></div><button class="full" type="submit">Unlock my next clue</button><p class="feedback" id="gateFeedback" role="status"></p></form><p class="small">If a helper is unavailable, ask the host for the recovery code.</p>'):'';
 const clueHTML=panel('<p class="eyebrow">Your next hiding place</p><h2>Checkpoint '+d.next+'</h2><p class="lead">'+esc(d.clue)+'</p><div class="tag">'+esc(d.mark)+' '+esc(d.color)+' · '+esc(d.symbol)+'</div><div class="controls"><button id="readClue" class="secondary">🔊 Read clue</button></div>'+(d.easy?'<p class="hint small">'+esc(d.hint)+'</p>'+photoMarkup(d.photos):'<details><summary>Need a photo hint?</summary><p>'+esc(d.hint)+'</p>'+photoMarkup(d.photos)+'</details>')+'<p class="small" style="margin-top:17px">Find and scan the matching '+esc(d.color.toLowerCase())+' code marked '+d.next+'. Leave it in place. Walk, do not run.</p>',true);
 mount(head+gateHTML+(unlocked?clueHTML:'')+panel('<h3>Quest reminder</h3><p class="small">Scan only your color and symbol. If you accidentally scan someone else’s, return to your own QR. Ask the host if you get stuck.</p>'));
 if(unlocked)listen('readClue',d.clue+' '+(d.easy?d.hint:'')+' Find checkpoint '+d.next+'.');
 if(gate&&!unlocked){$('gateForm').onsubmit=async e=>{e.preventDefault();const h=await sha(norm($('gateCode').value));if(h===gate.check||h===gate.recovery){save('gate:'+token,true);chime();renderHunt(d,token);$('readClue')?.scrollIntoView({behavior:'smooth',block:'center'})}else feedback('gateFeedback','That code did not match. Ask your detective or the host to read it again.')}}
 // A newer scan is a physical proof, not a browser session lock: adult-assisted phones may change.
}
function renderAdult(d,token){
 const stored=read('adult:'+d.id,null);
 const helperHTML=d.helper?panel('<p class="eyebrow">Master Builder helper duty</p><h2>A junior investigator needs you</h2><p>'+esc(d.helper.prompt)+'</p>'+(d.helper.code?codeBox('Helper code',d.helper.code):'<p class="small">Use the evidence exchange below to reveal the return code.</p>')):'';
 const unlocked=stored?panel('<p class="eyebrow">Report unlocked</p><h2>New evidence recovered</h2><p class="lead">'+esc(stored.bonus)+'</p>'+codeBox('Return code for adventurer',stored.return)+codeBox('Report stamp for Chief Detective',stored.stamp)+'<p>'+esc(stored.instruction)+'</p><button class="secondary full" id="readEvidence">🔊 Read both findings</button>'):'';
 const exchangeHTML=!stored?panel('<p class="eyebrow">Awaiting field report</p><h2>Meet the '+esc(d.from)+' adventurer</h2><p>They will arrive with a six-character evidence code. Enter it here and share the return code with them. Your second clue and report stamp will unlock.</p><form id="adultForm"><div class="form-row"><label for="evidence">Evidence code</label><input id="evidence" class="code" required autocomplete="off" autocapitalize="characters" spellcheck="false"></div><button type="submit" class="full">Open field report</button><p id="adultFeedback" class="feedback" role="status"></p></form>'):'';
 mount(hero(d,d.role+' · Detective dossier')+panel('<p class="eyebrow">Confidential initial report</p><h2>Evidence statement 1</h2><p class="lead">'+esc(d.initial)+'</p><button class="secondary full" id="readInitial">🔊 Read report</button><p class="small" style="margin-top:12px">Share this with Chief Detective Santa, but wait for your matching adventurer to unlock the second statement.</p>',true)+helperHTML+exchangeHTML+unlocked+panel('<p class="small">Keep your physical Christmas card. The final investigation needs its unnumbered CASE SEAL.</p>'));
 listen('readInitial',d.intro+' '+d.initial);
 if(stored)listen('readEvidence',d.initial+' '+stored.bonus);
 else $('adultForm').onsubmit=async e=>{e.preventDefault();try{const r=await decrypt(norm($('evidence').value),d.exchange);save('adult:'+d.id,r);chime();renderAdult(d,token);$('readEvidence')?.scrollIntoView({behavior:'smooth',block:'center'})}catch{feedback('adultFeedback','No matching report. Double-check the adventurer’s code.')}};}
function chiefForm(d,state){
 const reportFields=d.reportNames.map((n,i)=>'<div class="form-row"><label for="stamp'+i+'">'+esc(n)+'</label><input class="code" id="stamp'+i+'" value="'+esc(state.stamps?.[i]||'')+'" placeholder="6 characters" inputmode="text" autocapitalize="characters" autocomplete="off" spellcheck="false" required></div>').join('');
 const cats=d.categories.map((cat,i)=>'<div class="form-row"><label for="cat'+i+'">'+esc(cat.label)+'</label><select id="cat'+i+'" required><option value="">Select…</option>'+cat.options.map(o=>'<option '+(state.cats?.[i]===o?'selected ':'')+'value="'+esc(o)+'">'+esc(o)+'</option>').join('')+'</select></div>').join('');
 return '<form id="caseForm"><p class="eyebrow">Six detective reports</p><h2>Collect evidence stamps</h2><p>Each detective must bring both findings and a report stamp. Discuss the evidence aloud and enter the stamps below.</p><div class="proof-grid">'+reportFields+'</div><hr class="separator"><p class="eyebrow">The five adventurers</p><h2>Assemble their letters</h2><p>Each final checkpoint gives one numbered letter. Ask them to line up in numerical order.</p><div class="form-row"><label for="cards">Five-letter word</label><input class="code" id="cards" placeholder="5 letters" autocomplete="off" maxlength="12" value="'+esc(state.cards||'')+'" required></div><hr class="separator"><p class="eyebrow">Your final accusation</p><h2>Solve the Christmas case</h2>'+cats+'<button type="submit" class="full">Submit the team’s investigation</button><p id="caseFeedback" class="feedback" role="status"></p></form>';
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
 mount(hero(d,'Chief Detective · Master dossier')+panel('<p class="eyebrow">Case briefing</p><h2>'+esc(d.case)+'</h2><p>The Christmas delivery list was moved during rehearsals. Identify the fictional holiday courier, the object used to mark the list, and the staging room. The missing presents will be revealed only after the entire Caper Crew completes the investigation.</p><button class="secondary full" id="readChief">🔊 Read the briefing</button>',true)+panel(chiefForm(d,state))+panel('<p class="small">The seven detectives are your team. Keep all the Christmas cards close and ask the host for help if a participant is missing. Phone data is local; stamps and letters are exchanged in person.</p>'));
 listen('readChief',d.intro+' Identify the courier, the marker and the staging room.');
 const form=$('caseForm');
 const capture=()=>{state={stamps:d.reportNames.map((_,i)=>$('stamp'+i).value),cats:d.categories.map((_,i)=>$('cat'+i).value),cards:$('cards').value};save('chief',state);return state};
 form.addEventListener('input',capture);
 form.onsubmit=async e=>{e.preventDefault();const s=capture();const stamps=s.stamps.map(norm);const matches=await Promise.all(stamps.map(async (v,i)=>await sha(v)===d.reportChecks[i]));const wrong=matches.findIndex(v=>!v);if(wrong>=0){feedback('caseFeedback','Report stamp does not match: '+d.reportNames[wrong]+'. Ask that detective to double-check it.');return}if(await sha(norm(s.cards))!==d.cardsCheck){feedback('caseFeedback','The adventurers’ letters are not in the right order. Recheck their numbered letters.');return}const caseKey=[...s.cats.map(norm),...stamps,norm(s.cards)].join('|');if(await sha(caseKey)!==d.caseCheck){feedback('caseFeedback','The reports and letters are correct, but one or more deductions are wrong. Compare both clues from each detective and try again.');return}state.caseKey=caseKey;save('chief',state);if(!read('chief',{}).caseKey){feedback('caseFeedback','Your browser could not save progress. Open this QR in your regular browser.');return}chime();await renderChief(d);window.scrollTo(0,0)};
}
function renderSolo(d){
 let state=read('solo:'+d.id,{index:0,log:[]});if(!Number.isInteger(state.index)||!d.scenes[state.index])state={index:0,log:[]};
 const sc=d.scenes[state.index];
 mount(hero(d,d.call+' · Take-home adventure','<p class="stepnote">Story panel '+(state.log.length+1)+'</p>')+panel('<p class="eyebrow">'+(sc.choices.length?'Choose your path':'Your ending')+'</p><h2>'+esc(sc.title)+'</h2><p class="lead">'+esc(sc.body)+'</p><button class="secondary full" id="readScene">🔊 Read this scene</button>',true)+(state.log.length?panel('<p class="small">Last choice</p><p>'+esc(state.log.at(-1))+'</p>'):'')+panel(sc.choices.length?'<h3>What do you do?</h3>'+sc.choices.map((c,i)=>'<button class="choice" data-choice="'+i+'">'+esc(c.label)+'</button>').join(''):'<h3>Happy Christmas!</h3><p>You can play again to discover a different ending.</p><button id="restart" class="full">Start again</button>')+'<p class="small">Your story is independent from the in-house investigation.</p>');
 listen('readScene',sc.title+'. '+sc.body);
 document.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{const c=sc.choices[Number(b.dataset.choice)];state={index:c.next,log:[...state.log,c.effect]};save('solo:'+d.id,state);chime();renderSolo(d);window.scrollTo(0,0)});
 if($('restart'))$('restart').onclick=()=>{save('solo:'+d.id,{index:0,log:[]});renderSolo(d);window.scrollTo(0,0)};
}
function renderWelcome(d){mount(hero(d,'Guest adventure')+panel('<h2>Your bonus riddle</h2><p>'+esc(d.riddle)+'</p>'+d.choices.map((c,i)=>'<button class="choice" data-welcome="'+i+'">'+esc(c)+'</button>').join('')+'<p id="welcomeFeedback" class="feedback"></p>'));document.querySelectorAll('[data-welcome]').forEach(b=>b.onclick=()=>{if(d.choices[+b.dataset.welcome]===d.correct){feedback('welcomeFeedback',d.ending,true);chime()}else feedback('welcomeFeedback','Not quite! Give it another try.')})}
(async()=>{
 if(!window.crypto?.subtle){invalidPage('Open the QR in a modern browser using HTTPS.');return}
 const token=new URLSearchParams(location.search).get('p');
 if(!token){mount(hero({title:'The Great Gress Christmas Caper',mark:'🎄',intro:'The Christmas delivery list has gone missing. Adventurers and detectives, your mission begins with the QR code inside your own card.'},'A family Christmas mystery')+panel('<h2>Ready to investigate?</h2><p>Use your phone’s camera to scan your card. Every adventurer follows a different route. Detectives open personalized dossiers and help the Caper Crew solve the case.</p><div class="notice">Keep your printed card. You will need it at the finale.</div>'));return}
 try{const d=await getPayload(token);theme(d);if(d.kind==='hunt')renderHunt(d,token);else if(d.kind==='adult')renderAdult(d,token);else if(d.kind==='chief')await renderChief(d);else if(d.kind==='solo')renderSolo(d);else if(d.kind==='welcome')renderWelcome(d);else invalidPage('This code is not recognized.')}catch(e){console.error(e);invalidPage('This case file could not be opened. Check the QR link and internet connection.')}
})();
