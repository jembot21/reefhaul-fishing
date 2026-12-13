export const islands=[
{
  name:'Papaya Pier',price:0,floor:0,ceiling:3,sea:'#12b8b4',deep:'#087e9a',sand:'#ffe9ad',rock:'#389c76',feature:'Coral gardens'
},
{
  name:'Mangrove Mews',price:240,floor:0,ceiling:4,sea:'#31bf9c',deep:'#086b76',sand:'#efe0a3',rock:'#327657',feature:'Tangled roots'
},
{
  name:'Copperwreck Cay',price:700,floor:1,ceiling:5,sea:'#13aeb3',deep:'#205d88',sand:'#f9d0a1',rock:'#ab7357',feature:'Sunken hull'
},
{
  name:'Kitebreak Atoll',price:1700,floor:2,ceiling:6,sea:'#51c6cf',deep:'#236b99',sand:'#fff1ca',rock:'#6a9993',feature:'Storm channel'
},
{
  name:'Bloomglass Isle',price:3800,floor:2,ceiling:6,sea:'#56cabc',deep:'#6662a5',sand:'#fbd5c6',rock:'#a26a9e',feature:'Violet coral'
},
{
  name:'Caldera Crown',price:8000,floor:3,ceiling:6,sea:'#1dbdb9',deep:'#214e79',sand:'#e7c7a1',rock:'#53617c',feature:'Volcanic shelf'
}
].map((i,n)=>( {
  ...i,species:Array.from( {
    length:8
  },(_,j)=>n*8+j)
}));
export const habitats=[ {
  name:'Coral head',x:600,y:415
}, {
  name:'Wreck',x:855,y:350
}, {
  name:'Weed bed',x:1100,y:430
}];
export const dayTime=t=>['Dawn','Noon','Dusk','Night'][Math.min(3,Math.floor(t/90))];
export const weatherAt=(t,day)=>['Calm','Breeze','Rain'][Math.floor(t/40+day-1)%3];
