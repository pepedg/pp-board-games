/* Scores one hand. v = With a Vengeance. Checked by the examples in NOTES.md.
   hand: {nums:[...], mods:[2,4,...], x2, bust, typed} where x2 is ×2, or ÷2 in v */
export const empty=()=>({nums:[],mods:[],x2:false,bust:false,typed:null});
const sum=a=>a.reduce((x,y)=>x+y,0);
export function score(h,v){
  if(h.typed!=null)return h.typed;
  if(h.bust)return 0;
  const flip7=h.nums.length===7;
  if(v&&h.nums.includes(0)&&!flip7)return 0;
  let n=sum(h.nums);
  if(h.x2)n=v?Math.floor(n/2):n*2;
  n=v?Math.max(0,n-sum(h.mods)):n+sum(h.mods);
  return n+(flip7?15:0);
}
