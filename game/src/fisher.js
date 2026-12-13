import { ellipse, path } from './render-fish.js';
export function fisher(c,s,t) {
  // Pier drawn in perspective; plank seams, edge fascia, bolts, deep piles.
  path(c,[['moveTo',-20,603],['lineTo',332,491],['lineTo',426,536],['lineTo',87,720],['lineTo',0,720]],'#b77742','#694a36',4);
  path(c,[['moveTo',87,720],['lineTo',426,536],['lineTo',426,559],['lineTo',144,720]],'#805034','#634330',3);
  for(let i=0; i<10; i++) {
    const k=i/10;
    path(c,[['moveTo',-20+k*352,603-k*112],['lineTo',87+k*339,720-k*184]],null,'#714d34',2);
  }
  for(let i=0; i<3; i++) {
    const x=148+i*112,y=638-i*57;
    path(c,[['moveTo',x,y],['lineTo',x+4,y+81]],null,'#614934',21);
    ellipse(c,x,y,13,7,'#e8b76e','#735032',2);
  }
  const x=267+s.spot*14,y=477,active=s.phase==='fight'||s.phase==='catch',lean=active?-9:0;
  c.save();
  c.translate(x,y);
  c.rotate(lean*Math.PI/180);
  ellipse(c,0,59,58,12,'#443f3b44');
  // Big rubber shoes and bent knees.
  path(c,[['moveTo',-22,8],['lineTo',-33,46],['lineTo',-52,52]],null,'#18445c',23);
  path(c,[['moveTo',15,10],['lineTo',26,44],['lineTo',39,51]],null,'#20556b',23);
  ellipse(c,-44,55,26,11,'#f8d16e','#103e50',3);
  ellipse(c,35,53,25,11,'#f8d16e','#103e50',3);
  path(c,[['moveTo',-37,-57],['quadraticCurveTo',-51,-18,-30,20],['quadraticCurveTo',5,34,34,8],['lineTo',33,-49],['closePath']],'#ff7559','#123e50',4);
  path(c,[['moveTo',-14,-57],['lineTo',-12,15],['lineTo',15,17],['lineTo',14,-58]],'#fff0b5',null);
  path(c,[['moveTo',-30,-39],['lineTo',-29,-13],['lineTo',-7,-13]],null,'#bd523e',3);
  // Head, ear, nose and expression.
  ellipse(c,0,-82,37,38,'#cc8555','#173f4c',4);
  ellipse(c,31,-80,9,12,'#e7a36b','#173f4c',2);
  path(c,[['moveTo',17,-88],['quadraticCurveTo',53,-80,31,-71]],'#e7a36b','#173f4c',3);
  ellipse(c,17,-91,9,11,'#fff8de');
  ellipse(c,21,-90,4,6,'#143e4f');
  path(c,[['moveTo',8,-106],['lineTo',25,-110]],null,'#183c4c',4);
  path(c,[['moveTo',8,-66],['quadraticCurveTo',22,active?-75:-57,28,-65]],null,'#603d36',3);
  // Woven oversized sunhat and teal band.
  ellipse(c,-4,-115,62,15,'#fbd77a','#855e3b',3);
  path(c,[['moveTo',-40,-117],['quadraticCurveTo',-44,-158,-7,-158],['quadraticCurveTo',27,-159,33,-117]],'#efba5a','#855e3b',3);
  path(c,[['moveTo',-41,-125],['quadraticCurveTo',0,-114,32,-126]],null,'#269c95',12);
  // Both hands grip the same rod, elbows bent against the load.
  path(c,[['moveTo',-32,-41],['quadraticCurveTo',-6,-7,48,-54]],null,'#cf885b',17);
  path(c,[['moveTo',26,-43],['quadraticCurveTo',39,-24,58,-63]],null,'#e7a36b',16);
  ellipse(c,53,-57,12,10,'#e7a36b','#734e3b',2);
  c.restore();
  const base= {
    x:x+51,y:y-58
  },tip= {
    x:active?480:434,y:active?259:245
  };
  path(c,[['moveTo',base.x-18,base.y+25],['quadraticCurveTo',393,active?235:303,tip.x,tip.y]],null,'#174857',8);
  path(c,[['moveTo',base.x-18,base.y+25],['quadraticCurveTo',393,active?235:303,tip.x,tip.y]],null,'#edc778',3);
  ellipse(c,base.x-1,base.y+6,13,13,'#2a7b83','#123d4a',3);
  ellipse(c,base.x-1,base.y+6,5,5,'#f3cf78');
  return tip;
}

