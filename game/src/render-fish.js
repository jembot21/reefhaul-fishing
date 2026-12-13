// Curved, outlined fish with seven body plans and species-specific markings.
export function path(c,commands,fill,stroke='#134759',width=3) {
  c.beginPath();
  for(const [op,...args]of commands)c[op](...args);
  if(fill) {
    c.fillStyle=fill;
    c.fill();
  }
  if(stroke) {
    c.strokeStyle=stroke;
    c.lineWidth=width;
    c.lineJoin='round';
    c.stroke();
  }
}
export function ellipse(c,x,y,rx,ry,color,stroke=null,width=2) {
  c.beginPath();
  c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  c.fillStyle=color;
  c.fill();
  if(stroke) {
    c.strokeStyle=stroke;
    c.lineWidth=width;
    c.stroke();
  }
}
export function drawFish(c,f,x,y,size=100,mutation=0,angle=0,shadow=false) {
  c.save();
  c.translate(x,y);
  c.rotate(angle);
  c.scale(size/200,size/200);
  const col=shadow==='index'?'#8bccc8':shadow?'#075c76':(['', '#ffd34e','#d8fff5','#977bff'][mutation]||f.color);
  const ink=shadow?null:'#103f54',shape=f.shape;
  c.globalAlpha=shadow==='index'?.65:shadow?.38:1;
  // Tail is opposite the mouth, with an internal ray and a deep notch.
  path(c,[['moveTo',-63,-6],['lineTo',-123,-51],['quadraticCurveTo',-110,0,-123,48],['lineTo',-62,12],['closePath']],col,ink,4);
  if(!shadow)path(c,[['moveTo',-113,-30],['lineTo',-75,2],['lineTo',-112,29]],null,ink,2);
  const h=shape==='long'?23:shape==='puff'?65:shape==='round'?58:shape==='ray'?75:43;
  // Sailfish carry a high, scalloped dorsal; others have a compact crown.
  path(c,[['moveTo',-48,-h*.7],['quadraticCurveTo',-35,-h-(shape==='sail'?66:23),-10,-h-13],['lineTo',10,-h-23],['lineTo',37,-h*.7],['closePath']],col,ink,3);
  if(shape==='ray') {
    path(c,[['moveTo',-65,0],['quadraticCurveTo',-25,-104,66,-28],['quadraticCurveTo',105,0,65,28],['quadraticCurveTo',-25,104,-65,0]],col,ink,4);
  }
  else {
    path(c,[['moveTo',-78,0],['bezierCurveTo',-62,-h*1.3,48,-h*1.25,79,-h*.25],
    ['quadraticCurveTo',shape==='beak'?118:100,0,78,h*.4],
    ['bezierCurveTo',35,h*1.15,-59,h*1.25,-78,0]],col,ink,4);
  }
  if(!shadow) {
    // Curved light wraps the body; every livery keeps its species identity.
    c.save();
    const glaze=c.createLinearGradient(0,-h,0,h);
    glaze.addColorStop(0,'#fff8c980');glaze.addColorStop(.45,'#ffffff00');glaze.addColorStop(1,'#082f5e80');
    ellipse(c,0,0,72,h*.85,glaze);
    c.restore();
    c.save();
    c.globalAlpha=.27;
    ellipse(c,11,h*.32,56,h*.42,'#fff9d5');
    c.restore();
    if(f.pattern==='dots'||f.pattern==='stars')for(let i=0; i<9; i++) {
      const xx=-44+(i%4)*27,yy=-h*.4+Math.floor(i/4)*h*.32;
      ellipse(c,xx,yy,shape==='puff'?5:3.6,shape==='puff'?5:3.6,mutation?'#fffbdc':'#134b69');
    }
    if(f.pattern==='bands'||f.pattern==='stripes')for(let i=0; i<4; i++) {
      path(c,[['moveTo',-45+i*23,-h*.68],['quadraticCurveTo',-59+i*23,0,-40+i*23,h*.69]],null,'#164d69',f.pattern==='bands'?9:3);
    }
    if(f.pattern==='line') {
      path(c,[['moveTo',-62,1],['quadraticCurveTo',5,-h*.2,68,-3]],null,'#fff0a6',6);
      for(let i=0;i<5;i++)path(c,[['moveTo',-49+i*18,7],['lineTo',-57+i*18,17]],null,f.color,3);
    }
    if(f.pattern==='stars')for(let i=0;i<5;i++) {
      const xx=-40+i*20,yy=(i%2?1:-1)*h*.33;
      path(c,[['moveTo',xx-5,yy],['lineTo',xx+5,yy],['moveTo',xx,yy-6],['lineTo',xx,yy+6]],null,'#fffde4',2);
    }
    for(let i=0;i<5;i++)path(c,[['moveTo',-46+i*15,-h*.8],['lineTo',-35+i*12,-h-(shape==='sail'?42:7)]],null,mutation?'#fff3b7':f.color,2);
    path(c,[['moveTo',7,4],['quadraticCurveTo',-10,40,-31,26],['quadraticCurveTo',-6,8,7,4]],'#ffb356',ink,3);
    path(c,[['moveTo',42,-h*.46],['quadraticCurveTo',30,5,43,h*.5]],null,ink,2.5);
    ellipse(c,65,-h*.27,14,15,'#fffcdf',ink,2);
    ellipse(c,70,-h*.27,6.3,8.5,'#102d43');
    ellipse(c,72,-h*.27-4,2.3,2.5,'white');
    path(c,[['moveTo',79,7],['quadraticCurveTo',88,12,91,5]],null,ink,2.5);
    if(shape==='puff')for(let i=0; i<7; i++) {
      const a=i/6*Math.PI;
      path(c,[['moveTo',Math.cos(a)*58,-Math.sin(a)*60],['lineTo',Math.cos(a)*72,-Math.sin(a)*75]],null,ink,3);
    }
    ellipse(c,22,-h*.63,21,5,'#fff6bc');
  }
  c.restore();
}
