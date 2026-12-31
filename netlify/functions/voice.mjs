const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json'}});
export default async (req)=>{
  if(req.method!=='POST')return J({error:'method'},405);
  let b;try{b=await req.json()}catch{return J({error:'bad'},400)}
  const key=process.env.GEMINI_API_KEY;if(!key)return J({error:'nokey'},500);
  const system=String(b.system||'').slice(0,7000);
  const contents=(Array.isArray(b.messages)?b.messages:[]).slice(-22).map(m=>({role:m.role==='assistant'?'model':'user',parts:[{text:String(m.content||'').slice(0,2500)}]}));
  if(!contents.length)return J({error:'empty'},400);
  const max=Math.min(Number(b.max)||300,1200);
  const models=[process.env.GEMINI_MODEL,'gemini-2.5-flash','gemini-3-flash','gemini-2.0-flash'].filter(Boolean);
  for(const m of models){
    try{
      const gc={maxOutputTokens:max,temperature:0.95};
      if(m.startsWith('gemini-2.5'))gc.thinkingConfig={thinkingBudget:0};
      const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`,{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':key},body:JSON.stringify({systemInstruction:{parts:[{text:system}]},contents,generationConfig:gc})});
      if(!r.ok)continue;
      const d=await r.json();
      const t=(d?.candidates?.[0]?.content?.parts||[]).map(p=>p.text||'').join('').trim();
      if(t)return J({text:t});
    }catch(e){}
  }
  return J({error:'fail'},502);
};
