function paint(c,n,win){
 const g=c.getContext('2d')
 function box(x,y,w,h,k){g.fillStyle=k;g.fillRect(Math.round(x),Math.round(y),w,h)}
 function disk(x,y,r,k){for(let i=-r;i<=r;i++){let a=Math.floor(Math.sqrt(r*r-i*i));box(x-a,y+i,2*a+1,1,k)}}
 const dark='#351f35',gold='#ffcf72',wood='#854137'
 box(0,0,360,200,'#733747')
 for(let x=0;x<360;x+=12){box(x,0,2,150,'#643142');box(x+2,0,1,150,'#89404a')}
 for(let y=140;y<200;y+=10){box(0,y,360,9,wood);box(0,y,360,1,'#ac5642');for(let x=y%20*4;x<360;x+=77)box(x,y,2,9,dark)}
 box(0,133,360,7,dark)
 for(let i=0;i<5;i++)box(65+i*4,156+i*2,230-i*8,40-i*4,['#522339','#ba5053',gold,'#a73e4d','#822e46'][i])
 box(130,12,100,82,dark);box(135,17,90,72,'#243261')
 for(let i=0;i<90;i++)box(136+i*37%87,18+(i*i*7+Date.now()/90)%68,1,1,'#ffecc7')
 disk(201,35,9,'#fff3be');disk(197,32,8,'#243261')
 for(let x=135;x<225;x+=10){let h=8+x%23;box(x,88-h,10,h,'#101e40');box(x,87-h,10,2,'#bbcfee');box(x+3,92-h,2,3,gold)}
 if(win)for(let i=0;i<20;i++)disk(160+Math.cos(i*2)*(Date.now()%1400)/65,46+Math.sin(i*2)*(Date.now()%1400)/65,1,i%2?gold:'pink')
 box(178,16,4,74,dark);box(134,55,92,3,dark)
 for(let x of [119,220])for(let i=0;i<21;i++)box(x+i,11,1,75+Math.round(4*Math.sin(i)),i%6<3?'#a82e44':'#cf4249')
 box(127,94,106,53,'#542735')
 for(let y=96;y<144;y+=7)for(let x=128;x<223;x+=16)box(x,y,15,6,'#b65a46')
 box(121,89,118,8,wood);box(120,89,120,2,gold);box(151,107,58,40,dark)
 for(let i=0;i<11;i++){let h=Math.round(9+11*Math.sin(i*.31)+6*Math.sin(Date.now()/160+i));box(158+i*4,143-h,5,h,'#ff632e');box(158+i*4,146-h/2,5,Math.ceil(h/2),gold)}
 let glow=g.createRadialGradient(180,139,3,180,139,86);glow.addColorStop(0,'#ffad3655');glow.addColorStop(1,'#ffab3100');box(90,53,180,147,glow)
 box(52,125,14,30,wood)
 for(let j=0;j<4;j++)for(let i=0;i<35;i++){let a=Math.floor(i*.65+j*6);box(59-a,29+j*22+i,2*a+1,1,i>30?'#103337':i<5?'#52816a':'#205847')}
 for(let i=0;i<52;i++){let a=i%13;disk(59+(a-6)*(2+Math.floor(i/13)),55+Math.floor(i/13)*22-Math.floor((a-6)**2/4),1,i%3?gold:'#ff8270')}
 for(let i=0;i<n;i++){let x=[53,72,40,82,59,33][i],y=[61,81,90,109,116,124][i];disk(x,y,5,dark);disk(x,y,4,i%2?'#88dcea':'#ff5464');disk(x-1,y-2,1,'white')}
 if(win){
  box(0,0,360,200,'#180b243d')
  for(let i=0;i<22;i++){
   const y=46+i*4,x=59+Math.sin(i*1.6)*(y-25)*.32
   const r=6+Math.sin(Date.now()/330+i)*3
   const halo=g.createRadialGradient(x,y,0,x,y,r)
   halo.addColorStop(0,'#fff58e');halo.addColorStop(1,'#ffbd3700')
   box(x-10,y-10,20,20,halo);disk(x,y,1,'#fff7c8')
  }
 }
 g.font='24px serif';g.fillStyle=gold;g.fillText('★',47,37)
 box(261,110,85,39,dark);box(264,113,79,31,wood);box(270,63,69,48,dark);box(273,66,63,42,'#bd6748');box(277,70,46,34,'#382942');disk(330,78,3,gold);disk(330,89,3,gold)
 disk(290,32,16,dark);disk(290,32,13,'#ffe2a3');box(289,22,2,11,dark);box(290,32,7,2,dark)
 for(let i=0;i<360;i++){let y=3+9*Math.abs(Math.sin(i*Math.PI/120));box(i,y,1,2,'#183436');if(i%10===5)disk(i,y+3,2,i%20===5?gold:'#ff8966')}

 // Two seated sprites on the hearth rug
 const ink='#211826',skin='#ffc198',shade='#d88769'
 const time=Date.now(),look=time%7000>4100
 for(let j=0;j<2;j++){
  const x=j?196:165,y=j?132:137,d=j?-1:1
  const hair=j?'#211b26':'#51302c',cloth=j?'#243251':'#372330'
  const dot=(a,b,r,k)=>disk(x+a*d,y+b,r,k)
  const rect=(a,b,w,h,k)=>box(x+a*d-(j?w-1:0),y+b,w,h,k)
  rect(-19,46-j*-5,38,3,'#532034')
  dot(0,25,15,ink);rect(-14,18,29,21,cloth)
  for(let side of [-1,1]){
   dot(12*side,25,6,cloth)
   rect(12*side-4,24,9,11,cloth)
   dot(11*side,35,4,skin)
   dot(12*side,39,7,ink)
   dot(12*side,38,6,j?'#373144':cloth)
  }
  rect(-13,36,27,10,cloth)
  if(j){
   rect(-6,14,13,21,'#f53852')
   for(let a of [-1,1]){
    rect(a*10-2,17,4,14,'#394d72')
    dot(a*4,16,3,'#ff586a')
   }
   rect(0,20,1,2,'#ffb09b');rect(0,25,1,2,'#ffb09b')
   rect(-13,36,27,12,'#373144')
  }else{
   for(let b=18;b<45;b+=5)for(let a=-12;a<=12;a+=6){
    let u=a+(b%2)*2
    rect(u-1,b,3,1,'#df775c');rect(u,b-1,1,3,'#f69c74');rect(u,b,1,1,'#fff1ae')
   }
  }
  for(let a of [-1,1]){
   dot(a*5,44+j*4,4,ink);rect(a*5-3,45+j*4,7,2,'#f4ccac')
  }
  dot(0,0,16,ink);dot(0,-2,15,hair)
  for(let a of [-1,1])for(let b=0;b<(j?13:24);b+=3){
   dot(a*(13+Math.round(Math.sin(b/3))),b,4,j?hair:b>15?'#985738':hair)
   rect(a*14,b,1,3,j?'#44313a':b>13?'#eeaa66':'#996044')
  }
  const shift=look?2:0
  dot(shift,2,12,j?'#573432':shade);dot(shift,j?0:1,11,skin)
  if(j){rect(-5+shift,7,11,2,'#784738');rect(-4+shift,9,9,2,skin)}
  for(let a of [-1,1]){
   dot(a*7,-10,5,hair);dot(a*10,-7,4,hair)
   rect(a*7-2,-13,5,1,j?'#58414a':'#ab6942')
   rect(a*5-2+shift,-3,5,1,hair)
   rect(a*5-1+shift+(look?1:0),1,3,time%3700<160?1:4,ink)
   rect(a*8-1+shift,5,3,1,'#ed887a')
  }
  rect(shift-2,8,5,1,'#943d48')
 }
 if(look){
  const h=113+Math.round(Math.sin(time/300)*2)
  disk(178,h,3,'#ff5675');disk(184,h,3,'#ff5675')
  for(let i=0;i<7;i++)box(175+i,h+i,13-2*i,1,'#ff5675')
 }
}
