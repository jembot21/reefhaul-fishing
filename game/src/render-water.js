import { islands, dayTime, weatherAt, habitats } from './islands.js';
import { species } from './species.js';
import { drawFish, ellipse, path } from './render-fish.js';
function palm(c,x,y,scale=1) {
  c.save();
  c.translate(x,y);
  c.scale(scale,scale);
  path(c,[['moveTo',0,0],['quadraticCurveTo',16,-52,3,-100]],null,'#9e6c48',12);
  for(let i=0; i<6; i++) {
    const angle=-Math.PI+i*.58;
    path(c,[['moveTo',3,-100],['quadraticCurveTo',Math.cos(angle)*45,-136+Math.sin(angle)*23,Math.cos(angle)*75,-96+Math.sin(angle)*24],['quadraticCurveTo',Math.cos(angle)*34,-111,3,-100]],i%2?'#237c61':'#36a06e',null);
  }
  c.restore();
}
function coral(c,x,y,col,scale=1) {
  c.save();
  c.translate(x,y);
  c.scale(scale,scale);
  c.strokeStyle=col;
  c.lineWidth=10;
  c.lineCap='round';
  for(let i=0; i<5; i++) {
    c.beginPath();
    c.moveTo((i-2)*8,0);
    c.quadraticCurveTo((i-2)*22,-25,(i-2)*15,-42-(i%2)*15);
    c.stroke();
    c.beginPath();
    c.moveTo((i-2)*13,-20);
    c.lineTo((i-2)*19+10,-38);
    c.stroke();
  }
  c.restore();
}
export function drawWater(c,s,t) {
  const island=islands[s.island],time=dayTime(s.elapsed),night=time==='Night',rain=weatherAt(s.elapsed,s.p.day)==='Rain';
  const sky=c.createLinearGradient(0,0,0,240);
  sky.addColorStop(0,night?'#182d58':time==='Dusk'?'#f2a490':'#76d9ec');
  sky.addColorStop(1,night?'#5b7894':'#e1f6db');
  c.fillStyle=sky;
  c.fillRect(0,0,1280,240);
  ellipse(c,1050,126,43,43,night?'#fff4d1':'#fff3a1');
  ellipse(c,1050,126,58,58,night?'#fff4d111':'#fff8c522');
  for(let i=0; i<5; i++) {
    const x=150+i*240;
    ellipse(c,x,132+(i%2)*30,67,12,'#ffffe35c');
    ellipse(c,x+30,125+(i%2)*30,39,19,'#ffffe36b');
  }
  // Three aerial-perspective layers drift at different parallax speeds.
  for(let layer=0;layer<3;layer++) {
    c.save();c.globalAlpha=.13+layer*.07;
    const offset=Math.sin(t*.08)*layer*4;
    for(let i=0;i<5;i++) {
      const x=i*335-80+offset+layer*65,y=211+layer*5;
      path(c,[['moveTo',x-190,y],['bezierCurveTo',x-110,y-10,x-80,y-110+layer*18,x-20,y-61],['quadraticCurveTo',x+31,y-118+layer*15,x+89,y-25],['lineTo',x+190,y],['closePath']],layer===0?'#247f99':'#176c83',null);
    }
    c.restore();
  }
  // Distant sandbars establish a real horizon, with no UI over the hero water.
  for(let i=0; i<4; i++) {
    const x=100+i*350;
    ellipse(c,x,216,160,16,'#f2dfa6');
    path(c,[['moveTo',x-140,216],['quadraticCurveTo',x-104,194,x-72,199],['quadraticCurveTo',x-27,150-(i%2)*22,x+26,182],['quadraticCurveTo',x+67,166,x+95,197],['quadraticCurveTo',x+128,199,x+140,216],['closePath']],island.rock,null);
    path(c,[['moveTo',x-65,202],['quadraticCurveTo',x-24,161,x+22,190],['lineTo',x-5,214],['closePath']],'#b0dca23b',null);
    if(s.island===5) {
      path(c,[['moveTo',x-55,213],['lineTo',x-12,142],['lineTo',x+10,150],['lineTo',x+65,213]],'#53617c',null);
      path(c,[['moveTo',x-12,142],['lineTo',x+10,150],['lineTo',x+3,162],['lineTo',x-6,156]],'#ffb078',null);
    }
    else if(s.island===2 && i%2) {
      path(c,[['moveTo',x-55,203],['lineTo',x+50,203],['lineTo',x+25,226],['lineTo',x-39,225],['closePath']],'#795e4a',null);
      path(c,[['moveTo',x-3,204],['lineTo',x-7,154],['lineTo',x+23,198]],null,'#604c47',5);
    }
    else if(s.island===3) {
      path(c,[['moveTo',x,216],['lineTo',x+5,151]],null,'#476f78',3);
      path(c,[['moveTo',x+5,151],['lineTo',x+23,163],['lineTo',x+8,178],['lineTo',x-10,164],['closePath']],'#f1b26f','#576f7c',2);
    }
    else if(s.island===4) {
      coral(c,x,209,'#d58abb',.9);
      coral(c,x-52,218,'#ffc7a6',.7);
    }
    else {
      palm(c,x+10,202,.53);
      palm(c,x-40,204,.35);
      if(s.island===1)for(let root=0; root<4; root++)path(c,[['moveTo',x+9,194],['quadraticCurveTo',x-20+root*15,216,x-25+root*21,229]],null,'#765c42',4);
    }
  }
  const water=c.createLinearGradient(0,220,0,720);
  water.addColorStop(0,night?'#246684':island.sea);
  water.addColorStop(.35,night?'#164e70':'#16bdb8');
  water.addColorStop(.72,night?'#103c66':island.deep);
  water.addColorStop(1,island.deep);
  c.fillStyle=water;
  c.fillRect(0,229,1280,491);
  // Shafts widen through suspended reef particles; no baked image assets.
  c.save();c.globalCompositeOperation='screen';
  for(let i=0;i<7;i++) {
    const x=440+i*149+Math.sin(t*.16+i)*12;
    const light=c.createLinearGradient(x,229,x-150,710);
    light.addColorStop(0,night?'#a8ceff16':'#ffffcc28');light.addColorStop(.6,'#a9ffe010');light.addColorStop(1,'#a9ffe000');
    path(c,[['moveTo',x,229],['lineTo',x+29,229],['lineTo',x-40,720],['lineTo',x-215,720],['closePath']],light,null);
  }
  c.restore();
  for(let i=0;i<110;i++) {
    const x=(i*137.7+Math.sin(t*.2+i)*9)%1280,y=254+(i*53.9)%440;
    ellipse(c,x,y,1+(i%3)*.4,.7,'#c8ffdf42');
    if(i%9===0)path(c,[['moveTo',x-5,y],['lineTo',x+5,y],['moveTo',x,y-4],['lineTo',x,y+4]],null,'#d6ffdb88',1);
  }
  // Shallow turquoise shelves, moving sun caustics and long quiet foam ribbons.
  ellipse(c,800,475,520,185,'#88f1cc25');
  ellipse(c,120,520,350,230,'#73eac742');
  c.lineWidth=1.5;
  c.strokeStyle='#c3ffe33a';
  for(let row=0; row<13; row++)for(let j=0; j<12; j++) {
    const x=j*122+(row%2)*50+Math.sin(t*.3+row)*12,y=254+row*34;
    c.beginPath();
    c.moveTo(x,y);
    c.bezierCurveTo(x+20,y-8,x+30,y+12,x+54,y+1);
    c.stroke();
  }
  c.strokeStyle='#d9fff49c';
  c.lineWidth=2;
  for(let i=0; i<13; i++) {
    const x=(i*173+Math.sin(t*.3+i)*15)%1280,y=250+(i*67)%360;
    c.beginPath();
    c.moveTo(x,y);
    c.quadraticCurveTo(x+25,y+5,x+54,y);
    c.stroke();
  }
  // Authored underwater habitats; aim targets align with their collision-free positions.
  coral(c,605,476,s.island===4?'#c18be0':'#f19189',1.4);
  coral(c,650,479,'#f6ca79',.8);
  c.save();
  c.globalAlpha=.29;
  path(c,[['moveTo',780,428],['lineTo',805,376],['lineTo',932,370],['lineTo',904,419],['closePath']],'#6c5e53','#145c68',5);
  path(c,[['moveTo',841,379],['lineTo',849,316],['lineTo',881,369]],null,'#584e48',9);
  c.restore();
  for(let j=0; j<12; j++)path(c,[['moveTo',1030+j*12,508],['quadraticCurveTo',1006+j*12,468,1040+j*12,438-(j%3)*13]],null,'#378b759c',7);
  for(let i=0; i<13; i++) {
    const f=species[s.island*8+i%8],x=480+(i*117)%760+Math.sin(t*.5+i)*22,y=300+(i*83)%260;
    drawFish(c,f,x,y,42+i%3*10,0,(i%2?1:0)*Math.PI,true);
  }
  if(!s.menu && (s.phase==='ready'||s.phase==='charge')) {
    habitats.forEach((h,i)=> {
      c.strokeStyle=i===s.spot?'#fff4ad':'#d3fff46b'; c.lineWidth=i===s.spot?3:1; c.setLineDash([5,7]);
      c.beginPath(); c.ellipse(h.x,h.y,50,18,0,0,Math.PI*2); c.stroke(); c.setLineDash([]);
      if(i===s.spot) {
        c.font='bold 16px sans-serif'; c.fillStyle='#06465b'; c.textAlign='center'; c.fillText(h.name.toUpperCase(),h.x,h.y-28);
      }
    });
  }
  // Foreground shore and leaves frame the pier rather than obstructing the fish.
  path(c,[['moveTo',0,474],['quadraticCurveTo',125,492,158,720],['lineTo',0,720],['closePath']],island.sand,null);
  palm(c,25,626,1.8);
  coral(c,1227,714,'#ed9d90',1.1);
  coral(c,1263,702,'#ffcf86',1.2);
  if(rain) {
    c.strokeStyle='#e7ffff77';
    c.lineWidth=1.4;
    for(let i=0; i<95; i++) {
      const x=(i*89+t*180)%1320,y=(i*61+t*420)%720;
      c.beginPath();
      c.moveTo(x,y);
      c.lineTo(x-7,y+18);
      c.stroke();
    }
  }
  // Small swooping birds, kept outside interface.
  if(!night) {
    c.strokeStyle='#23718b';
    c.lineWidth=2;
    for(let i=0; i<3; i++) {
      const x=650+i*50+Math.sin(t*.2)*15;
      c.beginPath();
      c.moveTo(x,151+i*8);
      c.quadraticCurveTo(x+8,141+i*8,x+15,151+i*8);
      c.quadraticCurveTo(x+23,142+i*8,x+30,151+i*8);
      c.stroke();
    }
  }
}

