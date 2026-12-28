import {MISSIONS} from './missions.js?v=2';
import {API} from './config.js?v=1';
import {load,save,current,pick,names,sync,validName} from './progress.js?v=1';

const $=s=>document.querySelector(s);
const route=$('#route'),dlg=$('#mission'),pdlg=$('#player');
let open=0;

/* ---- the route ---- */
const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const ic=k=>`<svg class="ic" aria-hidden="true"><use href="#i-${k}"/></svg>`;
const brief=m=>(m.tasks?`${ic('task')}${m.tasks}`:'')+(m.order?ic('order'):'')+(m.assign?ic('commander'):'')+(m.radio?ic(m.radio==='dead'?'dead':'wait'):'')+(m.rule?ic('rule'):'');
const place=(i,cols)=>{const r=Math.floor(i/cols),k=i%cols,back=r%2;return{c:back?cols-k:k+1,r:r+1,d:k===cols-1?'d':back?'l':'r'}};
route.innerHTML=MISSIONS.map((m,i)=>{
  const a=place(i,5),b=place(i,10),n=i+1;
  return `<li class="${a.d}5 ${b.d}10" style="--c5:${a.c};--r5:${a.r};--c10:${b.c};--r10:${b.r}"><a href="#mission-${n}"><b>${n}</b><small>${brief(m)}</small></a></li>`}).join('');
const stops=[...route.children];
const pin=document.createElementNS('http://www.w3.org/2000/svg','svg');
pin.setAttribute('class','pin');pin.setAttribute('aria-hidden','true');pin.innerHTML='<use href="#helmet"/>';

function draw(){
  const p=load();let done=0,tries=0,next=0;
  stops.forEach((li,i)=>{
    const e=p[i+1],d=!!(e&&e.done);
    if(d)done++;else if(!next)next=i+1;
    if(e)tries+=e.tries;
    li.classList.toggle('done',d);li.classList.remove('here');
    li.firstChild.setAttribute('aria-label',`Mission ${i+1}, ${MISSIONS[i].tasks?plural(MISSIONS[i].tasks,'task'):'special goal'}${d?', completed':''}`);
  });
  pin.remove();
  if(next){stops[next-1].classList.add('here');stops[next-1].append(pin)}
  $('#tally').textContent=`${done} of 50 completed${tries?`, ${plural(tries,'attempt')}`:''}`;
  $('#next').href=`#mission-${next||50}`;
  $('#next').textContent=next?`Open mission ${next}`:'All 50 done. Look back at mission 50';
  $('#whoName').textContent=current()||'Add username';
  if(open)drawLog();
}

/* ---- one mission ---- */
const fact=(k,t,p,extra='')=>`<div class="fact">${ic(k)}<div><strong>${t}</strong>${extra}${p?`<p>${p}</p>`:''}</div></div>`;
const picture=s=>s?`<span class="cards" aria-hidden="true">${s.map(c=>c==='›'?'<b>›</b>':`<i class="${c.length>1?c[0]:''}">${c[0]==='r'?ic('rocket'):''}${c.at(-1)}</i>`).join('')}</span>`:'';
function facts(m,n){
  const out=[];
  if(m.rule)out.push(fact('rule',m.rule,m.tasks?'':'There are no task cards in this mission.',picture(m.show)));
  if(m.tasks)out.push(fact(m.assign?'commander':'task',`${m.assign==='share'?'Share out':'Lay out'} ${plural(m.tasks,'task card')}`,
    m.assign==='one'?'Keep them face down. Once everyone has seen their own cards, the commander asks each player if they could take on every task. Answer only “yes” or “no”. The commander picks one of the others, turns the tasks over, and that player must complete them all.'
    :m.assign==='share'?'The commander turns them over one at a time and asks each player if they want it. Answer only “yes” or “no”. The commander decides, and may take some too. Nobody may end up with two more tasks than someone else.'+(m.order?' The first order token goes with the first task, the second with the next, and so on.':'')
    :'The commander picks first, then everyone in turn.'));
  if(m.order){
    const o=m.order,arrows=o[0][0]==='›',nums=o.filter(x=>/\d/.test(x)).length,help=[];
    if(arrows)help.push('Complete the marked tasks in this order. Unmarked tasks can come before, between or after them.');
    if(nums)help.push(nums===1?'Task 1 must be the first task completed.':`These must be the first ${nums} tasks completed, in this order.`);
    if(o.includes('Ω'))help.push('The Ω task must be the last task completed.');
    out.push(fact('order',`<span class="tokens">${o.map(x=>`<i>${x}</i>`).join('')}</span>Order tokens`,help.join(' ')));
  }
  if(m.radio==='dead')out.push(fact('dead','Dead zone','You may still show a card, but without the token on it. The others have to guess if it is your highest, only or lowest.'));
  else if(m.radio)out.push(fact('wait',`No radio until trick ${m.radio}`,`Nobody may communicate before trick ${m.radio}.`));
  if(n>=25&&m.tasks)out.push(fact('pass','With five players','One player may give one task to someone else before the first trick.'));
  return out.join('');
}
function drawLog(){
  const e=load()[open]||{tries:0,done:false};
  $('#tries').textContent=e.tries;$('#less').disabled=!e.tries||(e.done&&e.tries===1);
  $('#done').textContent=e.done?'Completed. Undo':'Mark as completed';$('#done').classList.toggle('is',e.done);
}
function show(n){
  open=n;$('#mTitle').textContent=`Mission ${n}`;$('#mBody').innerHTML=facts(MISSIONS[n-1],n);
  $('#prev').disabled=n===1;$('#following').disabled=n===50;drawLog();
  if(!dlg.open)dlg.showModal();
  dlg.scrollTop=0;$('#mTitle').focus();
}
function log(change){const e=load()[open]||{tries:0,done:false};save(open,{...e,...change(e)});draw();push()}
$('#more').onclick=()=>log(e=>({tries:Math.min(e.tries+1,999)}));
$('#less').onclick=()=>log(e=>({tries:Math.max(e.tries-1,0)}));
$('#done').onclick=()=>log(e=>({done:!e.done,tries:e.done?e.tries:Math.max(e.tries,1)}));

/* the address says which mission is open, so it can be shared and the back button closes it */
const fromHash=()=>{const m=/^#mission-(\d+)$/.exec(location.hash),n=m?+m[1]:0;return n>=1&&n<=50?n:0};
const read=()=>{const n=fromHash();if(n)show(n);else if(dlg.open)dlg.close()};
addEventListener('hashchange',read);
const swap=n=>{history.replaceState(null,'',`#mission-${n}`);show(n)};
$('#prev').onclick=()=>swap(open-1);
$('#following').onclick=()=>swap(open+1);
dlg.addEventListener('close',()=>{const n=open;open=0;if(fromHash())history.replaceState(null,'',location.pathname+location.search);
  const li=stops[n-1];if(li){li.scrollIntoView({block:'nearest'});li.firstChild.focus({preventScroll:true})}});
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-close]'))d.close()}));

/* ---- who is playing ---- */
$('#pHelp').textContent=API?'No password. Anyone who types this username can see and change its progress, so don’t use anything private.':'Progress is saved in this browser only.';
function players(){
  const box=$('#pList');box.textContent='';
  const all=names().filter(n=>n!==current());if(!all.length)return;
  const h=document.createElement('h3');h.textContent='On this device';box.append(h);
  for(const n of all){const b=document.createElement('button');b.type='button';
    const a=document.createElement('span'),c=document.createElement('span');a.textContent=n;c.textContent=`${Object.values(load(n)).filter(e=>e.done).length} of 50`;
    b.append(a,c);b.onclick=()=>choose(n);box.append(b)}
}
function choose(n){pick(n);pdlg.close();draw();push()}
$('#who').onclick=()=>{$('#pName').value=current();$('#pError').textContent='';players();pdlg.showModal()};
$('#pForm').onsubmit=e=>{e.preventDefault();const n=$('#pName').value.trim();
  if(!validName(n)){$('#pError').textContent='Use 2 to 20 letters, numbers, hyphens or underscores.';$('#pName').focus();return}
  choose(n)};

/* ---- shared progress ---- */
let timer;
function push(){clearTimeout(timer);timer=setTimeout(async()=>{if(await sync())draw()},600)}
addEventListener('online',push);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)push()});

/* ---- astronaut ---- */
let turns=0;$('#rider').onclick=()=>{$('#rider svg').style.transform=`rotate(${++turns*360}deg)`};

draw();read();push();
