import { drawWater } from './render-water.js';
import { fisher } from './fisher.js';
import { drawFish, ellipse, path } from './render-fish.js';
import { species, mutations } from './species.js';
export function splash(c,x,y,t,large=false) {
  c.save();
  const r=large?1.7:1;
  c.translate(x,y);
  c.scale(r,r);
  ellipse(c,0,9,57,12,'#aaf7e28c');
  c.strokeStyle='#e5fff1';
  c.lineWidth=4;
  c.beginPath();
  c.ellipse(0,3,59,16,0,0,Math.PI*2);
  c.stroke();
  for(let i=0; i<12; i++) {
    const a=i*Math.PI*2/12,dx=Math.cos(a)*48,dy=-Math.abs(Math.sin(a))*52;
    ellipse(c,dx,dy-7-Math.sin(t*4+i)*8,3+i%3,7+i%4,'#d6fff0');
  }
  c.restore();
}
export function render(c,s,t) {
  c.clearRect(0,0,1280,720);
  drawWater(c,s,t);
  const tip=fisher(c,s,t);
  if(['flight','wait','bite','fight','catch'].includes(s.phase)) {
    let  {
      x,y
    }
    =s.target;
    if(s.phase==='flight') {
      const p=Math.min(1,s.phaseTime/.7);
      x=tip.x+(x-tip.x)*p;
      y=tip.y+(y-tip.y)*p-Math.sin(p*Math.PI)*100;
    }
    if(s.phase==='fight') {
      x+=Math.sin(t*2)*55;
      y+=Math.cos(t*3)*9;
    }
    if(s.phase==='catch') {
      x=815;
      // A heavy landing rises, then settles with a small overshoot.
      const age=s.shot?.5:Math.min(1.6,s.phaseTime);
      y=s.shot?336:372-Math.sin(Math.min(1,age/.9)*Math.PI)*70+Math.sin(age*9)*6*Math.exp(-age*2);
    }
    c.strokeStyle=s.tension>.8?'#ffcf7d':'#fff8ce';
    c.lineWidth=s.phase==='catch'?3:2.3;
    c.beginPath();
    c.moveTo(tip.x,tip.y);
    if(s.phase==='catch')c.lineTo(x+135,y-20);
    else if(s.phase==='fight')c.lineTo(x,y);
    else c.quadraticCurveTo((tip.x+x)/2,tip.y+28,x,y);
    c.stroke();
    if(s.phase==='catch') {
      splash(c,827,477,t,true);
      // Fish is physically attached at its mouth throughout the landing beat.
      const f=s.lastCatch||s.fish;
      c.save();
      c.shadowColor='#fff4aa';
      c.shadowBlur=f.mutation?24:0;
      const pop=s.shot?1:1+Math.sin(Math.min(1,s.phaseTime/.65)*Math.PI)*.13;
      drawFish(c,species[f.id],x,y,300*pop,f.mutation,-.2);
      c.restore();
      for(let i=0; i<7; i++) {
        const xx=680+i*45,yy=225+(i%3)*45;
        path(c,[['moveTo',xx-7,yy],['lineTo',xx+7,yy],['moveTo',xx,yy-7],['lineTo',xx,yy+7]],null,'#fff5bb',3);
      }
      c.font='900 26px sans-serif';
      c.textAlign='center';
      c.fillStyle='#fff8cb';
      // Landing receipt is in the HUD, above all landscape layers.
    }
    else {
      if(s.phase==='fight') {
        const f=species[s.fish.id];
        drawFish(c,f,x+35,y+32,168,s.fish.mutation,.13,true);
        if(s.behavior==='SURGE')splash(c,x,y,t);
      }
      const dip=s.phase==='bite'?16:s.phase==='wait'?Math.pow(Math.max(0,Math.sin(s.phaseTime*7)),14)*9:0;
      ellipse(c,x,y+7,22,6,'#c1ffea55');
      ellipse(c,x,y+dip-7,8,13,'#fff0c6','#164b58',2);
      ellipse(c,x,y+dip-13,8,7,'#ff7054');
      if(s.phase==='bite') {
        splash(c,x,y,t);
        c.font='900 74px sans-serif';
        c.textAlign='center';
        c.strokeStyle='#133e50';
        c.lineWidth=7;
        c.strokeText('!',x,y-54);
        c.fillStyle='#fff2a4';
        c.fillText('!',x,y-54);
      }
    }
  }
}

