(function(root){
const norm=x=>String(x||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const aliases={PREVENTIVE:['PREVENTATIVE','PREVENTIVEMAINTENANCE'],ROUND:['CIRCLE'],COUNTERTOP:['COUNTER'],WIZARDOFOZ:['THEWIZARDOFOZ']};
const make=team=>({team,step:0,scanned:false,exchange:false,final:false,release:0});
const route=(d,t)=>d.checkpoints.filter(c=>c.team===t).sort((a,b)=>a.reservedStep-b.reservedStep);
const findEntry=(d,x)=>d.players.find(p=>p.entryToken===x||norm(p.fallback)===norm(x));
const findTag=(d,x)=>d.checkpoints.find(c=>c.token===x||norm(c.fallback)===norm(x));
function scan(d,s,x){let c=findTag(d,x),want=route(d,s.team)[s.step];if(!c)return 'Unknown field tag.';if(c.team!==s.team)return 'That tag belongs to another crew.';if(!want||c.id!==want.id)return c.reservedStep<=s.step?'Already recovered.':'That is not your next checkpoint.';if(s.step===d.exchangeAt&&!s.exchange)return 'Complete the crew exchange first.';if(s.scanned)return 'Already scanned. Complete the challenge below.';s.scanned=true;return 'Field tag authenticated.'}
function answer(d,s,x){let c=route(d,s.team)[s.step];if(!s.scanned||!c)return false;let a=norm(c.puzzle.answer);if(norm(x)!==a&&!(aliases[a]||[]).includes(norm(x)))return false;s.step++;s.scanned=false;return true}
function exchange(d,s,x){if(s.step!==d.exchangeAt)return false;const other=d.teams.find(t=>t.id!==s.team&&norm(t.callsign)===norm(x));if(!other&&norm(x)!=='CONTROL')return false;s.exchange=true;return true}
function finale(d,s,cores,phrase){if(s.step!==route(d,s.team).length||norm(phrase)!=='YOUCANGOHOME'||norm(cores)!==d.teams.map(t=>t.coreCode).join(''))return false;s.final=true;return true}
function releaseAt(s,x,now){if(!s.final||!/^\d{6}$/.test(x))return false;const a=new Date(now);let h=+x.slice(0,2),m=+x.slice(2,4),sec=+x.slice(4,6);if(h>23||m>59||sec>59)return false;const t=new Date(a);t.setHours(h,m,sec,0);if(t.getTime()<now-2000||t.getTime()>now+300000)return false;s.release=t.getTime();return true}
root.SNEngine={norm,make,route,findEntry,findTag,scan,answer,exchange,finale,releaseAt};
})(globalThis);
