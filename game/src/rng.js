// Seeded gameplay randomness; decoration never consumes encounter rolls.
export function random(seed=91827)  {
  let n=seed>>>0;
  return ()=> {
    n+=0x6D2B79F5;
    let t=n;
    t=Math.imul(t^t>>>15,t|1);
    t^=t+Math.imul(t^t>>>7,t|61);
    return ((t^t>>>14)>>>0)/4294967296;
  };
}
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function weighted(items,weight,rng)  {
  let roll=rng()*items.reduce((sum,item)=>sum+weight(item),0);
  return items.find(item=>(roll-=weight(item))<=0)||items.at(-1);
}
