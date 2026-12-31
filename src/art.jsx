import React from 'react';
const O='rgba(32,20,10,.62)';
const GR={assertively_round:'tan',suspicious_rectangle:'green',lumpy_oval:'purple'};
const BASE={tan:'#C9A06A',green:'#6E9A76',purple:'#9684B5'};
const PATH={assertively_round:'M100 40C152 38 178 82 176 130C174 184 142 216 98 216C54 216 22 184 24 132C26 80 50 42 100 40Z',suspicious_rectangle:'M58 46C80 40 124 40 146 46C158 62 166 120 170 176C172 200 160 216 140 218C110 222 80 222 58 218C40 214 30 200 32 176C36 120 46 60 58 46Z',lumpy_oval:'M92 36C128 30 168 70 172 124C176 176 150 220 104 222C56 224 22 190 26 138C30 96 56 70 70 62C74 44 80 38 92 36Z'};
const dash={fill:'none',stroke:'#B9A9D6',strokeWidth:3,strokeDasharray:'7 6',className:'dashy'};
const ln={stroke:O,strokeWidth:2.8,strokeLinecap:'round',strokeLinejoin:'round'};
export function Defs(){return <svg width="0" height="0" style={{position:'absolute'}} aria-hidden="true"><defs>
{[['tan','#F0D9AE','#B58C56','#6B4A28'],['green','#C3E0BE','#6E9A76','#2F4F37'],['purple','#DCCFF0','#9684B5','#4E3D74']].map(([n,a,b,c])=><radialGradient key={n} id={'gl-'+n} cx="38%" cy="30%" r="85%"><stop offset="0" stopColor={a}/><stop offset=".55" stopColor={b}/><stop offset="1" stopColor={c}/></radialGradient>)}
<radialGradient id="gl-shade" cx="50%" cy="45%" r="62%"><stop offset=".55" stopColor="#1b0f05" stopOpacity="0"/><stop offset="1" stopColor="#1b0f05" stopOpacity=".55"/></radialGradient>
<radialGradient id="gl-belly" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#FFEAA8" stopOpacity=".9"/><stop offset="1" stopColor="#FFC66B" stopOpacity="0"/></radialGradient>
<radialGradient id="gl-sclera" cx="40%" cy="35%" r="75%"><stop offset="0" stopColor="#FFFEF8"/><stop offset="1" stopColor="#D8CCB2"/></radialGradient>
<radialGradient id="gl-iris" cx="45%" cy="40%" r="70%"><stop offset="0" stopColor="#9BEBD8"/><stop offset=".55" stopColor="#2E8C8C"/><stop offset="1" stopColor="#0F3A47"/></radialGradient>
<linearGradient id="gl-hatdark" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#6A5240"/><stop offset="1" stopColor="#1E140C"/></linearGradient>
<radialGradient id="gl-hatpurple" cx="40%" cy="30%" r="80%"><stop offset="0" stopColor="#CDBDEA"/><stop offset="1" stopColor="#5E4B88"/></radialGradient>
<radialGradient id="gl-hatrose" cx="40%" cy="30%" r="80%"><stop offset="0" stopColor="#F3BEB3"/><stop offset="1" stopColor="#A04F49"/></radialGradient>
<radialGradient id="gl-gums" cx="50%" cy="30%" r="80%"><stop offset="0" stopColor="#EFA498"/><stop offset="1" stopColor="#8A3A3A"/></radialGradient>
<filter id="gl-soft" x="-35%" y="-35%" width="170%" height="170%"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5"/></filter>
<filter id="gl-noise" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="9" result="t"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 .1 0 0 0 0 .06 0 0 0 0 .02 0 0 0 1.4 -.45" result="d"/><feComposite in="d" in2="SourceAlpha" operator="in"/></filter>
<filter id="gl-blur"><feGaussianBlur stdDeviation="5"/></filter><filter id="gl-blur2"><feGaussianBlur stdDeviation="2.2"/></filter>
</defs></svg>}
const Eye=({x,y,rx,ry,ir,dx=0,dy=0})=><g><ellipse cx={x} cy={y} rx={rx} ry={ry} fill="url(#gl-sclera)" {...ln} strokeWidth="2.4"/><circle cx={x+dx} cy={y+dy} r={ir} fill="url(#gl-iris)"/><circle cx={x+dx} cy={y+dy} r={ir*.52} fill="#07161C"/><circle cx={x+dx-ir*.36} cy={y+dy-ir*.38} r={ir*.28} fill="#fff" opacity=".95"/><circle cx={x+dx+ir*.4} cy={y+dy+ir*.42} r={ir*.12} fill="#fff" opacity=".7"/><path d={`M${x-rx} ${y-ry*.1}Q${x} ${y-ry*1.6} ${x+rx} ${y-ry*.1}Q${x} ${y-ry*.5} ${x-rx} ${y-ry*.1}Z`} fill="#000" opacity=".25"/></g>;
const Eyes=({t})=>{
  if(t==='three_googly')return <g><Eye x={70} y={106} rx={13} ry={13} ir={8} dx={3} dy={2}/><Eye x={104} y={95} rx={16} ry={16} ir={10} dx={-3} dy={3}/><Eye x={134} y={114} rx={10} ry={10} ir={6} dx={2} dy={-2}/><path {...ln} d="M134 103l-3-8M139 105l2-8" fill="none"/></g>;
  if(t==='one_enormous')return <g><Eye x={100} y={112} rx={33} ry={33} ir={22}/><circle cx="100" cy="112" r="15.5" fill="none" stroke="#fff" strokeOpacity=".3" strokeWidth="1.6"/><path {...ln} d="M70 74Q100 58 130 74" fill="none" strokeWidth="5"/></g>;
  return <g><Eye x={72} y={110} rx={18} ry={11} ir={7.5} dy={3}/><Eye x={128} y={110} rx={18} ry={11} ir={7.5} dy={3}/><path d="M53 106Q72 90 91 104L91 96Q72 82 53 96Z" fill="#2b1e12" opacity=".85"/><path d="M147 106Q128 90 109 104L109 96Q128 82 147 96Z" fill="#2b1e12" opacity=".85"/></g>;
};
const Mouth=({t})=>{
  if(t==='enthusiastic_gums')return <g><path d="M68 150Q100 198 132 150Z" fill="url(#gl-gums)" {...ln}/><path d="M80 154v7M92 157v8M104 157v8M116 154v7" stroke="#FFF8EA" strokeWidth="4.5" strokeLinecap="round"/></g>;
  if(t==='smirk')return <path {...ln} strokeWidth="3.4" d="M78 164Q98 167 112 162Q122 158 128 147" fill="none"/>;
  return <path {...ln} strokeWidth="3.4" d="M84 169Q100 158 116 169" fill="none"/>;
};
const Tube=({d,c})=><g fill="none" strokeLinecap="round" filter="url(#gl-soft)"><path d={d} stroke={O} strokeWidth="14"/><path d={d} stroke={c} strokeWidth="8.5"/><path d={d} stroke="#fff" strokeOpacity=".3" strokeWidth="2.2" transform="translate(-1.6 -1.6)"/></g>;
const Limbs=({t,c})=>{
  if(t==='four_arms')return <g><Tube c={c} d="M34 128Q4 118 6 90"/><Tube c={c} d="M166 128Q196 118 194 90"/><Tube c={c} d="M32 168Q12 180 20 202"/><Tube c={c} d="M168 168Q188 180 180 202"/></g>;
  if(t==='wing_arm_question')return <g><g filter="url(#gl-soft)"><path {...ln} d="M36 140Q0 128 4 92Q22 104 26 114Q16 96 24 82Q36 100 40 112Q40 124 36 140Z" fill="#EAD9A8"/><path d="M30 128Q14 112 12 98M34 122Q26 108 26 94" stroke={O} strokeWidth="1.6" fill="none"/></g><Tube c={c} d="M168 150Q194 160 188 190"/><text x="100" y="246" textAnchor="middle" fontSize="30" fontFamily="Comfortaa,sans-serif" fontWeight="700" fill="#F3E7C4" stroke={O} strokeWidth="2" paintOrder="stroke" className="qm">?</text></g>;
  return <g><Tube c={c} d="M32 150Q6 160 12 190"/><Tube c={c} d="M168 150Q194 160 188 190"/></g>;
};
const Felt=({d})=><path d={d} fill="#000" filter="url(#gl-noise)" opacity=".45"/>;
const Hat=({t})=>{
  if(t==='enormous_beret'){const d='M38 48Q26 8 94 10Q170 10 158 44Q108 56 38 48Z';return <g filter="url(#gl-soft)"><path d={d} fill="url(#gl-hatpurple)" {...ln}/><Felt d={d}/><ellipse cx="78" cy="22" rx="26" ry="7" fill="#fff" opacity=".25" filter="url(#gl-blur2)"/><circle cx="94" cy="8" r="4.5" fill="#7A66A6" {...ln}/></g>}
  if(t==='inexplicable_hat'){const d='M60 46Q48 8 84 20Q92 -6 118 16Q152 8 140 46Q100 58 60 46Z';return <g filter="url(#gl-soft)"><path d={d} fill="url(#gl-hatrose)" {...ln}/><Felt d={d}/><ellipse cx="86" cy="24" rx="16" ry="6" fill="#fff" opacity=".3" filter="url(#gl-blur2)"/></g>}
  const d='M66 46Q66 4 100 4Q134 4 134 46Z';return <g transform="rotate(3 100 46)" filter="url(#gl-soft)"><path d={d} fill="url(#gl-hatdark)" {...ln}/><Felt d={d}/><path d="M68 34H132" stroke="#D9B876" strokeWidth="4"/><ellipse cx="100" cy="46" rx="46" ry="7.5" fill="url(#gl-hatdark)" {...ln}/><ellipse cx="86" cy="16" rx="12" ry="5" fill="#fff" opacity=".28" filter="url(#gl-blur2)"/></g>;
};
export function Creature({ch={},ghost=false,className=''}){
  const g=GR[ch.body]||'tan',c=BASE[g],P=PATH[ch.body];
  return <svg viewBox="-6 -10 212 270" className={'creature '+className} aria-hidden="true">
    <ellipse cx="100" cy="228" rx="64" ry="9" fill="#000" opacity=".4" filter="url(#gl-blur)"/>
    {ch.limb?<Limbs t={ch.limb} c={c}/>:ghost&&<path {...dash} d="M30 150Q8 160 12 190M170 150Q192 160 188 190"/>}
    {ch.body?<g filter="url(#gl-soft)"><path d={P} fill={`url(#gl-${g})`}/><path d={P} fill="url(#gl-shade)"/><path d={P} fill="#000" filter="url(#gl-noise)" opacity=".5"/><ellipse cx="100" cy="172" rx="44" ry="32" fill="url(#gl-belly)"/><ellipse cx="76" cy="82" rx="30" ry="15" fill="#fff" opacity=".3" transform="rotate(-22 76 82)" filter="url(#gl-blur2)"/><path d={P} fill="none" {...ln}/></g>:ghost&&<path {...dash} d={PATH.assertively_round}/>}
    {ch.eye?<Eyes t={ch.eye}/>:ghost&&<g><circle {...dash} cx="72" cy="108" r="14"/><circle {...dash} cx="128" cy="108" r="14"/></g>}
    {ch.mouth?<Mouth t={ch.mouth}/>:ghost&&<path {...dash} d="M82 164H118"/>}
    {ch.hat?<Hat t={ch.hat}/>:ghost&&<path {...dash} d="M62 44Q62 8 100 8Q138 8 138 44"/>}
  </svg>;
}
export function Thumb({k,v}){
  if(k==='body')return <Creature ch={{body:v}}/>;
  if(k==='limb')return <Creature ch={{body:'assertively_round',limb:v}}/>;
  const vb={eye:'30 62 140 100',mouth:'50 130 100 70',hat:'20 -6 160 70'}[k];
  return <svg viewBox={vb} className="creature" aria-hidden="true">{k==='eye'&&<Eyes t={v}/>}{k==='mouth'&&<Mouth t={v}/>}{k==='hat'&&<Hat t={v}/>}</svg>;
}
const P={drop:'M12 3C12 3 5 11 5 15a7 7 0 0 0 14 0C19 11 12 3 12 3Z',cookie:'M12 3a9 9 0 1 0 9 9 4 4 0 0 1-4-4 4 4 0 0 1-5-5ZM8.5 11h.01M12 16h.01M15.5 13h.01M9 15.5h.01',sprout:'M12 21V11M12 13C12 8 8 6 4 6c0 4 3 7 8 7M12 15c0-4 3-6 8-6 0 4-3 6-8 6',wiggle:'M3 12q2-8 4 0t4 0 4 0 4 0',eye:'M2 12C5 6 19 6 22 12C19 18 5 18 2 12ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',chat:'M4 5h16v11H9l-5 4Z',abc:'M4 19L9 5l5 14M6 14h6M18 8v10',moon:'M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10Z',home:'M3 11L12 3l9 8v10H3ZM9 21v-7h6v7',spark:'M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z',book:'M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4ZM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6Z',image:'M3 5h18v14H3ZM3 16l5-5 4 4 3-3 6 6M16 9h.01',mail:'M3 6h18v12H3ZM3 7l9 7 9-7',dice:'M4 4h16v16H4ZM8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01',map:'M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2ZM9 4v14M15 6v14'};
export const Icon=({n,size=28})=><svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={P[n]}/></svg>;
