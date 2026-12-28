/* Shared progress for the game guides. No login: whoever knows a username can read and change it.
   POST /the-crew/:username  body {"12":{"tries":3,"done":true,"at":1798000000000}, ...}
   Stores what is newer than the saved entry and returns the full progress. */
const NAME=/^[\p{L}\p{N}_-]{2,20}$/u, MISSIONS=50, MAX_PLAYERS=500;

export function clean(body,now){
  if(!body||typeof body!=='object'||Array.isArray(body))return null;
  const rows=[];
  for(const [k,e] of Object.entries(body)){
    const n=Number(k);
    if(!Number.isInteger(n)||n<1||n>MISSIONS||String(n)!==k||!e||typeof e!=='object')return null;
    if(!Number.isInteger(e.tries)||e.tries<0||e.tries>999||typeof e.done!=='boolean'||!Number.isSafeInteger(e.at)||e.at<0)return null;
    rows.push([n,e.tries,e.done?1:0,Math.min(e.at,now)]);
  }
  return rows;
}

export default {async fetch(req,env){
  const cors={'access-control-allow-origin':env.SITE,'vary':'origin'};
  const reply=(status,data)=>Response.json(data,{status,headers:cors});
  if(req.method==='OPTIONS')return new Response(null,{headers:{...cors,'access-control-allow-methods':'POST','access-control-allow-headers':'content-type','access-control-max-age':'86400'}});
  const m=/^\/the-crew\/([^/]+)$/.exec(new URL(req.url).pathname);
  if(!m)return reply(404,{error:'Not found'});
  if(req.method!=='POST')return reply(405,{error:'Use POST'});
  let name;try{name=decodeURIComponent(m[1]).toLowerCase()}catch{name=''}
  if(!NAME.test(name))return reply(400,{error:'Invalid username'});
  const {success}=await env.LIMIT.limit({key:req.headers.get('cf-connecting-ip')||'unknown'});
  if(!success)return reply(429,{error:'Too many requests'});
  if(Number(req.headers.get('content-length')||Infinity)>8000)return reply(413,{error:'Too large'});
  let rows;try{rows=clean(await req.json(),Date.now())}catch{rows=null}
  if(!rows)return reply(400,{error:'Invalid progress'});
  if(rows.length)await env.DB.prepare(
    `INSERT INTO crew_progress (player,mission,tries,done,at)
     SELECT ?1,json_extract(value,'$[0]'),json_extract(value,'$[1]'),json_extract(value,'$[2]'),json_extract(value,'$[3]') FROM json_each(?2)
     WHERE EXISTS (SELECT 1 FROM crew_progress WHERE player=?1) OR (SELECT COUNT(DISTINCT player) FROM crew_progress)<?3
     ON CONFLICT(player,mission) DO UPDATE SET tries=excluded.tries,done=excluded.done,at=excluded.at WHERE excluded.at>crew_progress.at`
  ).bind(name,JSON.stringify(rows),MAX_PLAYERS).run();
  const {results}=await env.DB.prepare('SELECT mission,tries,done,at FROM crew_progress WHERE player=?1').bind(name).all();
  return reply(200,Object.fromEntries(results.map(r=>[r.mission,{tries:r.tries,done:!!r.done,at:r.at}])));
}};
