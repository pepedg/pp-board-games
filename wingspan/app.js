(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

const ic=k=>`<svg class="ic" aria-hidden="true"><use href="#i-${k}"/></svg>`;

/* nav highlight + progress */
const links=$$('#menu a');const tabs=$$('.tabs a');
function onScroll(){
  const h=document.documentElement;
  $('#progress').style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight)*100)+'%';
  let cur=null;$$('section[id]').forEach(s=>{if(s.getBoundingClientRect().top<120)cur=s.id});
  tabs.forEach(a=>a.classList.toggle('active',a.dataset.t===cur));
  const c=$('.cover');if(scrollY<c.offsetHeight&&!matchMedia('(prefers-reduced-motion:reduce)').matches)c.style.setProperty('--s',(scrollY/c.offsetHeight).toFixed(3));
  $('.top').classList.toggle('over',scrollY<$('.cover').offsetHeight-60);
}
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* menu sheet */
const sheet=$('#sheet');const setSheet=o=>{sheet.classList.toggle('open',o);document.body.style.overflow=o?'hidden':''};
$('#openMenu').onclick=$('#moreBtn').onclick=()=>setSheet(true);
$('#sheetBg').onclick=$('#closeMenu').onclick=()=>setSheet(false);
links.forEach(a=>a.addEventListener('click',()=>setSheet(false)));
addEventListener('keydown',e=>{if(e.key==='Escape')setSheet(false)});
/* search: highlights matching sections */
$('#search').addEventListener('input',e=>{
  const q=e.target.value.trim().toLowerCase();
  $$('mark').forEach(m=>m.replaceWith(...m.childNodes));
  $$('section[data-s]').forEach(s=>{
    const hit=!q||s.textContent.toLowerCase().includes(q);
    s.classList.toggle('hide',!hit);
    if(q&&hit){s.querySelectorAll('details').forEach(d=>{d.open=d.textContent.toLowerCase().includes(q)});}
  });
  links.forEach(a=>{const s=$(a.getAttribute('href'));a.classList.toggle('hide',s&&s.classList.contains('hide'))});
});

/* rounds */
const CUBES=[8,7,6,5];
const rv=$('#roundsViz');
CUBES.forEach((n,i)=>{rv.insertAdjacentHTML('beforeend',`<div class="round" id="r${i}"><b>Round ${i+1}</b><div class="cubes">${'<div class="cube"></div>'.repeat(n)}</div><small>${n} turns each</small></div>`)});
$('#runRounds').onclick=async()=>{
  $$('.cube').forEach(c=>c.classList.remove('used'));
  for(let i=0;i<4;i++){
    $('#r'+i).classList.add('on');
    for(const c of $$('#r'+i+' .cube')){await sleep(260);c.classList.add('used')}
    await sleep(300);$('#r'+i).classList.remove('on');
  }
};

/* the mat: what a space gives, by birds already in the row (0 to 5). Every tap shows one turn from scratch.
   Checked against the publisher's photo of the mat, see NOTES.md */
const plural=(k,w)=>`${k} ${w}${k===1?'':'s'}`;
const HAB=[
  {name:'Forest',ic:'tree',cls:'forest',act:'Gain food',gives:[1,1,2,2,3,3],get:'die',give:'card',take:k=>`Take <b>${k===1?'1 die':k+' dice'}</b> from the feeder and gain the matching food.`,trade:'give up 1 bird card for 1 more die',label:k=>`${k} food`},
  {name:'Grassland',ic:'grass',cls:'grass',act:'Lay eggs',gives:[2,2,3,3,4,4],get:'egg',give:'seed',take:k=>`Lay <b>${plural(k,'egg')}</b> on any birds with room.`,trade:'pay 1 food of any type for 1 more egg',label:k=>plural(k,'egg')},
  {name:'Wetland',ic:'water',cls:'wetland',act:'Draw cards',gives:[1,1,2,2,3,3],get:'card',give:'egg',take:k=>`Draw <b>${plural(k,'card')}</b> from the tray or the deck.`,trade:'give up 1 egg for 1 more card',label:k=>plural(k,'card')}
];
const TRADE=[1,3,5],EGGCOST=[0,1,1,2,2];
$('#mat').innerHTML=`<div class="habrow costs"><span class="hablabel">Eggs to play a bird here</span>${EGGCOST.map(c=>`<span>${c?c+ic('egg'):'free'}</span>`).join('')}<span>row full</span></div>`
  +HAB.map((h,r)=>`<div class="habrow ${h.cls}" role="group" aria-label="${h.name}"><span class="hablabel"><span>${ic(h.ic)}${h.name}</span><small>${h.act}</small></span>${h.gives.map((g,k)=>
    `<button class="space${k===5?' full':''}" data-r="${r}" data-k="${k}" aria-label="${h.name}, ${plural(k,'bird')} in the row: ${h.label(g)}${TRADE.includes(k)?`. Optional: ${h.trade}`:''}"><span class="gain">${ic(h.get).repeat(g)}</span>${TRADE.includes(k)?`<span class="trade">${ic(h.give)}<i></i>${ic(h.get)}</span>`:''}<svg class="bird" viewBox="0 0 64 40" aria-hidden="true"><use href="#birdsym"/></svg></button>`).join('')}</div>`).join('');
function showSpace(r,k){
  const h=HAB[r];
  $$('.space').forEach(s=>{
    const same=+s.dataset.r===r,i=+s.dataset.k;
    s.classList.toggle('on',same&&i===k);s.classList.toggle('taken',same&&i<k);s.setAttribute('aria-pressed',same&&i===k);
  });
  $('#log').innerHTML=`<b class="case">${h.name} with ${k?plural(k,'bird'):'no birds'}</b><ol><li>${h.take(h.gives[k])}</li>${TRADE.includes(k)?`<li class="opt"><b>Optional:</b> ${h.trade}.</li>`:''}${k?`<li>${k===1?'Its bird may use its brown power.':`Its ${k} birds may use brown powers, right to left.`}</li>`:''}</ol>`;
}
$$('.space').forEach(s=>s.onclick=()=>showSpace(+s.dataset.r,+s.dataset.k));
showSpace(0,1);

/* bird card hotspots */
function sel(i){$$('.hot').forEach(h=>h.classList.toggle('sel',h.dataset.i==i));$$('#anat li').forEach(l=>l.classList.toggle('sel',l.dataset.i==i))}
$$('.hot,#anat li').forEach(e=>e.onclick=()=>sel(e.dataset.i));
$$('.hot').forEach((h,i)=>h.setAttribute('aria-label',$$('#anat li b')[i].textContent));

/* power runner */
const run=$('#runner');
for(let i=0;i<5;i++)run.insertAdjacentHTML('beforeend',`<div class="slot has" style="--c:var(--forest)"><svg class="bird" viewBox="0 0 64 40"><use href="#birdsym"/></svg><span>#${i+1}</span></div>`);
$('#runPow').onclick=async()=>{
  const s=$$('#runner .slot');s.forEach(x=>x.classList.remove('fire'));
  for(let i=s.length-1;i>=0;i--){s[i].classList.add('fire');await sleep(550)}
};

/* feeder: a reroll is only allowed when all the dice left show the same face */
const FACES=[['worm','invertebrate'],['seed','seed'],['fish','fish'],['fruit','fruit'],['mouse','rodent'],['worm seed','invertebrate or seed']];
let dice;
const tell=t=>{$('#feederLog').textContent=t};
function rollAll(t){dice=Array.from({length:5},()=>FACES[Math.floor(Math.random()*6)]);drawDice(true);tell(t||'Five dice in the feeder.')}
function drawDice(rolling){
  $('#dice').innerHTML=dice.map((f,i)=>f?`<button class="die ${rolling?'rolling':''}" data-d="${i}" aria-label="Take ${f[1]}">${f[0].split(' ').map(ic).join('')}</button>`:'<span class="die taken"></span>').join('');
  $('#roll').disabled=new Set(dice.filter(Boolean)).size!==1;
  $$('#dice button').forEach(b=>b.onclick=()=>{
    const f=dice[b.dataset.d];dice[b.dataset.d]=null;
    if(!dice.some(Boolean))return rollAll(`You took: ${f[1]}. The feeder was empty, so all five dice went back in.`);
    drawDice();tell(`You took: ${f[1]}.${$('#roll').disabled?'':' The dice left all show the same face, so you may reroll.'}`);$('#dice button').focus()});
}
$('#roll').onclick=()=>rollAll('All five dice are back in.');
rollAll();

/* scoring calculator */
const SC=[['Birds','The points on the birds you played'],['Bonus cards','What each one earned you'],['Round goals','All four rounds together'],['Eggs','1 point each'],['Cached food','1 point for each food stored on a bird'],['Tucked cards','1 point each']];
$('#score').innerHTML=SC.map((s,i)=>`<label>${s[0]}<small>${s[1]}</small><input type="number" inputmode="numeric" min="0" value="0" data-sc></label>`).join('');
const upd=()=>{const t=$$('[data-sc]').reduce((a,i)=>a+(+i.value||0),0);const sp=$('#total span');sp.textContent=t;sp.style.transform='scale(1.3)';setTimeout(()=>sp.style.transform='',200)};
$$('[data-sc]').forEach(i=>i.oninput=upd);
})();
