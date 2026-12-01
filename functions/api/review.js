const json=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json','cache-control':'no-store'}});
export async function onRequestPost({request,env}){
  const {token}=await request.json().catch(()=>({}));
  const raw=token&&await env.WHEEL.get('s:'+token);
  if(!raw)return json({error:'session'},400);
  const s=JSON.parse(raw);
  if(!s.review){s.review=Date.now();await env.WHEEL.put('s:'+token,JSON.stringify(s),{expirationTtl:3600});}
  return json({ok:true});
}
