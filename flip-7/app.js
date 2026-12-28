import {score,empty} from './score.js?v=1';
const $=s=>document.querySelector(s),app=$('#app'),root=document.documentElement;
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* The game is kept in this browser only.
   rounds: scores per player. current: hands of the round being played, by player. last: hands of the round before, for undo */
const KEY='flip-7',fresh=v=>({v,target:200,players:[],rounds:[],current:{},last:null,started:false});
let S=fresh(true);
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&Array.isArray(s.players)&&Array.isArray(s.rounds))S={...S,...s}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};

/* which edition the rules show */
const setView=v=>{root.dataset.view=v?'v':'o';document.querySelectorAll('#which button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===root.dataset.view))};
root.classList.add('js');$('#which').hidden=false;setView(S.v);
$('#which').onclick=e=>{const b=e.target.closest('button');if(!b)return;setView(b.dataset.view==='v');if(!locked()){S.v=b.dataset.view==='v';save();render()}};

let editing=null,hand=null,sure=false,flipped=null;
const locked=()=>S.rounds.length>0||Object.keys(S.current).length>0;
const total=i=>S.rounds.reduce((a,r)=>a+r[i],0);
const thirteens=()=>hand.nums.filter(n=>n===13).length;
const pts=n=>`${n} point${Math.abs(n)===1?'':'s'}`;
function result(){
  const t=S.players.map((_,i)=>total(i)),top=Math.max(...t);
  if(!S.rounds.length||top<S.target)return null;
  const who=S.players.filter((_,i)=>t[i]===top);
  return who.length===1?{name:who[0],top}:{tie:who};
}
const btn=(a,label,o={})=>`<button type="button" class="${o.c??'plain'}" data-a="${a}" data-v="${o.v??''}"${o.on===undefined?'':` aria-pressed="${o.on}"`}${o.off?' disabled':''}${o.l?` aria-label="${esc(o.l)}"`:''}>${label}</button>`;

function setup(){
  app.innerHTML=`<div class="panel"><h3>Who is playing?</h3>
  <div class="which" role="group" aria-label="Edition">${btn('ed','With a Vengeance',{c:'',v:1,on:S.v,off:locked()})}${btn('ed','Original',{c:'',v:0,on:!S.v,off:locked()})}</div>
  <h4>Players, in the order they sit</h4>
  <form class="row" id="add"><input id="name" aria-label="Player name" placeholder="Name" maxlength="20" autocomplete="off" enterkeyhint="done"><button class="plain">Add</button></form>
  <ul class="names">${S.players.map((p,i)=>`<li>${esc(p)}${btn('remove','Remove',{v:i,l:`Remove ${p}`})}</li>`).join('')}</ul>
  <h4><label for="target">Play to</label></h4><div class="row"><input id="target" type="number" inputmode="numeric" min="10" value="${S.target}" style="width:7rem"><span class="mute" style="margin:0">points. The rules say 200.</span></div>
  ${btn('start',S.rounds.length?'Back to the game':'Start the game',{c:'btn wide',off:S.players.length<1})}</div>
  <p class="saved mute">Names and scores are saved in this browser, on this device only.</p>`;
  $('#add').onsubmit=e=>{e.preventDefault();const n=$('#name').value.trim();if(!n)return $('#name').focus();S.players.push(n);S.rounds.forEach(r=>r.push(0));S.last=null;save();render();$('#name').focus()};
  $('#target').onchange=e=>{const n=parseInt(e.target.value,10);if(n>=10)S.target=n;else e.target.value=S.target;save()};
}
function board(){
  const w=result(),over=w&&w.name!==undefined,n=S.players.length;
  const order=S.players.map((_,i)=>i).sort((a,b)=>total(b)-total(a));
  const left=S.players.filter((_,i)=>!S.current[i]).length;
  app.innerHTML=`<div class="panel"><h3>${over?'Game over':`Round ${S.rounds.length+1}`}</h3>
  <p class="mute">${over?'Final scores.':`Tap a player to enter their cards. Playing to ${S.target}.`}</p>
  ${w?`<p class="win" role="status">${over?`${esc(w.name)} wins with ${pts(w.top)}!`:`${w.tie.map(esc).join(' and ')} are tied. Play another round.`}</p>`:''}
  ${order.map(i=>{const h=S.current[i],t=total(i),got=h&&score(h,S.v);
    return `<button type="button" class="pl" data-a="edit" data-v="${i}"${over?' disabled':''}><b>${esc(S.players[i])}${!over&&i===S.rounds.length%n?' <span class="deals">deals</span>':''}</b><span class="total">${t}</span><span class="${h?.bust?'bad':'mute'}">${h?(h.bust?'Bust':`${got<0?'−':'+'}${Math.abs(got)} this round`):over?`${pts(S.rounds.at(-1)[i])} in the last round`:'Not entered yet'}</span><span class="bar2"><i style="--w:${Math.max(0,Math.min(100,t/S.target*100))}%"></i></span></button>`}).join('')}
  ${over?btn('again','Play again, same players',{c:'btn wide'}):btn('finish',left?`Finish round (${left} to enter)`:'Finish round',{c:'btn wide',off:left>0})}
  <div class="row wide">${btn('undo','Undo last round',{off:!S.rounds.length})}${btn('players','Players')}</div>
  ${btn('reset',sure?'Tap again to erase everything':'New game',{c:'plain wide bad'})}
  ${S.rounds.length?`<div class="tbl"><table><caption>Rounds</caption><thead><tr><th scope="col">Round</th>${S.players.map(p=>`<th scope="col">${esc(p)}</th>`).join('')}</tr></thead><tbody>${S.rounds.map((r,k)=>`<tr><td>${k+1}</td>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:''}</div>`;
}
function picker(){
  const h=hand,full=h.nums.length===7,off=h.bust||h.typed!=null,s=score(h,S.v);
  const num=n=>btn('num',n,{c:flipped==='num'+n?'flip':'',v:n,on:h.nums.includes(n),off:off||(full&&!h.nums.includes(n))});
  app.innerHTML=`<div class="panel"><h3>${esc(S.players[editing])}</h3>
  <p class="big">${s}</p><p class="mute center" role="status">${h.typed!=null?'Typed by hand':h.bust?'Bust: nothing this round':full?'Flip 7! 15 extra points are included.':S.v&&h.nums.includes(0)?'The 0 needs a Flip 7 to score.':`${h.nums.length} of 7 number cards`}</p>
  <h4>Numbers</h4><div class="cards">${Array.from({length:S.v?14:13},(_,n)=>num(n)).join('')}${S.v?btn('lucky','2nd<br>13',{c:'sm'+(flipped==='lucky'?' flip':''),on:thirteens()===2,off:off||!thirteens()||(full&&thirteens()<2),l:'Second 13, with the Lucky 13'}):''}</div>
  <h4>Modifiers</h4><div class="cards mods">${[2,4,6,8,10].map(n=>btn('mod',(S.v?'−':'+')+n,{c:'',v:n,on:h.mods.includes(n),off})).join('')}${btn('x2',S.v?'÷2':'×2',{c:'',on:h.x2,off})}</div>
  ${btn('bust','Bust',{c:'plain wide',on:h.bust,off:h.typed!=null})}
  <h4><label for="typed">Type the score instead</label></h4><input id="typed" type="number" inputmode="${S.v?'text':'numeric'}" value="${h.typed??''}" placeholder="Leave empty to use the cards">
  ${btn('ok',`Save ${pts(s)}`,{c:'btn wide'})}${btn('cancel','Back without saving',{c:'plain wide'})}</div>`;
  $('#typed').oninput=e=>{const n=parseInt(e.target.value,10);hand.typed=Number.isNaN(n)||(!S.v&&n<0)?null:n;const x=score(hand,S.v);$('.big').textContent=x;$('[data-a=ok]').textContent=`Save ${pts(x)}`};
  $('#typed').onchange=()=>setTimeout(()=>{if(hand&&!app.contains(document.activeElement))render()});
}
function render(){
  $('#go').textContent=S.started&&S.players.length?'Continue the game':'Keep score';
  if(!S.started)setup();else if(editing!==null)picker();else board();
}
const toggle=(a,n)=>a.includes(n)?a.filter(x=>x!==n):[...a,n];
const act={
  ed:v=>{S.v=v===1;setView(S.v)},
  remove:v=>{S.players.splice(v,1);S.rounds.forEach(r=>r.splice(v,1));if(!S.players.length)S.rounds=[];const c={};for(const [k,h] of Object.entries(S.current))if(+k!==v)c[+k>v?k-1:k]=h;S.current=c;S.last=null},
  start:()=>{S.started=true},players:()=>{S.started=false},
  edit:v=>{editing=v;hand=structuredClone(S.current[v]||empty())},
  num:v=>{hand.nums=toggle(hand.nums,v);flipped='num'+v},
  lucky:()=>{if(thirteens()===2)hand.nums.splice(hand.nums.indexOf(13),1);else hand.nums.push(13);flipped='lucky'},
  mod:v=>{hand.mods=toggle(hand.mods,v)},x2:()=>{hand.x2=!hand.x2},bust:()=>{hand.bust=!hand.bust},
  cancel:()=>{editing=hand=null},ok:()=>{S.current[editing]=hand;editing=hand=null},
  finish:()=>{S.rounds.push(S.players.map((_,i)=>score(S.current[i],S.v)));S.last=S.current;S.current={}},
  undo:()=>{S.rounds.pop();S.current=S.last||{};S.last=null},
  again:()=>{S.rounds=[];S.current={};S.last=null},
  reset:()=>{if(sure){S={...fresh(S.v)};sure=false}else sure=true},
};
app.addEventListener('click',e=>{
  const b=e.target.closest('button[data-a]');if(!b)return;
  const {a,v}=b.dataset;if(a!=='reset')sure=false;
  flipped=null;act[a](v===''?undefined:+v);save();render();
  /* a new screen starts at the top. Otherwise keep the focus on the button that was pressed */
  if(['edit','ok','cancel','start','players','finish','again','undo'].includes(a)||(a==='reset'&&!S.started)){$('#counter').scrollIntoView({behavior:'instant'});const h=app.querySelector('h3');h.tabIndex=-1;h.style.outline='none';h.focus({preventScroll:true})}
  else app.querySelector(`[data-a="${a}"][data-v="${v}"]`)?.focus({preventScroll:true});
});
render();

/* the cover: turn over a seventh card. It busts if its number is already on the table */
const TABLE=[12,13,9,5,8,11],FREE=[7,0,1,2,3,4,6,10],card=$('#seventh');let busy=false;
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const squash=(from,to)=>card.animate({transform:[`scaleX(${from})`,`scaleX(${to})`]},{duration:130,easing:to?'ease-out':'ease-in',fill:'forwards'}).finished;
$('#deal').onclick=async()=>{
  if(busy)return;busy=true;
  const bust=Math.random()<.5,from=(bust?TABLE:FREE).filter(n=>n!==+$('#drawn').textContent),n=from[Math.floor(Math.random()*from.length)];
  if(!calm()){await squash(1,0);card.classList.add('turned');await squash(0,1);await new Promise(r=>setTimeout(r,260));await squash(1,0);card.classList.remove('turned')}
  $('#drawn').textContent=n;$('#call').textContent=bust?'Bust!':'Flip 7!';$('#deal').setAttribute('aria-label',`${n}. ${bust?'Bust':'Flip 7'}. Turn over another card`);
  if(!calm())await squash(0,1);
  busy=false;
};
