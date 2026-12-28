/* Progress is kept in this browser only. Per mission: {tries, done}. */
const KEY='the-crew-progress',OLD='the-crew';
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const put=v=>{try{localStorage.setItem(KEY,JSON.stringify(v))}catch{}};
let missions=get(KEY);
if(!missions){
  /* The first version kept progress per username. Take over the one last used, or else the furthest one.
     The old entry is left alone, so nothing is lost if there were several. */
  const old=get(OLD),all=Object.values(old?.players||{}).map(p=>p.missions||{});
  const done=m=>Object.values(m).filter(e=>e.done).length;
  const last=old?.players?.[(old.who||'').toLowerCase()]?.missions;
  missions=last&&Object.keys(last).length?last:all.sort((a,b)=>done(b)-done(a))[0]||{};
  if(Object.keys(missions).length)put(missions);
}
export const load=()=>missions;
export function save(mission,e){missions[mission]={tries:e.tries,done:e.done};put(missions);navigator.storage?.persist?.().catch(()=>{})}
