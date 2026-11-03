/* iSense Curator · intake prototype (UI VII final, MGB v3 questions).
 * Vanilla JS, no build step, no network, no storage: answers live in memory and clear on reload.
 * Animations: js/animations.js (Lottie, played by vendor/lottie_light.min.js).
 */
(function(){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap=s=>s?s.charAt(0).toUpperCase()+s.slice(1):s;
const joinNice=a=>a.length<=1?(a[0]||''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
const ICON={
  arrow:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  check:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>',
  checkNavy:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="color:var(--navy)"><path d="M5 12l5 5 9-10"/></svg>',
  warn:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l9 16H3L12 3z"/><path d="M12 10v4M12 17v.5" stroke-linecap="round"/></svg>',
  info:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" style="color:var(--navy)"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5" stroke-linecap="round"/></svg>',
  speaker:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7" stroke-linecap="round"/></svg>',
  lock:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" style="color:var(--navy)"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>',
  dash:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 12h12"/></svg>',
  fam:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M14.5 14.2c3 0 5.5 1.8 5.5 4.8"/></svg>',
  nat:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 18c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0M3 13c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0"/><circle cx="17" cy="6" r="2.5"/></svg>',
  pet:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="6" cy="10" r="2"/><circle cx="10" cy="6" r="2"/><circle cx="14" cy="6" r="2"/><circle cx="18" cy="10" r="2"/><path d="M8 17c0-2.5 1.8-4.5 4-4.5s4 2 4 4.5c0 1.4-1 2.5-2.5 2.5h-3C9 19.5 8 18.4 8 17z"/></svg>',
  vid:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/></svg>'
};
const LOGO='<svg viewBox="0 0 256 256" role="img" aria-label="Mass General Brigham" xmlns="http://www.w3.org/2000/svg"><rect width="256" height="256" fill="#019CA5"/><g fill="#FFFFFF"><path d="M76.7829 104.451H58V135.966V164.518H76.7829V104.451Z"/><path d="M98.3463 104.451V135.966V164.518H117.129V104.451H98.3463Z"/><path d="M138.709 104.451V135.966V164.518H157.492V104.451H138.709Z"/><path d="M58 93.1962H127.927H197.855V76.2808H58V93.1962Z"/><path d="M127.927 30L58 53.0491V70.5206L127.927 47.4715L197.855 70.5206V53.0491L127.927 30Z"/><path d="M197.855 163.182C197.481 164.194 190.7 175.765 146.055 175.765H109.8C64.0009 176.113 58.8715 182.006 58 182.637V199.926C58.8715 199.295 64.0009 193.402 109.8 193.053H146.055C190.7 193.053 197.481 181.483 197.855 180.471V163.182Z"/><path d="M197.855 191.999C197.481 193.012 190.7 204.582 146.055 204.582H109.8C64.0009 204.931 58.8715 210.824 58 211.455V228.743C58.8715 228.113 64.0009 222.22 109.8 221.871H146.055C190.7 221.871 197.481 210.301 197.855 209.288V191.999Z"/><path d="M179.056 104.451V161.431C194.46 157.928 197.589 152.525 197.838 151.844V104.451H179.056Z"/></g></svg>';

/* ---------- Content (MGB v3, Oct 16; wording refined on Q4, Q6, Q9) ---------- */
const Q={
 q1:{n:1,rail:'Name',sense:'Connection',text:'What name would you like us to call you?',
   blocks:[{t:'name'},{t:'chips',k:'style',label:'Optional specification',opts:['Mr. / Mrs. / Ms. + first name','First name','Nickname'],single:true}],
   cards:[['Nurse note','Use this name for the rest of the intake. Every nurse on every shift sees it first.']]},
 q2:{n:2,rail:'Aids and dentures',sense:'Sight · Sound · Taste',size:'m',text:'Do you use glasses, hearing aids or dentures? Are they here with you, and do they work?',
   blocks:[{t:'seg'},{t:'chips',k:'needs',label:'What’s needed',opts:['Ask family to bring','Charger','Hearing aid batteries','Sound amplifier','Reading glasses','Magnifier']},{t:'chips',k:'texture',label:'No dentures or missing teeth · food they prefer',opts:['Soft','Easy to chew','Blended','No preference'],single:true}],
   cards:[]},
 q3:{n:3,rail:'About you',sense:'Connection',text:'What should the people caring for you know about you?',prompt:'What have you done that you’re proud of?',
   blocks:[{t:'chips',k:'themes',label:'What they talked about',opts:['Family','Work they did','Helping others','Faith','Sense of humor','Something they make or fix']},{t:'note'}],
   cards:[['If a caregiver is here','“And what would you say about them?”','Only if the patient is willing. A kindness, not a field. Nothing is recorded.']]},
 q4:{n:4,rail:'Rest at night',sense:'Sound · Sight',size:'s',text:'Quiet at night matters to all of us, and nights here can be noisy and bright. We have earplugs, an eye mask and headphones for you. Would anything else help you rest, like keeping the door closed or the light dimmed?',
   blocks:[{t:'kit'},{t:'chips',k:'else',label:'Anything else',opts:['Door closed','Door open','Light dimmed','Small light on','Nothing else']}],
   cards:[]},
 q5:{n:5,rail:'What helps you settle',sense:'Touch',size:'m',text:'When you can’t settle at home, what helps: a blanket, something soft, something to hold or do with your hands?',
   blocks:[{t:'groups',rows:[{k:'hold',label:'To hold',opts:['Blanket','Something soft','Pillow','Something to squeeze']},{k:'hands',label:'Hands busy',opts:['Yarn','Puzzles','Folding','Sorting']},{k:'pet',label:'A pet',opts:['Dog','Cat','Other pet']}]},{t:'referral'}],
   cards:[]},
 q6:{n:6,rail:'What you listen to',sense:'Sound',text:'What do you like to listen to?',prompt:'Music from a good time? The radio? A show with the sound on?',
   blocks:[{t:'groups',rows:[{k:'what',label:'What',opts:['Music','Radio','News or talk','A show','Hymns','Nature sounds']},{k:'era',label:'Music from',opts:['1940s–50s','1960s','1970s','1980s','1990s on'],single:true},{k:'lang',label:'Language',opts:['English','Spanish','Portuguese','Other'],single:true},{k:'plays',label:'Plays it on',opts:['Radio','Phone','TV','Headphones OK']}]}],
   cards:[]},
 q7:{n:7,rail:'A smell of home',sense:'Smell',text:'Is there a smell that means home to you, or would you rather no scents at all?',prompt:'Coffee, baking, a garden, the sea?',
   blocks:[{t:'groups',rows:[{k:'home',label:'Means home',opts:['Coffee','Baking','A garden','The sea','Other']},{k:'avoid',label:'Avoid',opts:['No scents at all','A smell that upsets them'],avoid:true}]},{t:'upset'}],
   cards:[]},
 q8:{n:8,rail:'Food or drink',sense:'Taste',isNew:true,text:'When you’re able to eat, is there a food or drink you’d look forward to?',
   blocks:[{t:'groups',rows:[{k:'drink',label:'Drink',opts:['Tea','Decaf coffee','Juice','Ginger ale','Hot chocolate']},{k:'food',label:'Food',opts:['Toast','Soup','Ice cream','Crackers','Something sweet']}]}],
   cards:[]},
 q9:{n:9,rail:'Comfort on a hard night',sense:'Sight · Connection',size:'m',text:'Who or what would comfort you on a hard night: someone’s photo or voice, a pet, or a place you love to picture?',
   blocks:[{t:'chips',k:'named',label:'What they named',opts:['Family member','A friend','A pet','Water or the sea','A garden','Faith']},{t:'tiles'}],
   cards:[]},
 q10:{n:10,rail:'Morning and night',sense:'Routine',text:'How do you usually start your morning, and how do you wind down at night?',prompt:'Coffee and the news? Tea, a show, prayer?',
   blocks:[{t:'routine'}],
   cards:[['Why two lines','Day and night shifts each get one routine they can repeat.'],['September · 35 intakes','15 watch TV. 7 read. 5 have tea or coffee. 3 pray.']]}
};
const QIDS=Object.keys(Q);
const ORDER=['setup','opening',...QIDS,'close','summary'];
const STEP_META={setup:['Before you start','Nurse only'],opening:['Opening','Consent to continue'],close:['Close and debrief','Nurse only'],summary:['Get to know me','Summary sheet']};
const AIDS=[['glasses','Glasses'],['hearing','Hearing aids'],['dentures','Dentures']];
const AID_OPTS=['Works','Needs help','Not here','Don’t use'];
const KIT=[['earplugs','Earplugs'],['mask','Eye mask'],['headphones','Headphones']];
const HANDS={Folding:'Washcloths to fold',Yarn:'Yarn',Puzzles:'Puzzle',Sorting:'Sorting set'};
const TILES=[['Family & friends','fam','Photos family adds. Wiped at discharge.'],['Nature scenes','nat','Water, gardens, woods'],['Pets','pet','Dogs, cats, birds'],['Video call','vid','Family calls in']];
const MORNING=['Coffee','Tea','The news','Prayer','Reading','A walk'];
const NIGHT=['TV','Tea','Radio','Prayer','Reading','Early to bed'];
const CHART=['Age','Admission date · intake within 72 h','Admission source (ICU, ED, PACU, direct, transfer)','Sedation or anesthesia this admission'];
const PLACES=['Dorchester','Boston','Brookline','Cambridge','Somerville','Quincy','Roxbury','Mattapan','Charlestown','Chelsea','Revere','Everett','Malden','Medford','Newton','Waltham','Lynn','Salem','Worcester','Lowell','Lawrence','Brockton','Framingham','Jamaica Plain','South Boston','Southie','East Boston','Hyde Park','Allston','Brighton','Milton','Dedham','Braintree','Weymouth','Arlington','Watertown','Belmont','Lexington','Natick','Needham','Wellesley','Somerset','Fall River','New Bedford','Providence','Cape Cod'];
const ALLOW=new Set(['I','Mom','Dad','Grandma','Grandpa','God','Navy','Army','Marines','Air','Force','Coast','Guard','English','Spanish','Portuguese','Irish','Italian','Catholic','Jewish','Christian','Muslim','Christmas','Easter','Sunday','Saturday','Red','Sox','Patriots','Celtics','Bruins','Mass','Bible','Lord','OK','TV','MBTA','T']);

/* ---------- State ---------- */
let S;
function fresh(){return {seen:new Set(),screen:'setup',visited:new Set(['setup']),chart:[false,false,false,false],part:'patient',who:'Patient',interp:'Not needed',consent:'yes',reason:'',a:{},skipped:new Set(),t:{start:null,end:null},fb:'',confirmWipe:false};}
S=fresh();
const A=q=>(S.a[q]=S.a[q]||{});
const val=(q,k)=>(S.a[q]||{})[k];
const arr=(q,k)=>{const v=val(q,k);return Array.isArray(v)?v:(v?[v]:[]);};
function answered(q){const o=S.a[q];if(!o)return false;return Object.entries(o).some(([k,v])=>{if(k==='diet')return false;if(k==='kit')return Object.values(v).some(x=>x==='needed');if(Array.isArray(v))return v.length>0;if(typeof v==='string')return v.trim().length>0;return !!v;});}
function kitState(k){return (val('q4','kit')||{})[k]||'given';}

/* ---------- Privacy scan for typed notes ---------- */
function findFlags(s){
  const out=[];const seen=new Set();
  for(const p of PLACES){const re=new RegExp('\\b'+p.replace(/ /g,'\\s+')+'\\b','i');const m=s.match(re);if(m&&!seen.has(m[0].toLowerCase())){seen.add(m[0].toLowerCase());out.push({w:m[0],kind:'place'});}}
  (s.match(/\b\d+\s+[A-Z][a-z]+(\s+[A-Z][a-z]+)?\s+(Street|St|Avenue|Ave|Road|Rd|Lane|Ln|Drive|Dr|Way|Court|Ct)\b\.?/g)||[]).forEach(x=>{if(!seen.has(x.toLowerCase())){seen.add(x.toLowerCase());out.push({w:x,kind:'address'});}});
  const re=/[A-Z][a-zA-Z’']+/g;let m;
  while((m=re.exec(s))){const w=m[0];if(ALLOW.has(w)||seen.has(w.toLowerCase()))continue;if(PLACES.some(p=>p.toLowerCase().split(' ').includes(w.toLowerCase())))continue;
    let i=m.index-1;while(i>=0&&/\s/.test(s[i]))i--;const prev=i<0?'':s[i];if(i<0||/[.!?“"(]/.test(prev))continue;
    seen.add(w.toLowerCase());out.push({w,kind:'name'});}
  return out;
}
function maskFlags(s){let t=s;for(const f of findFlags(s)){t=t.split(f.w).join(f.kind==='name'?'[name]':'[place]');}return t;}

/* ---------- Where answers land ---------- */
function missingAids(){const m=AIDS.filter(([k])=>['Not here','Needs help'].includes(val('q2',k))).map(([,l])=>l.toLowerCase());return m.length?joinNice(m):'what’s missing';}
function textureFood(tx){return cap(tx.toLowerCase().replace(/ /g,'-'))+' food';}
function aidsLine(){const parts=[];for(const [k,l] of AIDS){const v=val('q2',k);if(!v||v==='Don’t use')continue;parts.push(l+(v==='Works'?' (here, working)':v==='Needs help'?' (needs help)':' (not here)'));}return parts;}
function playlist(){const era=val('q6','era');const lang=val('q6','lang');return 'iPad playlist'+(era?' · '+era:'')+(lang&&lang!=='English'?' · '+lang:'');}
function morningAuto(){return cap(joinNice(arr('q10','m').map((x,i)=>i?x.toLowerCase():x)));}
function nightAuto(){const n=arr('q10','n').map(x=>x==='Radio'||x==='TV'?'the '+(x==='TV'?'TV':'radio'):x.toLowerCase());return cap(joinNice(n));}
function morning(){const v=val('q10','mLine');return (v!==undefined&&v!==null)?v:morningAuto();}
function night(){const v=val('q10','nLine');return (v!==undefined&&v!==null)?v:nightAuto();}
function lands(q){const L=[];switch(q){
 case 'q1':{const n=(val('q1','name')||'').trim();if(n)L.push(['Sheet header: '+n,'Summary'],['Bed banner on this iPad','Summary']);break;}
 case 'q2':{if(aidsLine().length)L.push(['At home I use','Summary']);for(const n of arr('q2','needs')){if(n==='Ask family to bring')L.push(['Family: bring '+missingAids(),'Summary']);else if(n==='Charger')L.push(['Family: bring the charger','Summary']);else L.push([n,'Cart']);}const tx=val('q2','texture');if(tx&&tx!=='No preference')L.push([textureFood(tx),'Summary']);break;}
 case 'q3':{if(arr('q3','themes').length)L.push(['About me','Summary']);if((val('q3','line')||'').trim())L.push(['Person line','Summary'],['Handoff line','Summary']);break;}
 case 'q4':{for(const [k,l] of KIT)if(kitState(k)==='needed')L.push([l,'Cart']);const e=arr('q4','else').filter(x=>x!=='Nothing else');if(e.length)L.push([e.join(', '),'Summary']);break;}
 case 'q5':{for(const x of arr('q5','hold'))L.push([x,'Cart']);for(const x of arr('q5','hands'))L.push([HANDS[x]||x,'Cart']);if(arr('q5','hold').length||arr('q5','hands').length)L.push(['What helps me settle','Summary']);if(arr('q5','pet').length){L.push(['Has a '+arr('q5','pet').map(p=>p==='Other pet'?'pet':p.toLowerCase()).join(' and a '),'Summary']);if(val('q5','referral')==='added')L.push(['Pet therapy referral','Summary']);}break;}
 case 'q6':{const w=arr('q6','what');if(w.length||val('q6','era'))L.push([playlist(),'Cart']);if(arr('q6','plays').includes('Headphones OK'))L.push(['Headphones','Cart']);if(w.length)L.push(['What I listen to','Summary']);break;}
 case 'q7':{const h=arr('q7','home');if(h.length)L.push(['Approved sample','Cart'],['Bring-from-home card','Cart']);const av=arr('q7','avoid');if(av.includes('No scents at all'))L.push(['All scents','Avoid']);if(av.includes('A smell that upsets them')){const u=(val('q7','upset')||'').trim();L.push([u?cap(u)+' smell':'A smell that upsets them','Avoid']);}if(h.length)L.push(['Smells of home','Summary']);break;}
 case 'q8':{const it=[...arr('q8','drink'),...arr('q8','food')];for(const x of it)L.push([x+' · pantry request','Cart']);if(it.length)L.push(['Favorites','Summary']);break;}
 case 'q9':{const n=arr('q9','named');if(n.includes('Family member')||n.includes('A friend'))L.push(['Photo holder','Cart']);for(const t of arr('q9','tiles'))L.push([t+' on the iPad','Cart']);if(n.length)L.push(['On a hard night','Summary']);if(n.includes('Family member')||n.includes('A friend'))L.push(['Important people','Summary']);break;}
 case 'q10':{if(morning())L.push(['Morning line','Summary']);if(night())L.push(['Night line','Summary']);break;}
}return L;}
function allOf(kind){const out=[];for(const q of QIDS)for(const [t,k] of lands(q))if(k===kind)out.push({t,q});return out;}

/* ---------- Timer ---------- */
const fmt=ms=>{const s=Math.max(0,Math.floor(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
const clock=t=>t?new Date(t).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}):'—';
function elapsed(){if(!S.t.start)return 0;return (S.t.end||Date.now())-S.t.start;}
function tick(){
  const ms=elapsed(),s=ms/1000;
  document.getElementById('b-time').textContent=fmt(ms);
  document.getElementById('b-bar').style.width=Math.min(100,s/300*100)+'%';
  const tm=document.getElementById('b-timer');tm.classList.toggle('warn',s>=270&&s<=300);tm.classList.toggle('over',s>300);
  document.getElementById('b-state').textContent=!S.t.start?'Not started':S.t.end?'Stopped':s>300?'Over target':'Running';
  const live=document.getElementById('live-dur');if(live)live.textContent=fmt(ms);
}
setInterval(tick,1000);

/* ---------- Navigation ---------- */
function go(screen){
  if(screen==='opening'&&S.part==='nottoday'){screen='nottoday';}
  if(QIDS.includes(screen)){if(!S.t.start)S.t.start=Date.now();if(S.t.end)S.t.end=null;}
  if(screen==='close'&&S.t.start&&!S.t.end)S.t.end=Date.now();
  S.screen=screen;S.visited.add(screen);S.confirmWipe=false;
  render(true);
}
function nextOf(s){const i=ORDER.indexOf(s);return ORDER[Math.min(ORDER.length-1,i+1)];}
function prevOf(s){const i=ORDER.indexOf(s);return ORDER[Math.max(0,i-1)];}

/* ---------- Rendering ---------- */
const chip=(q,k,v,on,o={})=>`<button type="button" class="chip${o.avoid?' avoid':''}" aria-pressed="${on}" data-act="chip" data-q="${q}" data-k="${k}" data-v="${esc(v)}"${o.single?' data-single="1"':''} data-fid="c-${q}-${k}-${esc(v)}">${esc(v)}</button>`;
function chipsFor(q,k,opts,o={}){const cur=arr(q,k);return `<div class="chips">${opts.map(v=>chip(q,k,v,cur.includes(v),o)).join('')}</div>`;}
const sec=(label,inner)=>`<div class="sec">${label?`<p class="lbl">${esc(label)}</p>`:''}${inner}</div>`;
function landsCard(q){const L=lands(q);return `<div class="card acard" id="lands"><p class="lbl">Sent to</p>${L.length?L.map(([t,k])=>`<div class="land"><span>${esc(t)}</span><span class="tag t-${k}">${k==='Avoid'?'Avoid list':k}</span></div>`).join(''):`<p class="empty">Nothing yet. Tap what they say and it’s sent here: Summary, Cart or Avoid list.</p>`}</div>`;}
function block(q,b){
  switch(b.t){
  case 'chips':return sec(b.label,chipsFor(q,b.k,b.opts,{single:b.single}));
  case 'groups':return `<div class="groups">${b.rows.map(r=>`<div class="grp"><span>${esc(r.label)}</span>${chipsFor(q,r.k,r.opts,{single:r.single,avoid:r.avoid})}</div>`).join('')}</div>`;
  case 'name':return sec('',`<label class="lbl" for="f-name">Likes to be called</label><input id="f-name" class="field" type="text" autocomplete="off" maxlength="24" placeholder="First name or nickname" value="${esc(val('q1','name')||'')}" data-input="name" style="max-width:420px"><span class="help">First name or nickname only. No last name.</span>`);
  case 'seg':return `<div class="sec">${AIDS.map(([k,l])=>`<div class="seg-row"><span id="seg-${k}">${l}</span><div class="seg" role="radiogroup" aria-labelledby="seg-${k}">${AID_OPTS.map(o=>`<button type="button" role="radio" aria-checked="${val('q2',k)===o}" data-act="seg" data-k="${k}" data-v="${esc(o)}" data-fid="s-${k}-${esc(o)}">${esc(o)}</button>`).join('')}</div></div>`).join('')}</div>`;
  case 'note':{const v=val('q3','line')||'';return sec('',`<label class="lbl" for="f-line">Person line · a few words, optional</label><textarea id="f-line" class="field" rows="3" placeholder="For example: taught third grade for 30 years; loves a good joke" data-input="line">${esc(v)}</textarea><div id="flagbox">${flagHTML(v)}</div>`);}
  case 'kit':return sec('Quiet at night kit · given at admission · tap if one is missing',`<div class="kit">${KIT.map(([k,l])=>{const n=kitState(k)==='needed';return `<button type="button" data-act="kit" data-k="${k}" data-needed="${n}" aria-pressed="${n}" data-fid="k-${k}">${n?`<span style="color:var(--warn-ink)">${ICON.warn}</span>`:ICON.checkNavy}<span class="k"><b>${l}</b><small>${n?'Needed · added to cart':'Given'}</small></span></button>`;}).join('')}</div>`);
  case 'referral':{if(!arr('q5','pet').length)return '';const r=val('q5','referral');
    if(r==='added')return `<div class="info">${ICON.info}<span><b>Pet therapy referral added.</b> It prints on the summary.</span><button type="button" class="btn sm" data-act="referral" data-v="">Undo</button></div>`;
    if(r==='no')return `<div class="info">${ICON.info}<span>No referral for now.</span><button type="button" class="btn sm" data-act="referral" data-v="">Change</button></div>`;
    return `<div class="info">${ICON.info}<span>A pet was named. Offer a pet therapy referral?</span><button type="button" class="btn sm" data-act="referral" data-v="no">Not now</button><button type="button" class="btn sm pri" data-act="referral" data-v="added">Add referral</button></div>`;}
  case 'upset':{if(!arr('q7','avoid').includes('A smell that upsets them'))return '';return sec('',`<label class="lbl" for="f-upset">Which smell? (goes on the avoid list)</label><input id="f-upset" class="field sm" type="text" maxlength="40" placeholder="For example: bleach" value="${esc(val('q7','upset')||'')}" data-input="upset">`);}
  case 'tiles':{const cur=arr('q9','tiles');return sec('Set up on the iPad',`<div class="tiles">${TILES.map(([t,ic,sub])=>`<button type="button" class="tile" aria-pressed="${cur.includes(t)}" data-act="chip" data-q="q9" data-k="tiles" data-v="${esc(t)}" data-fid="t-${esc(t)}">${ICON[ic]}<b>${esc(t)}</b><small>${esc(sub)}</small></button>`).join('')}</div>`);}
  case 'routine':return `<div class="two">${[['m','Morning',MORNING,morning()],['n','Night',NIGHT,night()]].map(([k,h,opts,line])=>`<div class="sec"><p class="lbl">${h}</p>${chipsFor('q10',k,opts)}<label class="line" for="f-${k}"><small>Line</small><input id="f-${k}" type="text" maxlength="60" value="${esc(line)}" placeholder="Builds from the chips, or type it" data-input="${k}Line"></label></div>`).join('')}</div>`;
  }return '';
}
function flagHTML(v){const f=findFlags(v||'');if(!f.length)return '';const pl=f.filter(x=>x.kind!=='name').map(x=>'“'+x.w+'”'),nm=f.filter(x=>x.kind==='name').map(x=>'“'+x.w+'”');
  const msg=[pl.length?`Looks like a place name: ${pl.join(', ')}.`:'',nm.length?`Looks like a person’s name: ${nm.join(', ')}.`:''].filter(Boolean).join(' ');
  return `<div class="flag" role="alert">${ICON.warn}<span>${esc(msg)} PHI is not saved.</span><button type="button" class="btn sm" data-act="unflag">Remove ${f.length>1?'them':'it'}</button></div>`;}

function questionScreen(q){
  const d=Q[q];const st=statusPill(q);
  const card=`<section class="card qcard" aria-labelledby="qh">
   <div class="head"><p class="lbl">Question ${d.n} of 10</p><span class="sense">${esc(d.sense)}</span>${d.isNew?'<span class="sense new">New in v3</span>':''}${st}</div>
   <span class="read">${ICON.speaker}Read aloud</span>
   <h1 class="q ${d.size||''}" id="qh">${esc(d.text)}</h1>
   ${d.prompt?`<div class="prompt"><p class="lbl">If stuck · once</p><i>${esc(d.prompt)}</i></div>`:''}
   <hr class="d">
   ${d.blocks.map(b=>block(q,b)).join('')}
  </section>`;
  const aside=`<aside class="aside">${landsCard(q)}${d.cards.map(([h,b,sub])=>`<div class="card acard"><p class="lbl">${esc(h)}</p><p${sub?' class="it"':''}>${esc(b)}</p>${sub?`<p class="sub">${esc(sub)}</p>`:''}</div>`).join('')}${d.foot?`<p class="foot">${esc(d.foot)}</p>`:''}</aside>`;
  return card+aside;
}
function setupScreen(){
  return `<section class="card qcard" aria-labelledby="qh">
   <p class="lbl">Nurse only · not read aloud</p>
   <h1 class="q" id="qh" style="font-weight:600">Before you start</h1>
   <div class="sec"><p class="lbl">1 · Check the chart in Epic.</p>
     <div class="chart">${CHART.map((c,i)=>`<button type="button" role="checkbox" aria-checked="${S.chart[i]}" data-act="chart" data-i="${i}" data-fid="ch-${i}"><span class="box">${S.chart[i]?`<span style="color:var(--on-navy)">${ICON.check}</span>`:''}</span>${esc(c)}</button>`).join('')}</div></div>
   <div class="sec"><p class="lbl">2 · Can the patient answer questions today?</p>
     <div class="opts" role="radiogroup">${[['patient','Patient answers','Run the survey as written'],['caregiver','Caregiver answers','With or for the patient'],['nottoday','Not today','Reassess next shift. Case stays open.']].map(([v,h,s])=>`<button type="button" class="opt" role="radio" aria-checked="${S.part===v}" data-act="part" data-v="${v}" data-fid="pt-${v}"><b>${h}</b><small>${s}</small></button>`).join('')}</div></div>
   ${S.part!=='nottoday'?sec('3 · Who is answering',`<div class="chips">${['Patient','Caregiver with patient','Caregiver for patient'].map(v=>`<button type="button" class="chip" aria-pressed="${S.who===v}" data-act="who" data-v="${v}" data-fid="w-${v}">${v}</button>`).join('')}</div>`)+
   sec('4 · Interpreter',`<div class="chips">${['Not needed','In person','Video or phone'].map(v=>`<button type="button" class="chip" aria-pressed="${S.interp===v}" data-act="interp" data-v="${v}" data-fid="i-${v}">${v}</button>`).join('')}</div>`):''}
  </section>
  <aside class="aside">
   <div class="card acard"><div class="head" style="gap:8px">${ICON.lock}<p class="lbl navy">Privacy on this iPad</p></div>
     <ul class="ul"><li>Paired with Bed 120A</li><li>First name or nickname only</li><li>No last name, record number, birth date, or address</li><li>Typed notes are checked for names and places</li><li>Wiped when the bed is reset at discharge</li></ul></div>
   <div class="card acard"><p class="lbl">Every answer sent somewhere</p>
     <div class="land" style="justify-content:flex-start"><span class="tag t-Summary">Summary</span><span>Get to know me sheet</span></div>
     <div class="land" style="justify-content:flex-start"><span class="tag t-Cart">Cart</span><span>Item for the comfort kit</span></div>
     <div class="land" style="justify-content:flex-start"><span class="tag t-Avoid">Avoid list</span><span>What not to offer</span></div></div>
   <p class="foot">Target: 5 minutes or less. Start and end times are captured by the app.</p>
  </aside>`;
}
function openingScreen(){
  return `<section class="card qcard">
   ${S.interp!=='Not needed'?`<div class="preamble"><p class="lbl">Interpreter (${esc(S.interp.toLowerCase())}) · read this first</p><p>“These questions are about comfort, the way someone would ask at home. Please translate them as everyday questions.”</p></div>`:''}
   <span class="read">${ICON.speaker}Read aloud</span>
   <p class="script">“I’m one of your nurses. I’d like to ask a few quick questions about you as a person, so the people caring for you know what helps. Your answers go on a one-page sheet your nurses read. We’ll only write down what you want them to know. You can skip anything, and we can stop whenever you like. Is that all right?”</p>
  </section>
  <aside class="aside">
   <div class="card acard"><p class="lbl">Their answer</p><div class="answers" role="radiogroup">${[['yes','Yes, let’s begin'],['later','Not now, offer next shift'],['caregiver','Caregiver will answer']].map(([v,l])=>`<button type="button" class="opt" role="radio" aria-checked="${S.consent===v}" data-act="consent" data-v="${v}" data-fid="cs-${v}">${l}</button>`).join('')}</div></div>
   <div class="card acard"><p class="lbl">Captured by the app</p>
     <div class="kv"><span>Start time</span><b>${S.t.start?clock(S.t.start):'When you tap Begin'}</b></div>
     <div class="kv"><span>Answering</span><b>${esc(S.who)}</b></div>
     <div class="kv"><span>Interpreter</span><b>${esc(S.interp)}</b></div></div>
  </aside>`;
}
function notTodayScreen(){
  const why=S.part==='nottoday'?'No one could answer today.':'The patient asked to wait.';
  return `<section class="card qcard">
   <p class="lbl">Nurse only</p><h1 class="q" style="font-weight:600">Reassess next shift</h1>
   <p style="margin:0;font-size:16px;line-height:1.5;max-width:60ch">${why} Nothing was asked and nothing was saved. The intake stays open on this bed, and the next nurse sees it at the top of their list.</p>
   <div class="info">${ICON.info}<span><b>Next shift sees:</b> Bed 120A · intake not started · ${esc(why.replace('.','').toLowerCase())}</span></div>
  </section><aside class="aside"><div class="card acard"><p class="lbl">Why this path exists</p><p>A case that can’t be done today is never closed. 27 of 35 patients named family as their comfort, so a caregiver who visits later is a good time to try again.</p></div></aside>`;
}
function closeScreen(){
  const ms=elapsed(),over=ms>300000;const gaps=QIDS.filter(q=>!answered(q));
  const cart=allOf('Cart'),avoid=allOf('Avoid');
  return `<section class="card qcard">
   <span class="read">${ICON.speaker}Read aloud · a line, not a question</span>
   <h1 class="q m">“Thank you. Your nurses will have this sheet by tonight.”</h1>
   <div class="prompt"><p class="lbl">Optional question</p><i>“Is anything on your mind right now?”</i><span class="x">Not scored · not saved</span></div>
   <hr class="d">
   ${gaps.length?sec('Not asked yet · tap to go back',`<div class="gaps">${gaps.map(q=>`<button type="button" data-go="${q}">Q${Q[q].n} ${esc(Q[q].rail)}${S.skipped.has(q)?' · skipped':''}</button>`).join('')}</div>`):''}
   <p class="lbl navy">Nurse debrief</p>
   <div class="stats"><div class="stat"><span>Started</span><b>${clock(S.t.start)}</b></div><div class="stat"><span>Ended</span><b>${clock(S.t.end)}</b></div><div class="stat ${S.t.start?(over?'bad':'good'):''}"><span>Duration · target 5:00</span><b id="live-dur">${fmt(ms)}</b></div></div>
   ${sec('Who answered',`<div class="chips">${['Patient','Caregiver with patient','Caregiver for patient'].map(v=>`<button type="button" class="chip" aria-pressed="${S.who===v}" data-act="who" data-v="${v}" data-fid="w-${v}">${v}</button>`).join('')}</div>`)}
   <div class="sec"><label class="lbl" for="f-fb">What should change in the next version?</label><input id="f-fb" class="field sm" type="text" maxlength="120" placeholder="For example: Q4 read long. Kit was already on the bed." value="${esc(S.fb)}" data-input="fb"></div>
  </section>
  <aside class="aside">
   <div class="card acard"><div class="land"><p class="lbl teal">Cart · fill before night</p><b style="font-variant-numeric:tabular-nums">${cart.length}</b></div>
    ${cart.length?cart.map(c=>`<div class="list-row"><span>${esc(c.t)}</span></div>`).join(''):'<p class="empty">Nothing for the cart yet.</p>'}</div>
   <div class="card acard"><p class="lbl">Avoid list</p>${avoid.length?avoid.map(c=>`<div class="list-row"><span>${esc(c.t)}</span></div>`).join(''):'<p class="empty">Nothing to avoid.</p>'}</div>
  </aside>`;
}
function summaryScreen(){
  const ask='<span class="ask">Ask me</span>';
  const F=(h,v)=>`<div class="fld"><h3>${h}</h3>${v?`<p>${esc(v)}</p>`:ask}</div>`;
  const line=(val('q3','line')||'').trim();
  const about=line?maskFlags(line):(arr('q3','themes').length?cap(joinNice(arr('q3','themes').map((x,i)=>i?x.toLowerCase():x))):'');
  const named=arr('q9','named');const people=[];if(named.includes('Family member')||arr('q3','themes').includes('Family'))people.push('My family');if(named.includes('A friend'))people.push('a close friend');
  const home=[...aidsLine()];const nd=arr('q2','needs');if(nd.includes('Ask family to bring'))home.push('Family to bring what’s missing');if(nd.includes('Charger'))home.push('Family to bring a charger');const tx=val('q2','texture');if(tx&&tx!=='No preference')home.push(textureFood(tx));
  const settle=[...arr('q5','hold'),...arr('q5','hands').map(x=>x==='Folding'?'Folding washcloths':x==='Sorting'?'Sorting things':x)];
  const pets=arr('q5','pet');let settleTxt=settle.length?cap(joinNice(settle.map((x,i)=>i?x.toLowerCase():x)))+'.':'';if(pets.length)settleTxt+=(settleTxt?' ':'')+'I have a '+pets.map(p=>p==='Other pet'?'pet':p.toLowerCase()).join(' and a ')+(val('q5','referral')==='added'?'; pet therapy offered.':'.');
  const w=arr('q6','what');const plays=arr('q6','plays').filter(x=>x!=='Headphones OK').map(x=>x==='TV'?'TV':x.toLowerCase());
  const listen=w.length?cap(joinNice(w.map((x,i)=>i?x.toLowerCase():x)))+(val('q6','era')?', from the '+val('q6','era'):'')+(val('q6','lang')&&val('q6','lang')!=='English'?', in '+val('q6','lang'):'')+(plays.length?', on the '+joinNice(plays):'')+(arr('q6','plays').includes('Headphones OK')?'. Headphones are fine.':''):'';
  const quiet=[...arr('q4','else').filter(x=>x!=='Nothing else'),...KIT.filter(([k])=>kitState(k)==='needed').map(([,l])=>l+' from the kit')];
  const smells=arr('q7','home');
  const fav=[...arr('q8','drink'),...arr('q8','food')];
  const hard=[...named.filter(x=>x!=='Family member'&&x!=='A friend').map(x=>x==='A pet'?'Pets':x),...(named.includes('Family member')?['Family photos']:[]),...arr('q9','tiles').filter(t=>t!=='Family & friends')];
  const avoid=allOf('Avoid').map(x=>x.t);
  const whoTxt=S.who==='Patient'?'Answered by the patient':S.who==='Caregiver with patient'?'Answered by the patient with a caregiver':'Answered by a caregiver';
  return `<div class="paper-wrap"><article class="paper" aria-label="Get to know me summary sheet">
   <header>${LOGO}<div><h2>Get to know me…</h2><div class="meta">White 6 · Bed 120A · from the iSense intake, ${new Date().toLocaleDateString([], {month:'short',day:'numeric'})}</div></div><div class="hr"><b>iSense Curator</b>${whoTxt}</div></header>
   <div class="called"><span>I like to be called</span><b>${val('q1','name')?esc(val('q1','name')):ask}</b></div>
   <div class="fields">
    ${F('About me',about)}${F('Important people',cap(joinNice(people)))}
    ${F('At home I use',home.length?home.join('. ')+'.':'')}${F('How I understand information best','')}
    ${F('What helps me settle',settleTxt)}${F('What I listen to',listen)}
    ${F('Quiet at night',quiet.length?cap(joinNice(quiet.map((x,i)=>i?x.toLowerCase():x)))+'.':'')}${F('Smells of home',cap(joinNice(smells.map((x,i)=>i?x.toLowerCase():x))))}
    ${F('Favorites',fav.length?cap(joinNice(fav.map((x,i)=>i?x.toLowerCase():x))):'')}${F('On a hard night',cap(joinNice(hard.map((x,i)=>i?x.toLowerCase():x))))}
    ${F('Morning',morning())}${F('Night',night())}
    <div class="fld wide"><div><h3>Please avoid</h3>${avoid.length?`<p>${esc(joinNice(avoid))}</p>`:'<p>Nothing noted</p>'}</div><div class="photo">Photo space · paper only<br>Family may tape a photo here</div></div>
   </div>
   <footer><span>First name only. No last name, record number, birth date or address on this sheet.</span><span>Stays at the bedside · remove at discharge</span></footer>
  </article></div>`;
}

function railHTML(){
  const done=QIDS.filter(answered).length;
  return `<div class="rail-h"><span>Intake · 10 questions</span><span>${done} of 10</span></div>`+ORDER.map(s=>{
    const cur=S.screen===s||(s==='opening'&&S.screen==='nottoday');
    let cls='step',dot='';const isQ=QIDS.includes(s);
    if(isQ){if(answered(s)){cls+=' done';dot=ICON.check;}else if(S.skipped.has(s)){cls+=' skip';dot=ICON.dash;}else dot=Q[s].n;}
    else if(S.visited.has(s)&&!cur){cls+=' done';dot=ICON.check;}else dot='·';
    if(cur&&isQ)dot=Q[s].n;
    const [l,sub]=isQ?[Q[s].rail,Q[s].sense]:STEP_META[s];
    return `<button type="button" class="${cls}" data-go="${s}"${cur?' aria-current="step"':''} data-fid="r-${s}"><span class="dot">${dot}</span><span class="t"><span class="l">${esc(l)}</span><span class="s">${esc(sub)}${isQ&&S.skipped.has(s)&&!answered(s)?' · skipped':''}</span></span></button>`;
  }).join('');
}
function actionsHTML(){
  const s=S.screen;const B=(label,act,o={})=>`<button type="button" class="btn${o.pri?' pri':''}" data-act="${act}"${o.v?` data-v="${o.v}"`:''} data-fid="a-${act}-${o.v||''}">${esc(label)}${o.pri&&o.arrow!==false?ICON.arrow:''}</button>`;
  const sp='<span class="sp"></span>';
  if(s==='setup')return B('Clear','clearsetup')+sp+(S.part==='nottoday'?B('Save · reassess next shift','start',{pri:1}):B('Start intake','start',{pri:1}));
  if(s==='opening'){const lab=S.consent==='later'?'Save · offer next shift':S.consent==='caregiver'?'Begin with caregiver':'Begin';return B('Stop intake','nav',{v:'close'})+sp+B('Back','nav',{v:'setup'})+B(lab,'begin',{pri:1});}
  if(s==='nottoday')return sp+B('Back to start','nav',{v:'setup'});
  if(QIDS.includes(s)){const last=s==='q10';return B('Skip','skip')+B('Stop intake','nav',{v:'close'})+sp+B('Back','nav',{v:prevOf(s)})+B(last?'Finish':'Next','nav',{v:nextOf(s),pri:1});}
  if(s==='close')return B('Back to questions','nav',{v:'q10'})+sp+B('Create summary','nav',{v:'summary',pri:1});
  if(s==='summary'){if(S.confirmWipe)return `<div class="confirm"><span>This clears every answer on this iPad and resets Bed 120A.</span><button type="button" class="btn" data-act="wipe-no">Keep answers</button><button type="button" class="btn danger" data-act="wipe-yes">Wipe and start over</button></div>`;
    return B('Back to close','nav',{v:'close'})+B('Edit answers','nav',{v:'q1'})+sp+B('Hand off · wipe bed','wipe',{pri:1,arrow:false});}
  return '';
}
function stepLabel(){const s=S.screen;if(QIDS.includes(s))return `Question ${Q[s].n} of 10`;if(s==='nottoday')return 'Not today';return STEP_META[s][0];}
function render(nav){
  const fid=document.activeElement&&document.activeElement.dataset?document.activeElement.dataset.fid:null;
  const main=document.getElementById('main');const s=S.screen;
  main.innerHTML=s==='setup'?setupScreen():s==='opening'?openingScreen():s==='nottoday'?notTodayScreen():s==='close'?closeScreen():s==='summary'?summaryScreen():questionScreen(s);
  document.getElementById('rail').innerHTML=railHTML();
  document.getElementById('actions').innerHTML=actionsHTML();
  updateBanner();tick();
  if(nav&&QIDS.includes(s)&&answered(s))S.seen.add(s); // arriving on an answered question: no animation
  mountStatus();
  if(nav){const h=document.getElementById('app');const r=h.getBoundingClientRect();if(r.top<0)h.scrollIntoView({block:'start'});const cur=document.querySelector('.step[aria-current]');if(cur&&cur.scrollIntoView&&window.matchMedia('(max-width:760px)').matches)cur.scrollIntoView({inline:'center',block:'nearest'});}
  if(fid&&!nav){const el=document.querySelector(`[data-fid="${CSS.escape(fid)}"]`);if(el)el.focus({preventScroll:true});}
  else if(nav&&fid&&fid.startsWith('r-')){const el=document.querySelector(`[data-fid="${CSS.escape(fid)}"]`);if(el)el.focus({preventScroll:true});}
}
function updateBanner(){document.getElementById('b-name').textContent=(val('q1','name')||'').trim()||'—';document.getElementById('b-who').textContent=S.who;document.getElementById('b-step').textContent=stepLabel();}
function refreshSide(){const l=document.getElementById('lands');if(l&&QIDS.includes(S.screen))l.outerHTML=landsCard(S.screen);document.getElementById('rail').innerHTML=railHTML();
  const st=document.querySelector('.qcard .status');const q=S.screen;if(QIDS.includes(q)){const head=document.querySelector('.qcard .head');const want=statusPill(q);
    if(head){const same=st&&want&&st.classList.contains(answered(q)?'ok':'sk');if(!same){if(st)st.remove();if(want)head.insertAdjacentHTML('beforeend',want);mountStatus();}}}}

/* ---------- Status pill with Lottie check ---------- */
function statusPill(q){if(answered(q))return '<span class="status ok"><span class="lt-check" aria-hidden="true"></span>Answered</span>';if(S.skipped.has(q))return '<span class="status sk">Skipped</span>';return '';}
function mountStatus(){
  const q=S.screen;if(!QIDS.includes(q))return;
  if(!answered(q)){S.seen.delete(q);return;}
  const el=document.querySelector('.qcard .status.ok .lt-check');if(!el)return;
  const play=!S.seen.has(q);S.seen.add(q);
  window.ISenseAnim&&ISenseAnim.mount(el,ISenseAnim.data.check,{play});
}

/* ---------- "Building the sheet" overlay before the summary ---------- */
function buildThenShowSummary(){
  const ov=document.getElementById('building');
  if(!window.ISenseAnim||ISenseAnim.reducedMotion()){go('summary');return;}
  ov.hidden=false;let done=false;
  const finish=()=>{if(done)return;done=true;setTimeout(()=>{ov.hidden=true;go('summary');},250);};
  ISenseAnim.mount(document.getElementById('building-anim'),ISenseAnim.data.buildSheet,{play:true,onDone:finish});
  setTimeout(finish,2200); // safety net if the animation never reports completion
}

/* ---------- Events ---------- */
document.getElementById('app').addEventListener('click',e=>{
  const g=e.target.closest('[data-go]');if(g){go(g.dataset.go);return;}
  const b=e.target.closest('[data-act]');if(!b||b.tagName==='INPUT')return;
  const act=b.dataset.act,v=b.dataset.v;
  switch(act){
   case 'chip':{const q=b.dataset.q,k=b.dataset.k;const o=A(q);if(b.dataset.single){o[k]=o[k]===v?'':v;}else{const cur=Array.isArray(o[k])?o[k]:[];o[k]=cur.includes(v)?cur.filter(x=>x!==v):[...cur,v];}
     if(q==='q4'&&k==='else'&&v==='Nothing else'&&o[k].includes('Nothing else'))o[k]=['Nothing else'];else if(q==='q4'&&k==='else'&&o[k].length>1)o[k]=o[k].filter(x=>x!=='Nothing else');
     if(q==='q4'&&k==='else'){if(v==='Door closed'&&o[k].includes('Door closed'))o[k]=o[k].filter(x=>x!=='Door open');if(v==='Door open'&&o[k].includes('Door open'))o[k]=o[k].filter(x=>x!=='Door closed');}
     if(q==='q7'&&k==='avoid'&&v==='No scents at all'&&o[k].includes(v)){o.home=[];o.scents=[];}
     if(q==='q7'&&(k==='home'||k==='scents')&&(o[k]||[]).length&&arr('q7','avoid').includes('No scents at all'))o.avoid=arr('q7','avoid').filter(x=>x!=='No scents at all');
     if(q==='q10'){delete o[k+'Line'];}
     if(q==='q5'&&k==='pet'&&!o.pet.length)delete o.referral;
     if(answered(q))S.skipped.delete(q);render();break;}
   case 'seg':{const o=A('q2');o[b.dataset.k]=o[b.dataset.k]===v?'':v;if(answered('q2'))S.skipped.delete('q2');render();break;}
   case 'kit':{const o=A('q4');o.kit=o.kit||{};o.kit[b.dataset.k]=kitState(b.dataset.k)==='needed'?'given':'needed';render();break;}
   case 'referral':{A('q5').referral=v||undefined;render();break;}
   case 'unflag':{const o=A('q3');o.line=(o.line||'');for(const f of findFlags(o.line))o.line=o.line.split(f.w).join(f.kind==='name'?'someone':'their town');render();toast('Removed. The note keeps its meaning without the name or place.');break;}
   case 'chart':{S.chart[+b.dataset.i]=!S.chart[+b.dataset.i];render();break;}
   case 'part':{S.part=v;if(v==='caregiver'&&S.who==='Patient')S.who='Caregiver with patient';if(v==='patient')S.who='Patient';render();break;}
   case 'who':{S.who=v;render();break;}
   case 'interp':{S.interp=v;render();break;}
   case 'consent':{S.consent=v;render();break;}
   case 'clearsetup':{S.chart=[false,false,false,false];S.part='patient';S.who='Patient';S.interp='Not needed';render();break;}
   case 'start':{if(S.part==='nottoday'){go('nottoday');}else go('opening');break;}
   case 'begin':{if(S.consent==='later'){S.part='nottoday-later';go('nottoday');break;}if(S.consent==='caregiver'&&S.who==='Patient')S.who='Caregiver for patient';go('q1');break;}
   case 'skip':{const q=S.screen;if(!answered(q))S.skipped.add(q);go(nextOf(q));break;}
   case 'nav':{if(v==='summary'&&S.screen==='close')buildThenShowSummary();else go(v);break;}
   case 'wipe':{S.confirmWipe=true;render();document.querySelector('[data-act="wipe-no"]')?.focus();break;}
   case 'wipe-no':{S.confirmWipe=false;render();break;}
   case 'wipe-yes':{S=fresh();render(true);toast('Bed 120A wiped. Ready for the next patient.',true);break;}
  }
});
document.getElementById('app').addEventListener('input',e=>{
  const k=e.target.dataset.input;if(!k)return;const v=e.target.value;
  if(k==='name'){A('q1').name=v.replace(/\s{2,}/g,' ');updateBanner();}
  else if(k==='line'){A('q3').line=v;document.getElementById('flagbox').innerHTML=flagHTML(v);}
  else if(k==='upset'){A('q7').upset=v;}
  else if(k==='mLine'||k==='nLine'){A('q10')[k]=v;}
  else if(k==='fb'){S.fb=v;return;}
  if(QIDS.includes(S.screen)&&answered(S.screen))S.skipped.delete(S.screen);
  refreshSide();
});
document.addEventListener('keydown',e=>{if(e.target.matches('input,textarea'))return;if(!QIDS.includes(S.screen))return;
  if(e.key==='ArrowRight'&&e.altKey){go(nextOf(S.screen));}if(e.key==='ArrowLeft'&&e.altKey){go(prevOf(S.screen));}});

let tt;function toast(m,withCheck){const t=document.getElementById('toast');const a=document.getElementById('toast-anim');
  document.getElementById('toast-text').textContent=m;a.innerHTML='';t.hidden=false;
  if(withCheck&&window.ISenseAnim)ISenseAnim.mount(a,ISenseAnim.data.check,{play:true});
  clearTimeout(tt);tt=setTimeout(()=>{t.hidden=true;},2600);}

/* Demo controls: shown by default; hide with ?demo=0 (e.g. on the unit iPad). */
try{if(new URLSearchParams(location.search).get('demo')==='0')document.querySelector('.proto').hidden=true;}catch(e){}

/* ---------- Prototype controls ---------- */
document.getElementById('btn-reset').addEventListener('click',()=>{S=fresh();render(true);toast('Prototype reset.');});
document.getElementById('btn-example').addEventListener('click',()=>{
  const keepT=S.t.start?S.t:{start:Date.now()-262000,end:null};
  S.a={q1:{name:'Sam',style:'First name'},
    q2:{glasses:'Works',hearing:'Not here',dentures:'Don’t use',needs:['Ask family to bring','Sound amplifier'],texture:'Easy to chew'},
    q3:{themes:['Family','Work they did','Sense of humor'],line:'Ran a hardware store in Dorchester for 31 years. Can fix anything. Calls everyone “chief.”'},
    q4:{kit:{headphones:'needed'},else:['Door closed','Light dimmed']},
    q5:{hold:['Blanket'],hands:['Folding'],pet:['Dog']},
    q6:{what:['Music','Radio'],era:'1940s–50s',lang:'English',plays:['Radio','Headphones OK']},
    q7:{home:['Coffee','The sea'],avoid:['A smell that upsets them'],upset:'bleach'},
    q8:{drink:['Tea'],food:['Ice cream']},
    q9:{named:['Family member','Water or the sea'],tiles:['Family & friends','Nature scenes']},
    q10:{m:['Coffee','The news'],n:['Radio']}};
  S.chart=[true,true,true,true];S.part='patient';S.who='Patient';S.consent='yes';S.skipped=new Set();S.t=keepT;
  ['setup','opening'].forEach(x=>S.visited.add(x));
  if(S.screen==='setup'||S.screen==='opening'||S.screen==='nottoday'){go('q3');}else render();
  toast('Example answers loaded. Q3 shows the place-name check.');
});

render(true);
})();
