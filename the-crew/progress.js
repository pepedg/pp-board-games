/* Progress is always kept in the browser. With an API address it is also shared by username.
   Entry per mission: {tries, done, at}. The newest change to a mission wins. */
import {API} from './config.js?v=1';
const KEY='the-crew';
let mem={who:'',players:{}};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.players)mem=s}catch{}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(mem))}catch{}};
const id=n=>n.toLowerCase();
export const validName=n=>/^[\p{L}\p{N}_-]{2,20}$/u.test(n);
export const current=()=>mem.who;
export const names=()=>Object.values(mem.players).map(p=>p.name).filter(Boolean);
export const load=(n=mem.who)=>mem.players[id(n)]?.missions||{};
export function save(mission,e){
  const p=mem.players[id(mem.who)]??={name:mem.who,missions:{}};
  p.missions[mission]={tries:e.tries,done:e.done,at:Date.now()};store();
}
export function pick(name){
  const k=id(name);
  if(!mem.players[k]){
    /* progress made before choosing a username moves to the first one chosen */
    mem.players[k]={name,missions:mem.who?{}:load('')};
    if(!mem.who)delete mem.players[''];
  }
  mem.who=mem.players[k].name;store();
}
export function merge(a,b){const out={...a};for(const k in b)if(!out[k]||b[k].at>out[k].at)out[k]=b[k];return out}
/* returns true when something new arrived */
export async function sync(){
  if(!API||!mem.who)return false;
  const k=id(mem.who);
  try{
    const r=await fetch(`${API}/the-crew/${encodeURIComponent(k)}`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(mem.players[k].missions)});
    if(!r.ok)return false;
    const before=JSON.stringify(mem.players[k].missions);
    mem.players[k].missions=merge(mem.players[k].missions,await r.json());store();
    return before!==JSON.stringify(mem.players[k].missions);
  }catch{return false}
}
