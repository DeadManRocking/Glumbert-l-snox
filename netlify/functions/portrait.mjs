const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json'}});
const b64=async(res)=>{const buf=Buffer.from(await res.arrayBuffer());const ct=res.headers.get('content-type')||'image/jpeg';return `data:${ct.split(';')[0]};base64,${buf.toString('base64')}`};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
export default async (req)=>{
  if(req.method!=='POST')return J({error:'method'},405);
  let b;try{b=await req.json()}catch{return J({error:'bad'},400)}
  const key=process.env.IMAGE_API_KEY;if(!key)return J({error:'nokey'},500);
  const prov=process.env.IMAGE_PROVIDER||(key.startsWith('r8_')?'replicate':key.startsWith('hf_')?'hf':'replicate');
  try{
    if(prov==='replicate'){
      const H={Authorization:`Bearer ${key}`,'content-type':'application/json'};
      let d;
      if(b.poll){ if(!String(b.poll).startsWith('https://api.replicate.com/'))return J({error:'bad'},400); d=await (await fetch(b.poll,{headers:H})).json(); }
      else{
        const prompt=String(b.prompt||'').slice(0,2500);if(!prompt)return J({error:'empty'},400);
        const r=await fetch('https://api.replicate.com/v1/models/black-forest-labs/flux-schnell/predictions',{method:'POST',headers:{...H,Prefer:'wait=7'},body:JSON.stringify({input:{prompt,aspect_ratio:'3:4',num_outputs:1,output_format:'jpg',output_quality:85}})});
        d=await r.json(); if(!r.ok&&!d.id)return J({error:'upstream',detail:d.detail||''},502);
      }
      for(let i=0;i<3&&d.status&&!['succeeded','failed','canceled'].includes(d.status);i++){await sleep(1800);d=await (await fetch(d.urls.get,{headers:H})).json();}
      if(d.status==='succeeded'){const u=Array.isArray(d.output)?d.output[0]:d.output;const ir=await fetch(u);return J({image:await b64(ir)});}
      if(d.status==='failed'||d.status==='canceled')return J({error:'failed'},502);
      return J({pending:true,poll:d.urls.get});
    }
    if(prov==='hf'){
      const prompt=String(b.prompt||'').slice(0,2500);
      const r=await fetch('https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell',{method:'POST',headers:{Authorization:`Bearer ${key}`,'content-type':'application/json',Accept:'image/jpeg'},body:JSON.stringify({inputs:prompt,parameters:{width:768,height:1024}})});
      if(!r.ok)return J({error:'upstream'},502);
      return J({image:await b64(r)});
    }
    return J({error:'provider'},500);
  }catch(e){return J({error:'fail'},502)}
};
