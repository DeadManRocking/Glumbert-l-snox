import React,{useState,useEffect,useRef,useCallback} from 'react';
import {Creature,Thumb,Icon,Defs} from './art.jsx';
import * as L from './lib.js';
const {dkey,pick,H,D}=L;

function useStore(){const [s,set]=useState(L.load);const upd=useCallback(fn=>set(p=>{const n=typeof fn==='function'?fn(p):{...p,...fn};L.save(n);return n}),[]);return [s,upd]}
const Sheet=({onClose,title,children})=><div className="ov" onClick={onClose}><div className="sheet" onClick={e=>e.stopPropagation()}>{title&&<h3>{title}</h3>}{children}</div></div>;
function Hold({ms,onDone,disabled,className,children}){const [on,setOn]=useState(false);const t=useRef();
  const start=()=>{if(disabled)return;setOn(true);t.current=setTimeout(()=>{setOn(false);onDone()},ms)};const stop=()=>{clearTimeout(t.current);setOn(false)};
  return <button className={className+(on?' holding':'')} style={{'--ms':ms+'ms'}} disabled={disabled} onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onContextMenu={e=>e.preventDefault()}>{children}<span className="ring"/></button>}

function Naming({onDone}){const [v,setV]=useState('Glumbert L. Snox');return <div className="full center"><p className="lora big">Before we begin building him...<br/>he will need a name.<br/>Choose carefully.<br/>He will have strong feelings about it.</p><input className="nameIn" value={v} onChange={e=>setV(e.target.value)} maxLength={40}/><p className="lora small">The L. stands for whatever you'd like.<br/>It is traditional and non-negotiable.</p><button className="btn green" disabled={!v.trim()} onClick={()=>onDone(v.trim())}>This Is His Name</button></div>}
function Intro({name,onDone}){return <div className="full center"><p className="lora big">He will need tending.<br/>He will give a great deal in return.<br/>That's all you need to know for now.</p><button className="btn green" onClick={onDone}>Begin</button></div>}

const STEPS=[{day:1,k:'body',t:'What shape is he, fundamentally?'},{day:2,k:'eye',t:'How does he regard the world?'},{day:2,k:'mouth',t:'And what does his mouth make of it?'},{day:3,k:'limb',t:'The details that complete a person.'},{day:3,k:'hat',t:'His hat. He already has it. You are seeing it for the first time.'},{day:3,k:'trait',t:'And finally: what does he believe, deep down?'}];
function Assembly({s,upd}){
  const [i,setI]=useState(()=>{const x=STEPS.findIndex(z=>!s.ch[z.k]);return x<0?STEPS.length:x});
  const choose=(k,v)=>{upd(p=>({...p,ch:{...p.ch,[k]:v}}));setI(x=>x+1)};
  if(i>=STEPS.length)return <div className="full center arrive"><div className="vp" style={{width:'100%'}}><Creature ch={s.ch}/></div><p className="lora big hand" style={{fontSize:30}}>{s.name} has arrived.<br/>He is, in his opinion, exactly right.</p><button className="btn green" onClick={()=>upd(p=>({...p,assembled:true,first:new Date().toISOString(),galleryNext:Date.now()+L.rnd(10,14)*D}))}>Hello, {s.name.split(' ')[0]}.</button></div>;
  const st=STEPS[i];return <div className="app"><div className="hdr"><div><small>Day {st.day} of construction</small><h1>{s.name}</h1></div></div>
    <div className="vp"><Creature ch={s.ch} ghost/></div>
    <div className="sheet" style={{borderRadius:'26px 26px 0 0',marginTop:'auto'}} key={st.k}><h3>{st.t}</h3><div className="opts">{Object.keys(L.LABEL[st.k]).map(v=><button key={v} className="opt" onClick={()=>choose(st.k,v)}>{st.k!=='trait'&&<Thumb k={st.k} v={v}/>}<span>{L.LABEL[st.k][v]}</span></button>)}</div></div></div>;
}

function Portrait({s,mood,upd,cls,onFail,forceRef,say}){
  const [url,setUrl]=useState(L.getImg);const [prev,setPrev]=useState('');const [busy,setBusy]=useState(false);const [bub,setBub]=useState('');
  const live=useRef(false),sR=useRef(s),uR=useRef(url),fl=useRef(false),taps=useRef([]);sR.current=s;uR.current=url;
  const hash=L.pHash(s,mood),stg=L.stageFor(L.dayNum(s.first));
  const run=useCallback(async()=>{if(live.current)return;live.current=true;setBusy(true);const m=L.moodNow(sR.current),h=L.pHash(sR.current,m);
    const img=await L.makeImage(L.portraitPrompt(sR.current,m));
    if(img){setPrev(uR.current);setUrl(img);L.setImg(img);upd(p=>({...p,pHash:h,pAt:Date.now(),pStage:stg}));setTimeout(()=>setPrev(''),800)}else if(!fl.current){fl.current=true;onFail()}
    setBusy(false);live.current=false},[]);
  useEffect(()=>{if(s.pHash===hash)return;if(url&&Date.now()-s.pAt<20*60*1000&&s.pStage===stg)return;run()},[hash]);
  forceRef.current=run;
  const tap=()=>{const n=Date.now();taps.current=[...taps.current.filter(t=>n-t<3000),n];if(taps.current.length>=5){taps.current=[];run();setBub('He is reconsidering how he looks.')}else setBub(L.bank('tap'));setTimeout(()=>setBub(''),2600)};
  return <div className={`stage breathe ${cls} ${busy?'busy':''} ${url?'hasimg':''}`} onClick={tap}>
    {prev&&<img className="layer" src={prev} alt=""/>}
    {url?<img key={url.length} className="layer fadein" src={url} alt={s.name}/>:<div className="layer"><Creature ch={s.ch}/></div>}
    {bub&&<div className="bubble">{bub}</div>}</div>;
}

const MIL={10:'This is the 10th time you have hydrated him. He has been keeping count. He did not expect to care about counting.',25:'25 hydrations. He has stopped pretending the counting is for science.',50:'50 times you have hydrated the situation. He has asked that this be recorded somewhere permanent.',100:'100 hydrations. He would like to formally acknowledge that you are, statistically, reliable. He means this warmly.'};
function Main({s,upd}){
  const [tab,setTab]=useState('home');const [card,setCard]=useState(null);const [note,setNote]=useState('');const [sheet,setSheet]=useState('');
  const [fx,setFx]=useState('');const [hes,setHes]=useState(false);const [txt,setTxt]=useState('');const [dim,setDim]=useState(false);const [cer,setCer]=useState(false);const [missionMode,setMM]=useState(false);
  const sR=useRef(s);sR.current=s;const forceRef=useRef(()=>{});
  const today=dkey(),day=L.dayNum(s.first),st=L.stageFor(day),mood=L.moodNow(s),hr=new Date().getHours();
  const morning=hr>=6&&hr<11,evening=hr>=19,acts=s.acts[today]||{};
  const setAct=k=>upd(p=>({...p,acts:{[today]:{...(p.acts[today]||{}),[k]:true}}}));
  const setMood=m=>upd(p=>({...p,mood:m,moodAt:Date.now()}));
  const fxOn=k=>{setFx(k);setTimeout(()=>setFx(''),950)};
  const say=(fb,aiMsg,o={})=>{const k=Date.now();setCard({text:fb,k});if(aiMsg)L.ai(sR.current,aiMsg,{max:o.max||180,history:o.history}).then(x=>setCard(c=>c&&c.k===k?{text:x||o.fb2||c.text,k}:c))};
  const rem=k=>Math.max(0,(s.cd[k]||0)-Date.now());
  const cdSet=k=>upd(p=>({...p,cd:{...p.cd,[k]:Date.now()+L.CD[k]*H}}));
  const lab=k=>rem(k)?`resting (${Math.ceil(rem(k)/H)}h)`:null;

  // daily bookkeeping
  useEffect(()=>{const t=dkey();upd(p=>{if(p.lastVisit===t)return p;const ab=p.lastVisit?Math.round((new Date(t)-new Date(p.lastVisit))/D):0;let mood=p.mood,moodAt=p.moodAt;if(ab>=3){mood='Dramatically Melancholy';moodAt=Date.now()-2*H}if(p.pleased===t){mood='Quietly Pleased';moodAt=Date.now()}return {...p,visits:[...p.visits,t],lastVisit:t,absence:ab,mood,moodAt,pleased:p.pleased===t?'':p.pleased}})},[]);
  useEffect(()=>{const t=dkey();if(s.word?.day===t||!s.visits.includes(t))return;const abs=s.absence>=2;const fb=abs?L.bankAbs(s.absence):L.bank('daily',st);upd(p=>({...p,word:{day:t,text:fb}}));L.ai(sR.current,abs?`Generate today's daily message. She has been away ${s.absence} days. You waited, with dignity, no guilt.`:"Generate today's daily message.",{max:200}).then(x=>{if(x)upd(p=>p.word?.day===t?{...p,word:{day:t,text:x}}:p)})},[s.visits.length]);
  useEffect(()=>{const sk=L.streak(s.visits);[7,30].forEach(n=>{if(sk>=n&&!s.ms['s'+n]){upd(p=>({...p,ms:{...p.ms,['s'+n]:1}}));setNote(`${n} days in a row. He has noticed, quietly, and asks that you not feel any pressure whatsoever about it. He is simply pleased.`)}})},[s.visits.length]);
  const lbusy=useRef(false);
  useEffect(()=>{if(lbusy.current||s.lettersStage>=st)return;lbusy.current=true;const n=s.lettersStage+1,title=L.stageName(n,s.name);(async()=>{let t=await L.ai(sR.current,`Write a letter to her marking your arrival in the stage "${title}". Salutation, two short paragraphs, then a closing line. Max 130 words. Do not sign your name.`,{max:450,ms:20000});if(!t)t=L.letterFallback(n);upd(p=>({...p,lettersStage:n,letters:[...p.letters,{stage:n,title,text:t,date:Date.now()}]}));lbusy.current=false})()},[s.lettersStage,st]);
  const jbusy=useRef(false);
  useEffect(()=>{if(st<3||jbusy.current)return;if(s.journal.length&&Date.now()-s.journalLast<7*D)return;jbusy.current=true;(async()=>{const dn=L.dayNum(s.first);let t=await L.ai(sR.current,`Write this week's private journal entry about her, beginning with "Day ${dn}." Refer to specific things she has told or taught you. First person, max 90 words.`,{max:350,ms:20000});if(!t){const w=pick(s.vocab.length?s.vocab:['']);t=`Day ${dn}. ${w?`She taught me a word: ${w}. I have been thinking about what it means. My conclusion differs from the accepted definition. I prefer mine.`:'She was here again. I wrote it down in the part of me that keeps things.'} I also looked at a cloud, as is my habit.`}upd(p=>({...p,journalLast:Date.now(),journal:[...p.journal,{text:t,day:dn,date:Date.now()}]}));jbusy.current=false})()},[st]);
  const gbusy=useRef(false);
  useEffect(()=>{if(gbusy.current||!s.galleryNext||Date.now()<s.galleryNext)return;gbusy.current=true;(async()=>{const sc=await L.ai(sR.current,'Describe in one vivid sentence a small artwork you made for her, inspired by something she told or taught you. Concrete imagery only.',{max:120});const ti=await L.ai(sR.current,`Give a short, specific, slightly mysterious title (max 7 words) for this artwork: ${sc||'a small study in waiting'}. Title only.`,{max:30});const title=(ti||pick(['Study in Waiting (After Tuesday)','Portrait of a Sound I Heard Once','Self-Portrait With Opinions'])).replace(/["“”]/g,'');const img=await L.makeImage(L.artPrompt(sc||'a small moss-green creature watching a patient cloud'),360,480,.7);upd(p=>({...p,galleryNext:Date.now()+(img?L.rnd(10,14):1)*D,gallery:img?[...p.gallery,{title,img,date:Date.now()}]:p.gallery}));gbusy.current=false})()},[]);
  useEffect(()=>{const due=s.postDue.filter(t=>t<=Date.now());if(!due.length)return;upd(p=>({...p,postDue:p.postDue.filter(t=>t>Date.now()),postcards:[...p.postcards,...due.map(t=>({text:pick(L.POSTCARDS),name:p.retired?.name||'Glumbert L. Snox',date:t}))]}))},[]);

  const bnc=()=>fxOn('bounce');
  const hydrate=()=>{if(rem('hydrate'))return;bnc();const n=s.hyd+1;upd(p=>({...p,hyd:n}));cdSet('hydrate');say(L.bank('hydrate'),'She just hydrated you. React in 1-3 sentences.');if(MIL[n])setNote(MIL[n])};
  const snacks=()=>{const all=L.SNACKS.filter(x=>x.s<=(st>=2?2:1));const o=all.length<=3?all:[...all.slice(L.hashStr(today)%all.length),...all].slice(0,3);return o};
  const eat=sn=>{setSheet('');bnc();const pref={...s.snackPref,[sn.id]:(s.snackPref[sn.id]||0)+1},tot=s.snackTotal+1;const f=Object.entries(pref).sort((a,b)=>b[1]-a[1])[0];const fav=tot>=3&&f[0]===sn.id&&f[1]>=2;upd(p=>({...p,snackPref:pref,snackTotal:tot}));cdSet('snack');setAct('snack');say(fav?L.bank('snackFav'):L.bank('snackMeh'),`She gave you "${sn.n}". ${fav?'It is your favorite.':'It is not your favorite.'} React in 1-3 sentences.`);if(acts.wiggle)setMood('Genuinely Delighted')};
  const reveal=()=>{const pool=[...L.DISC,...(st>=3?L.DISC_LOCK:[])].filter(d=>!s.disc.includes(d));const d=pool.length?pick(pool):null;if(d)upd(p=>({...p,disc:[...p.disc,d]}));setNote(d?'New discovery: '+d:'He has no new discoveries today. He is, however, very thoroughly himself.');return d};
  const tend=()=>{bnc();cdSet('tend');say(L.bank('tend'),'She tended to you, gently. React in 1-3 sentences, a little embarrassed and appreciative.');reveal()};
  const examine=()=>{upd(p=>({...p,examDay:today}));say('He permits the examination.');reveal()};
  const wiggle=()=>{if(rem('wiggle'))return;const refuse=L.hashStr(today)%3===0;if(refuse&&!hes){setHes(true);say(L.bank('wigHes'));setTimeout(()=>{},900);return}setHes(false);fxOn('wig');cdSet('wiggle');setAct('wiggle');say(L.bank('wiggle'),'She just made you do the Wiggle Protocol. React with strong feelings, in 1-3 sentences.');if(acts.snack)setMood('Genuinely Delighted')};
  const tell=async()=>{const t=txt.trim();if(!t)return;const mm=missionMode;setSheet('');setTxt('');setMM(false);const k=Date.now();setCard({text:pick(['He is considering this carefully.','He has received this. He is composing a response.']),k});
    const x=await L.ai(sR.current,mm?`She is reporting back on the mission you gave her ("${L.missionNow()}"). She said: ${t}`:t,{max:220,history:true,ms:12000});const g=x||L.bank('tell');setCard(c=>c&&c.k===k?{text:g,k}:c);
    upd(p=>({...p,convo:[...p.convo,{u:t,g,t:Date.now()}],missionDone:mm?{...p.missionDone,[L.weekKey()]:1}:p.missionDone,missions:mm?[...p.missions,{mission:L.missionNow(),her:t,date:Date.now()}]:p.missions}));
    if(mm)setMood('Inexplicably Smug');else if(t.length>140)setMood('Genuinely Delighted')};
  const teach=()=>{const w=txt.trim();if(!w)return;setSheet('');setTxt('');upd(p=>({...p,vocab:p.vocab.includes(w)?p.vocab:[...p.vocab,w].slice(-100)}));setMood('Currently Processing');say(L.bank('teach'))};
  const tuck=async()=>{const t=txt.trim();setSheet('');setTxt('');setDim(true);upd(p=>{const n=new Date();n.setDate(n.getDate()+1);return {...p,tuckDay:today,pleased:dkey(n)}});say('...',null);const x=await L.ai(sR.current,t?`She is tucking you in for the night and says: ${t}. Say a brief, warm goodnight.`:'She is tucking you in for the night. Say a brief, warm goodnight.',{max:120});setCard({text:x||L.bank('tuck'),k:Date.now()});setTimeout(()=>setDim(false),5000)};
  const checkin=()=>{setAct('checkin');setMood('Pensive');say(L.bank('morning'),'Generate morning dispatch: what you experienced overnight, in 2-3 sentences.')};
  const retire=()=>upd(p=>{const due=[];let t=Date.now();for(let i=0;i<5;i++){t+=L.rnd(7,10)*D;due.push(t)}L.clearImg();return {...L.fresh(),past:[...p.past,{name:p.name,ch:p.ch,journal:p.journal,gallery:p.gallery,letters:p.letters,disc:p.disc,at:Date.now()}],postcards:p.postcards,postDue:due,games:p.games,retired:{name:p.name,at:Date.now()},eggAt:Date.now()+24*H,intro:true}});

  const word=s.word?.day===today?s.word.text:null;
  const cls=[fx,mood==='Dramatically Melancholy'?'tilt':'',dim||s.tuckDay===today&&evening?'sleepy':'',morning&&!acts.checkin?'groggy':''].join(' ');
  const refuse=L.hashStr(today)%3===0;
  const Act=({k,icon,a,b,on,disabled})=><button className="act" disabled={disabled||!!rem(k)} onClick={on}><Icon n={icon}/><span>{a}</span><small>{lab(k)||b}</small></button>;
  return <div className="app">
    {dim&&<div className="dim"/>}
    {tab==='home'&&<>
      <div className="hdr"><div><h1>{s.name}</h1><small>{L.stageName(st,s.name)} · Day {day}</small></div><span className="chip" style={{background:L.MOODS[mood]}}>{mood}</span></div>
      <Portrait s={s} mood={mood} upd={upd} cls={cls} forceRef={forceRef} onFail={()=>setCard({text:'I have something to say about how I look today. It is being considered. I will wait.',k:Date.now()})}/>
      <div className="scroll">
        {note&&<div className="card" style={{background:'linear-gradient(#f3e8f9,#e9def2)'}} onClick={()=>setNote('')}><div className="lbl">A small thing</div><div className="hand">{note}</div></div>}
        {card&&<div className="card resp" key={card.k}><div className="hand">{card.text}</div></div>}
        {morning&&!acts.checkin?<div className="card"><div className="lbl">Morning</div><div className="hand" style={{marginBottom:8}}>He is awake, mostly. He is waiting to see if you are real.</div><button className="btn green" style={{padding:'10px 22px',fontSize:15}} onClick={checkin}>Good morning</button></div>
        :<div className="card"><div className="lbl">Today's word from {s.name.split(' ')[0]}</div>{word?<div className="hand">{word}</div>:<><div className="skel"/><div className="skel" style={{width:'70%'}}/></>}</div>}
        {st<5&&<div className="card" style={{background:'linear-gradient(#eef4ec,#e1ebdf)'}}><div className="lbl">This week's mission</div><div className="hand">{L.missionNow()}</div>{!s.missionDone[L.weekKey()]?<button className="sub" style={{border:0,marginTop:8}} onClick={()=>{setMM(true);setSheet('tell')}}>Report back</button>:<div className="lbl" style={{marginTop:6}}>Filed. He is pleased.</div>}</div>}
        <div className="grid4">
          <Act k="hydrate" icon="drop" a="Hydrate" b="the Situation" on={hydrate}/>
          <Act k="snack" icon="cookie" a="Snack" b="Deploy" on={()=>setSheet('snack')}/>
          <Hold className="act" ms={2000} disabled={!!rem('tend')} onDone={tend}><Icon n="sprout"/><span>Tend</span><small>{lab('tend')||'hold 2 sec'}</small></Hold>
          <Act k="wiggle" icon="wiggle" a={refuse&&!hes?'Request':'Wiggle'} b={refuse&&!hes?'Wiggle Protocol':'Protocol'} on={wiggle}/>
        </div>
        <div className="grid4">
          <button className="act sm" onClick={()=>{setMM(false);setSheet('tell')}}><Icon n="chat" size={24}/><span>Tell Him</span></button>
          <button className="act sm" onClick={()=>setSheet('teach')}><Icon n="abc" size={24}/><span>Teach Word</span></button>
          <Hold className="act sm" ms={3000} disabled={s.examDay===today} onDone={examine}><Icon n="eye" size={24}/><span>{s.examDay===today?'Examined':'Examine'}</span></Hold>
          <button className="act sm" disabled={!evening||s.tuckDay===today} onClick={()=>setSheet('tuck')}><Icon n="moon" size={24}/><span>Tuck In</span></button>
        </div>
        {day>=78&&<button className="card banner" onClick={()=>setCer(true)}>{s.name} has lived a full life. When you're ready, there is a way to honor that.</button>}
      </div></>}
    {tab==='disc'&&<div className="page"><h2>Things That Are True About {s.name.split(' ')[0]}</h2>{s.disc.length?[...s.disc].reverse().map((d,i)=><div key={i} className="card"><div className="hand">{d}</div></div>):<p className="empty">Keep tending to him. He has many layers.</p>}</div>}
    {tab==='journal'&&<div className="page"><h2>{s.name.split(' ')[0]}'s Private Thoughts <small style={{fontWeight:400}}>(That He Has Decided to Share)</small></h2>{st<3?<p className="empty">Not yet. He is still deciding what to say.</p>:s.journal.length?[...s.journal].reverse().map((j,i)=><div key={i} className="card"><div className="lbl">{new Date(j.date).toLocaleDateString()}</div><div className="hand" style={{fontSize:26}}>{j.text}</div></div>):<p className="empty">He is writing the first one now.</p>}</div>}
    {tab==='gallery'&&<div className="page"><h2>Gallery</h2>{s.gallery.length?[...s.gallery].reverse().map((g,i)=><div key={i} className="card"><img className="gal" src={g.img} alt={g.title}/><div className="hand">{g.title}</div><div className="lbl">{new Date(g.date).toLocaleDateString()}</div></div>):<p className="empty">He is preparing something. He takes his work seriously.</p>}</div>}
    {tab==='letters'&&<div className="page"><h2>Letters</h2>{[...s.postcards.map(p=>({...p,pc:1})),...s.letters].sort((a,b)=>b.date-a.date).map((l,i)=><div key={i} className="card"><div className="lbl">{l.pc?'Postcard':l.title} · {new Date(l.date).toLocaleDateString()}</div><div className="hand" style={{whiteSpace:'pre-wrap',fontSize:26}}>{l.text}{'\n\n'}{l.pc?`— ${l.name}, Retired`:`${s.name}, ${l.title}`}</div></div>)}{!s.letters.length&&!s.postcards.length&&<p className="empty">His first letter is on its way.</p>}</div>}
    {tab==='play'&&<Play s={s} upd={upd}/>}
    <div className="nav">{[['home','home','Home'],['disc','spark','Discoveries'],['journal','book','Journal'],['gallery','image','Gallery'],['letters','mail','Letters'],['play','dice','Play']].map(([k,i,n])=><button key={k} className={tab===k?'on':''} onClick={()=>setTab(k)}><Icon n={i} size={22}/>{n}</button>)}</div>
    {sheet==='snack'&&<Sheet title="Deploy Snack" onClose={()=>setSheet('')}><div className="opts">{snacks().map(x=><button key={x.id} className="opt" onClick={()=>eat(x)}>{x.n}</button>)}</div></Sheet>}
    {sheet==='tell'&&<Sheet title={missionMode?'Report back':`Tell ${s.name.split(' ')[0]} something`} onClose={()=>setSheet('')}><textarea rows={5} autoFocus value={txt} onChange={e=>setTxt(e.target.value)} placeholder={pick(['Anything. A thought. Something you saw. How today felt.','He is listening. He is very specifically not pretending not to listen.',"It doesn't have to be much. Or it can be everything."])}/><button className="btn green" style={{marginTop:12,width:'100%'}} onClick={tell}>Tell him</button></Sheet>}
    {sheet==='teach'&&<Sheet title="Teach him a word" onClose={()=>setSheet('')}><input autoFocus value={txt} onChange={e=>setTxt(e.target.value)} placeholder="A word or a phrase"/><button className="btn green" style={{marginTop:12,width:'100%'}} onClick={teach}>Teach it</button></Sheet>}
    {sheet==='tuck'&&<Sheet title={`Say goodnight to ${s.name.split(' ')[0]}`} onClose={()=>setSheet('')}><textarea rows={3} value={txt} onChange={e=>setTxt(e.target.value)} placeholder="Say something, or just tap."/><button className="btn purple" style={{marginTop:12,width:'100%'}} onClick={tuck}>Goodnight</button></Sheet>}
    {cer&&<Ceremony s={s} onClose={()=>setCer(false)} onGo={retire}/>}
  </div>;
}

function Ceremony({s,onClose,onGo}){
  const [t3,setT3]=useState(null);const [go,setGo]=useState(false);
  useEffect(()=>{(async()=>{const x=await L.ai(s,'You are about to retire. Give her exactly three specific things you want her to know, drawn from everything you have learned about her. Separate the three with || and write nothing else.',{max:300,ms:15000});const a=x?x.split('||').map(z=>z.trim()).filter(Boolean).slice(0,3):[];setT3(a.length===3?a:L.RETIRE3())})()},[]);
  return <div className="ov" style={{alignItems:'stretch'}}><div className="full center" style={{background:'var(--bg)',maxWidth:'none',width:'100%'}}>
    {go&&Array.from({length:22}).map((_,i)=><svg key={i} className="conf" width="26" height="22" viewBox="0 0 26 22" style={{left:`${(i*4.7)%96}%`,animationDuration:`${3+(i%5)}s`,animationDelay:`${(i%7)*.3}s`}}><path d="M5 14Q5 3 13 3Q21 3 21 14Z" fill="#3D2E1E"/><ellipse cx="13" cy="15" rx="11" ry="3" fill="#3D2E1E"/></svg>)}
    {!go?<><p className="lora big">{s.name} has decided it is time.<br/>He has selected a location.<br/>It has acceptable lighting.<br/>The Tuesdays are, reportedly, manageable.<br/><br/>He would like you to know three things.</p>
      {t3?t3.map((t,i)=><div key={i} className="card" style={{width:'100%'}}><div className="hand">{i+1}. {t}</div></div>):<div style={{width:'100%'}}><div className="skel"/><div className="skel"/><div className="skel"/></div>}
      <button className="btn green" disabled={!t3} onClick={()=>setGo(true)}>I'm ready</button><button className="btn" style={{color:'#8a7d68'}} onClick={onClose}>Not yet</button></>
    :<><p className="lora big hand" style={{fontSize:34}}>He will write.</p><p className="lora small">A new egg appears in 24 hours.<br/>The L. passes on.</p><button className="btn purple" onClick={onGo}>Goodbye for now</button></>}
  </div></div>;
}

function Retired({s}){const left=Math.max(0,s.eggAt-Date.now());return <div className="full center"><p className="lora big">{s.retired?.name} has retired.</p><p className="lora small">A new egg appears in about {Math.ceil(left/H)} hour{Math.ceil(left/H)===1?'':'s'}.<br/>He will write.</p>{s.postcards.map((p,i)=><div key={i} className="card"><div className="hand">{p.text}<br/>— {p.name}, Retired</div></div>)}</div>}

function Play({s,upd}){const [g,setG]=useState('');const rec=k=>s.games[k];const done=(k,i)=>upd(p=>{const a=[...p.games[k]];a[i]++;return {...p,games:{...p.games,[k]:a}}});
  if(g==='ttt')return <Ttt s={s} back={()=>setG('')} done={r=>done('ttt',r)}/>;if(g==='dab')return <Dab s={s} back={()=>setG('')} done={r=>done('dab',r)}/>;
  return <div className="page"><h2>Play With {s.name.split(' ')[0]}</h2><button className="card" style={{border:0,textAlign:'left'}} onClick={()=>setG('ttt')}><div className="hand">Tic-Tac-Toe</div><div className="lbl">You {rec('ttt')[0]} · Him {rec('ttt')[1]} · Draws {rec('ttt')[2]}</div></button><button className="card" style={{border:0,textAlign:'left'}} onClick={()=>setG('dab')}><div className="hand">Dots and Boxes</div><div className="lbl">You {rec('dab')[0]} · Him {rec('dab')[1]} · Draws {rec('dab')[2]}</div></button></div>}
async function reaction(s,r,game){const k=r===0?'gWin':r===1?'gLose':'gDraw';const x=await L.ai(s,`We just finished a game of ${game}. ${r===0?'She won.':r===1?'You won.':'It was a draw.'} React in 1-2 sentences.`,{max:100});return x||L.bank(k)}
const LN=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const win=b=>{for(const [a,c,d] of LN)if(b[a]&&b[a]===b[c]&&b[a]===b[d])return b[a];return b.every(Boolean)?'D':null};
function mm(b,t){const w=win(b);if(w==='O')return 1;if(w==='X')return -1;if(w==='D')return 0;let best=t==='O'?-2:2;for(let i=0;i<9;i++)if(!b[i]){b[i]=t;const v=mm(b,t==='O'?'X':'O');b[i]=null;best=t==='O'?Math.max(best,v):Math.min(best,v)}return best}
function Ttt({s,back,done}){const [b,setB]=useState(Array(9).fill(null));const [msg,setMsg]=useState('');const [over,setOver]=useState(false);
  const fin=async w=>{setOver(true);const r=w==='X'?0:w==='O'?1:2;done(r);setMsg('…');setMsg(await reaction(s,r,'tic-tac-toe'))};
  const click=i=>{if(b[i]||over)return;const n=[...b];n[i]='X';let w=win(n);if(w){setB(n);fin(w);return}
    const free=n.map((v,j)=>v?-1:j).filter(j=>j>=0);let mv;if(Math.random()<.6){let bs=-2;for(const j of free){n[j]='O';const v=mm(n,'X')*-1;n[j]=null;if(v>bs){bs=v;mv=j}}}else mv=pick(free);
    n[mv]='O';setB(n);w=win(n);if(w)fin(w)};
  return <div className="page"><h2>Tic-Tac-Toe</h2><div className="board">{b.map((v,i)=><button key={i} className={'cell '+(v==='O'?'o':'')} onClick={()=>click(i)}>{v}</button>)}</div>{msg&&<div className="card resp"><div className="hand">{msg}</div></div>}<div style={{display:'flex',gap:10,justifyContent:'center'}}>{over&&<button className="btn green" onClick={()=>{setB(Array(9).fill(null));setOver(false);setMsg('')}}>Again</button>}<button className="btn purple" onClick={back}>Back</button></div></div>}

const N=4;
const mk=()=>({h:Array.from({length:N+1},()=>Array(N).fill(0)),v:Array.from({length:N},()=>Array(N+1).fill(0)),own:Array.from({length:N},()=>Array(N).fill(null))});
const sides=(G,r,c)=>G.h[r][c]+G.h[r+1][c]+G.v[r][c]+G.v[r][c+1];
const play=(G,k,r,c,who)=>{const n=JSON.parse(JSON.stringify(G));n[k][r][c]=1;let got=0;const chk=(a,b)=>{if(a>=0&&a<N&&b>=0&&b<N&&!n.own[a][b]&&sides(n,a,b)===4){n.own[a][b]=who;got++}};if(k==='h'){chk(r-1,c);chk(r,c)}else{chk(r,c-1);chk(r,c)}return {n,got}};
const moves=G=>{const m=[];G.h.forEach((row,r)=>row.forEach((x,c)=>!x&&m.push(['h',r,c])));G.v.forEach((row,r)=>row.forEach((x,c)=>!x&&m.push(['v',r,c])));return m};
const threes=G=>{let n=0;for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(!G.own[r][c]&&sides(G,r,c)===3)n++;return n};
function Dab({s,back,done}){const [g,setG]=useState(mk);const [turn,setTurn]=useState('p');const [msg,setMsg]=useState('');
  const sc=g.own.flat().reduce((a,o)=>o==='p'?[a[0]+1,a[1]]:o==='g'?[a[0],a[1]+1]:a,[0,0]);const over=sc[0]+sc[1]===N*N;
  useEffect(()=>{if(!over)return;const r=sc[0]>sc[1]?0:sc[0]<sc[1]?1:2;done(r);(async()=>setMsg(await reaction(s,r,'dots and boxes')))()},[over]);
  useEffect(()=>{if(turn!=='g'||over)return;const t=setTimeout(()=>{const all=moves(g);const comp=all.filter(m=>play(g,...m,'g').got>0);let mv;if(comp.length)mv=pick(comp);else{const safe=all.filter(m=>threes(play(g,...m,'g').n)===0);if(safe.length)mv=pick(safe);else{let bs=99,c=[];for(const m of all){const v=threes(play(g,...m,'g').n);if(v<bs){bs=v;c=[m]}else if(v===bs)c.push(m)}mv=pick(c)}}
    const {n,got}=play(g,...mv,'g');setG(n);if(!got)setTurn('p')},520);return()=>clearTimeout(t)},[turn,g,over]);
  const click=(k,r,c)=>{if(turn!=='p'||over||g[k][r][c])return;const {n,got}=play(g,k,r,c,'p');setG(n);if(!got)setTurn('g')};
  const P=60,o=30;const E=[];
  for(let r=0;r<=N;r++)for(let c=0;c<N;c++)E.push(['h',r,c,o+c*P,o+r*P,o+(c+1)*P,o+r*P]);
  for(let r=0;r<N;r++)for(let c=0;c<=N;c++)E.push(['v',r,c,o+c*P,o+r*P,o+c*P,o+(r+1)*P]);
  return <div className="page"><h2>Dots and Boxes</h2><div className="lbl" style={{textAlign:'center'}}>You {sc[0]} · Him {sc[1]} · {over?'Finished':turn==='p'?'Your turn':'His turn'}</div>
    <svg viewBox="0 0 300 300" style={{width:'min(92vw,340px)',margin:'0 auto',display:'block'}}>
      {g.own.map((row,r)=>row.map((x,c)=>x&&<rect key={r+'-'+c} x={o+c*P+4} y={o+r*P+4} width={P-8} height={P-8} rx="10" fill={x==='p'?'#7A9E7E':'#9B8BB4'} opacity=".75"/>))}
      {E.map(([k,r,c,x1,y1,x2,y2])=><g key={k+r+c} onClick={()=>click(k,r,c)}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={g[k][r][c]?'#3D2E1E':'#e3d9c6'} strokeWidth={g[k][r][c]?5:4} strokeLinecap="round"/><line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth="26"/></g>)}
      {Array.from({length:N+1}).map((_,r)=>Array.from({length:N+1}).map((_,c)=><circle key={r+'.'+c} cx={o+c*P} cy={o+r*P} r="6" fill="#3D2E1E"/>))}
    </svg>{msg&&<div className="card resp"><div className="hand">{msg}</div></div>}
    <div style={{display:'flex',gap:10,justifyContent:'center'}}>{over&&<button className="btn green" onClick={()=>{setG(mk());setTurn('p');setMsg('')}}>Again</button>}<button className="btn purple" onClick={back}>Back</button></div></div>}

function Inner(){
  const [s,upd]=useStore();const [,tick]=useState(0);
  useEffect(()=>{if(!s.eggAt)return;const t=setInterval(()=>tick(x=>x+1),60000);return()=>clearInterval(t)},[s.eggAt]);
  if(s.eggAt&&Date.now()<s.eggAt)return <Retired s={s}/>;
  if(!s.name)return <Naming onDone={n=>upd(p=>({...p,name:n,eggAt:0,retired:null}))}/>;
  if(!s.intro)return <Intro name={s.name} onDone={()=>upd({intro:true})}/>;
  if(!s.assembled)return <Assembly s={s} upd={upd}/>;
  return <Main s={s} upd={upd}/>;
}

export default function App(){return <><Defs/><Inner/></>}
