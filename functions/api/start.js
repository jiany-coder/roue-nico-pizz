const json=(o,s=200,h={})=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json','cache-control':'no-store',...h}});
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
export async function onRequestPost({request,env}){
  const body=await request.json().catch(()=>({}));
  const name=String(body.name||'').trim().slice(0,30);
  if(!name)return json({error:'name'},400);
  if(/np_played=1/.test(request.headers.get('Cookie')||''))return json({error:'already'},409);
  const ip=request.headers.get('CF-Connecting-IP')||'x';
  const ik='ip:'+new Date().toISOString().slice(0,10)+':'+(await sha(ip)).slice(0,16);
  const n=parseInt(await env.WHEEL.get(ik)||'0',10);
  if(n>=10)return json({error:'limit'},429);
  await env.WHEEL.put(ik,String(n+1),{expirationTtl:90000});
  const token=crypto.randomUUID();
  await env.WHEEL.put('s:'+token,JSON.stringify({name,t:Date.now(),review:0}),{expirationTtl:3600});
  return json({token});
}
