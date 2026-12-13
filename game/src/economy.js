import { species, mutations } from './species.js';
import { islands } from './islands.js';
import { rewardLanding } from './contracts.js';
export const rods=[
{
  name:'Bamboo Buddy',price:0,luck:0,speed:1,max:5,cast:1,charge:1
},
{
  name:'Citrus Whip',price:90,luck:8,speed:1.12,max:8,cast:1.08,charge:.96
},
{
  name:'Reef Runner',price:260,luck:15,speed:1.25,max:12,cast:1.18,charge:.91
},
{
  name:'Copper Flex',price:600,luck:23,speed:1.4,max:18,cast:1.28,charge:.86
},
{
  name:'Kiteweaver',price:1400,luck:32,speed:1.55,max:25,cast:1.4,charge:.81
},
{
  name:'Petalspine',price:3000,luck:43,speed:1.72,max:32,cast:1.52,charge:.76
},
{
  name:'Squall Singer',price:6500,luck:55,speed:1.9,max:40,cast:1.64,charge:.71
},
{
  name:'Sunvault',price:12000,luck:70,speed:2.15,max:50,cast:1.8,charge:.66
},
{
  name:'Meridian Master',price:22000,luck:90,speed:2.45,max:65,cast:2,charge:.6
}
];
export const baits=[
{
  name:'Shellcrumb',price:0,habitat:null,bonus:'Balanced • free'
},
{
  name:'Coral Candy',price:15,habitat:'Coral head',bonus:'3× coral species'
},
{
  name:'Rust Grub',price:15,habitat:'Wreck',bonus:'3× wreck species'
},
{
  name:'Kelp Twist',price:15,habitat:'Weed bed',bonus:'3× weed species'
}
];
export function initialProgress() {
  return  {
    coins:0,rod:0,owned:[0],unlocked:[0],bait:0,creel:[],book: {
    },lifetime:0,day:1,earned:0,caught:0,casts:0,streak:0,dayValue:0,quotaPaid:false,contractReward:0
  };
}
export function recordCatch(s,fish) {
  rewardLanding(s,fish);
  s.p.creel.push( {
    ...fish
  });
  const old=s.p.book[fish.id]|| {
    count:0,best:0
  };
  s.p.book[fish.id]= {
    count:old.count+1,best:Math.max(old.best,fish.kg)
  };
  s.p.caught++;
  s.lastCatch=fish;
  s.save();
}
export function sell(s) {
  const total=s.p.creel.reduce((n,f)=>n+f.value,0);
  s.p.coins+=total;
  s.p.earned+=total;
  s.p.lifetime+=total;
  s.p.creel=[];
  s.sound.play('coin');
  s.notify(total?'Sold the haul · +'+total+' coins':'Empty creel. Go fishing!');
  s.save();
  return total;
}
export function buyRod(s,i) {
  const r=rods[i];
  if(s.p.owned.includes(i)) {
    s.p.rod=i;
    s.save();
    return true;
  }
  if(s.p.coins<r.price) {
    s.notify('Need '+(r.price-s.p.coins)+' more coins');
    return false;
  }
  s.p.coins-=r.price;
  s.p.rod=i;
  s.p.owned.push(i);
  s.sound.play('coin');
  s.save();
  return true;
}
export function travel(s,i) {
  if(!s.p.unlocked.includes(i)) {
    if(s.p.coins<islands[i].price) {
      s.notify('Need '+islands[i].price+' coins to sail here');
      return false;
    }
    s.p.coins-=islands[i].price;
    s.p.unlocked.push(i);
  }
  s.island=i;
  s.phase='ready';
  s.menu=null;
  s.held=false;
  s.notify('Arrived at '+islands[i].name);
  s.save();
  return true;
}
export function buyBait(s,i) {
  if(s.p.bait===i)return;
  if(s.p.coins<baits[i].price) {
    s.notify('Not enough coins');
    return;
  }
  s.p.coins-=baits[i].price;
  s.p.bait=i;
  s.save();
}
export function describeFish(f) {
  return (f.mutation?mutations[f.mutation].name+' ':'')+species[f.id].name;
}

