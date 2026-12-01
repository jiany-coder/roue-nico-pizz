// Lots (poids = chances relatives). Garder les noms identiques à ceux de la roue (index.html).
const PRIZES=[{name:'Canette au choix',w:1},{name:'Dessert au choix',w:1}];
const MIN_REVIEW_MS=7000;
const json=(o,s=200,h={})=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json','cache-control':'no-store',...h}});
const ALPHA='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const genCode=()=>{const a=crypto.getRandomValues(new Uint8Array(4));return 'NP-'+[...a].map(x=>ALPHA[x%ALPHA.length]).join('');};
export async function onRequestPost({request,env}){
  const {token}=await request.json().catch(()=>({}));
  const raw=token&&await env.WHEEL.get('s:'+token);
  if(!raw)return json({error:'session'},400);
  const s=JSON.parse(raw);
  if(!s.review||Date.now()-s.review<MIN_REVIEW_MS)return json({error:'review'},403);
  await env.WHEEL.delete('s:'+token);
  const tot=PRIZES.reduce((a,p)=>a+p.w,0);
  let r=crypto.getRandomValues(new Uint32Array(1))[0]/4294967296*tot,i=0;
  while(i<PRIZES.length-1&&r>=PRIZES[i].w){r-=PRIZES[i].w;i++;}
  let code=genCode();
  for(let k=0;k<5&&await env.WHEEL.get('p:'+code);k++)code=genCode();
  await env.WHEEL.put('p:'+code,JSON.stringify({name:s.name,prize:PRIZES[i].name,at:Date.now(),redeemed:0}));
  return json({prize:PRIZES[i].name,code},200,{'set-cookie':'np_played=1; Max-Age=2592000; Path=/; Secure; SameSite=Lax'});
}
