// Original local names, body plans, liveries and weight ranges; eight per island.
export const tiers=[
{
  name:'Common',color:'#bdd8d5',base:14
}, {
  name:'Uncommon',color:'#8cdf75',base:26
},
{
  name:'Rare',color:'#54d9ff',base:48
}, {
  name:'Epic',color:'#cc9cff',base:95
},
{
  name:'Legend',color:'#ffc45a',base:170
}, {
  name:'Mythic',color:'#ff8ca4',base:280
},
{
  name:'Secret',color:'#fff3ae',base:520
}
];
const rows=[
['Pebblefin',0,'round','#ffd563',.4,1.8,'dots'],
['Pepperkip',0,'dart','#fa785c',.3,1.5,'stripes'],
['Lime Skipper',0,'long','#bbdf66',.5,2.4,'line'],
['Ribbon Pip',1,'long','#68d5f0',.7,3,'stripes'],
['Apricot Puff',1,'puff','#ffb069',1,3.4,'dots'],
['Cobalt Beak',2,'beak','#398ee3',1.5,5,'bands'],
['Coral Comet',2,'dart','#ff637f',2,6,'line'],
['Sunbutton Ray',3,'ray','#f2c24e',3,8,'dots'],
['Moss Muncher',0,'round','#b1d66a',.6,2.6,'dots'],
['Tangerine Sail',1,'sail','#ff9b54',1,4,'bands'],
['Bramble Gill',1,'beak','#b275b7',1,4,'stripes'],
['Mint Lantern',2,'round','#6df0c1',2,5,'line'],
['Orchid Dart',2,'dart','#d580d9',2,7,'dots'],
['Bumble Keel',3,'sail','#ffe16b',3,9,'bands'],
['Glass Petal',3,'ray','#9eece5',4,10,'line'],
['Velvet Crown',4,'puff','#9666dd',5,13,'dots'],
['Rusty Chisel',1,'beak','#de9a68',1,4,'bands'],
['Copper Cobb',1,'round','#da774b',1.5,5,'dots'],
['Anchor Fang',2,'long','#6bc4c7',2,8,'bands'],
['Flareback',2,'sail','#fe916a',3,9,'stripes'],
['Barnacle Drum',3,'puff','#c4b99d',4,12,'dots'],
['Serrate Snap',3,'dart','#ea6c54',5,14,'line'],
['Brass Corsair',4,'beak','#eabe50',7,18,'bands'],
['Wreck Regent',5,'sail','#f06b8c',10,24,'dots'],
['Cloud Sprat',2,'dart','#c7eff6',2,6,'line'],
['Foam Nib',2,'beak','#74decb',2,7,'dots'],
['Azure Disc',3,'round','#59abef',4,11,'bands'],
['Windneedle',3,'long','#b4ceef',5,14,'line'],
['Crimson Kite',4,'ray','#f47990',7,19,'dots'],
['Thunder Tuft',4,'puff','#c2a3ef',8,20,'stripes'],
['Tempest Sail',5,'sail','#5887ce',12,28,'bands'],
['Skyvault',6,'ray','#b0f8ee',15,34,'stars'],
['Plum Peeper',2,'puff','#ab75b9',2,7,'dots'],
['Ember Flute',3,'long','#f4a45d',4,12,'bands'],
['Bloomjaw',3,'beak','#f57ca7',5,14,'line'],
['Violet Dancer',4,'sail','#ae89ed',8,20,'stripes'],
['Rose Mosaic',4,'round','#ed8eab',9,21,'dots'],
['Prism Thorn',5,'dart','#91e3d7',12,28,'bands'],
['Petal Leviathan',5,'ray','#dba3e3',15,32,'stars'],
['The Blush Below',6,'puff','#fff0bf',20,40,'stars'],
['Obsidian Wink',3,'round','#597b99',5,14,'dots'],
['Sulfur Flit',3,'dart','#f6cc63',6,15,'bands'],
['Lava Quill',4,'long','#f78058',8,22,'line'],
['Cinder Crest',4,'sail','#de6583',10,24,'stripes'],
['Opal Maw',5,'beak','#a5dddc',14,30,'dots'],
['Caldera Wing',5,'ray','#f4b668',16,35,'bands'],
['Crown of Salt',6,'sail','#ffe29b',24,45,'stars'],
['Last Meridian',6,'long','#d6f9f5',28,55,'stars']
];
export const species=rows.map((r,id)=>( {
  id,name:r[0],tier:r[1],shape:r[2],color:r[3],min:r[4],max:r[5],pattern:r[6],behavior:['surger','diver','circler','bulldog'][id%4],island:Math.floor(id/8),time:['Dawn','Noon','Dusk','Night'][id%4],weather:['Calm','Breeze','Rain'][id%3],habitat:['Coral head','Wreck','Weed bed'][id%3]
}));
export const mutations=[
{
  name:'Natural',color:null,multiplier:1,chance:.88
},
{
  name:'Sunfoil',color:'#ffd34e',multiplier:2.5,chance:.06
},
{
  name:'Pearlglass',color:'#d8fff5',multiplier:3.5,chance:.04
},
{
  name:'Squallink',color:'#977bff',multiplier:5,chance:.02
}
];
