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

/* interactive mat: rewards by birds already in the row (0 to 5). Not confirmed, see NOTES.md */
const HAB=[{id:'forest',act:'food',name:'Forest',ic:'tree',cls:'forest',gives:[1,1,2,2,3,3]},{id:'grass',act:'eggs',name:'Grassland',ic:'grass',cls:'grass',gives:[2,2,3,3,4,4]},{id:'wet',act:'cards',name:'Wetland',ic:'water',cls:'wetland',gives:[1,1,2,2,3,3]}];
const EGGCOST=[0,1,1,2,2],LIMIT=3;
let mat,food,cards;
const n=(k,w)=>`${k} ${w}${k===1?'':'s'}`;
const say=t=>{$('#log').innerHTML=t};
const birds=()=>HAB.flatMap(h=>mat[h.id]);
function resetMat(){mat={forest:[],grass:[],wet:[]};food=cards=0;drawMat();say('Start by adding a few birds to a row.')}
function drawMat(hl){
  $('#mat').innerHTML=HAB.map(h=>`<div class="habrow ${h.cls}"><button class="hablabel" data-h="${h.id}"><span>${ic(h.ic)}${h.name}</span><small>Add a bird</small></button>${EGGCOST.map((cost,i)=>{
    const b=mat[h.id][i];
    return `<div class="slot ${b?'has':''} ${hl===h.id+i?'hl':''}">${b?`<svg class="bird" viewBox="0 0 64 40" aria-hidden="true"><use href="#birdsym"/></svg><div>${'<span class="egg"></span>'.repeat(b.eggs)}</div>`:`<span class="cost">${cost?n(cost,'egg'):'free'}</span>`}</div>`}).join('')}</div>`).join('')
    +`<div id="res"><span>${ic('egg')}${n(birds().reduce((a,b)=>a+b.eggs,0),'egg')}</span><span>${ic('seed')}${food} food</span><span>${ic('card')}${n(cards,'card')}</span></div>`;
  $$('.hablabel').forEach(b=>b.onclick=()=>{
    const id=b.dataset.h,row=mat[id];
    if(row.length===5)return say('This row is full. Five birds is the most it can hold.');
    row.push({eggs:0});drawMat(id+(row.length-1));$(`[data-h=${id}]`).focus();
    const c=EGGCOST[row.length-1];say(`Bird ${row.length} in this row. In a real game it costs its food${c?` and <b>${n(c,'egg')}</b>`:' and no eggs'}.`)});
}
$$('[data-act]').forEach(b=>b.onclick=()=>{
  const h=HAB.find(h=>h.act===b.dataset.act),k=mat[h.id].length,got=h.gives[k];
  const then=k?` Then ${k===1?'its bird':`its ${k} birds, right to left,`} may use brown powers.`:'';
  if(h.act==='food'){food+=got;say(`With ${n(k,'bird')} in the forest you take <b>${got} food</b>.${then}`)}
  if(h.act==='cards'){cards+=got;say(`With ${n(k,'bird')} in the wetland you draw <b>${n(got,'card')}</b>.${then}`)}
  if(h.act==='eggs'){
    let laid=0;
    for(;laid<got;laid++){const free=birds().filter(x=>x.eggs<LIMIT).sort((a,b)=>a.eggs-b.eggs)[0];if(!free)break;free.eggs++}
    say(birds().length?`With ${n(k,'bird')} in the grassland you may lay <b>${n(got,'egg')}</b>, on any of your birds.${laid<got?` Only ${laid} fit here, so the rest are lost.`:''}${then}`:'Eggs need a bird to sit on. Add one first.');
  }
  drawMat();
});
$('#resetMat').onclick=resetMat;
resetMat();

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
