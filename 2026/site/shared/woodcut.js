// A second print of the factory in day12/workshop/press.wgsl, drawn once at 2×.
function printWorkshop(canvas) {
  const g = canvas.getContext('2d');
  let seed = 122026;
  function random() {
    seed = Math.imul(1664525, seed) + 1013904223 >>> 0;
    return seed / 4294967296;
  }
  const ink = '#111211', snow = '#f3e6cb', red = '#ee3539';
  const dot = (x,y,r,color) => {
    g.beginPath(); g.arc(x,y,r,0,Math.PI*2); g.fillStyle=color; g.fill();
  };
  const line = (x,y,u,v,color,width=1) => {
    g.beginPath(); g.moveTo(x,y); g.lineTo(u,v);
    g.strokeStyle=color; g.lineWidth=width; g.stroke();
  };
  const rect = (x,y,w,h,color) => {
    g.fillStyle=color; g.fillRect(x,y,w,h);
  };
  const shape = (points,color) => {
    g.beginPath();
    for (const [x,y] of points) g.lineTo(x,y);
    g.closePath(); g.fillStyle=color; g.fill();
  };
  g.scale(2,2);
  rect(0,0,840,696,ink);
  dot(534,252,184,red);
  // Dry ink and horizontal streaks on the moon.
  g.save(); g.clip();
  for (let i=0;i<1300;i++) {
    const x=340+random()*380, y=random()*450;
    line(x,y,x+random()**4*85,y-.5,random()<.4?'#721b2259':'#ffab773d',random()*1.8);
  }
  g.restore();
  for (let i=0;i<580;i++) {
    const x=random()*840, y=random()*590;
    if (Math.hypot(x-534,y-252)>186) dot(x,y,.2+random()**3*2,random()>.7?snow:'#bdb39d');
  }
  for (const [x,y,s] of [[276,114,14],[728,86,10],[369,61,6],[781,182,6],[206,238,7]]) {
    shape([[x-s,y],[x-2,y-2],[x,y-s*1.5],[x+2,y-2],[x+s,y],[x+2,y+2],[x,y+s*1.5],[x-2,y+2]],snow);
  }
  function pine(x,y,h,color,lit) {
    const top=y-h;
    line(x,top,x,y,color,h*.021);
    for(let j=1;j<=18;j++){
      const t=j/18, v=top+h*t*.83;
      for(const side of [-1,1]){
        const w=side*h*(.02+.17*t)*(.6+.52*random());
        const a=x+w, b=v+h*(.04+random()*.09);
        shape([[x,v-h*.08],[a,b],[x+w*.5,b-h*.013],[a,b+h*.018],[x,b+h*.02]],color);
        if(lit && side===lit && random()<.8) {
          line(x+w*.35,v-h*.023,a,b,'#cabda7',h*.004*random()+.35);
          line(a,b,x+w*.68,b-h*.02,'#cabda7',h*.006);
        }
      }
    }
  }
  // Distant tree line.
  for(let x=170;x<860;x+=3+random()*6) {
    const y=417+30*Math.sin(x/68)-.001*(x-480)**2;
    rect(x,y,10,530-y,'#4a3930');
    pine(x,y+8,25+random()*65,'#4a3930');
  }
  for(let x=190;x<850;x+=10) pine(x,490,80+random()*80,ink);
  for(const [x,y] of [[429,253],[475,284]]) {
    for(let i=0;i<340;i++){
      const t=random(), a=x-104*t+Math.sin(t*10)*8+(random()-.5)*60*t;
      dot(a,y-130*t,random()*11+1,'rgba(245,230,206,'+(1-t)*.33+')');
    }
    shape([[x-8,y],[x+8,y],[x+14,400],[x-15,400]],ink);
    rect(x-12,y-3,24,8,ink); rect(x-11,y-4,22,2,snow);
    for(let j=1;j<5;j++) rect(x-8,y+j*16,14,6,'#9e3026');
  }
  for(let j=0;j<4;j++){
    const x=334+j*77, y=358-j*9;
    shape([[x,y],[x+78,y+32],[x+78,474],[x,474]],ink);
    line(x-3,y,x+76,y+32,snow,5);
    for(let k=0;k<17;k++)line(x+1,y+5+k*6,x+68,y+34+k*6,'#39322b',.9);
    for(let k=0;k<5;k++){
      const u=x+8+k*13;
      rect(u,y+47,7,34,random()<.4?red:'#ffe4a3');
      line(u+3,y+47,u+3,y+81,ink,1);
    }
    rect(x,y+59,74,2,ink); rect(x,y+70,74,2,ink);
  }
  // Tower and spire.
  rect(546,287,83,178,ink); rect(550,303,55,143,'#922c25');
  for(let y=307;y<441;y+=5) line(550,y,605,y,ink,.7);
  shape([[536,302],[578,199],[614,300]],ink);
  shape([[578,199],[609,300],[639,300]],'#322c26');
  line(536,301,578,199,snow,5); line(536,301,611,301,snow,3);
  line(578,199,578,170,ink,3); dot(578,197,5,snow);
  shape([[578,168],[608,174],[578,182]],ink);
  dot(578,341,25,ink); dot(578,341,20,snow);
  for(let k=0;k<12;k++){
    const c=Math.cos(k*Math.PI/6),s=Math.sin(k*Math.PI/6);
    line(578+c*15,341+s*15,578+c*19,341+s*19,ink,1.3);
  }
  line(578,341,578,328,ink,2.5); line(578,341,589,347,ink,2.5);
  for(let k=0;k<3;k++) rect(558+16*k,381,8,29,snow);
  for(let k=0;k<7;k++) rect(615,k*16+313,6,9,red);
  for(let k=0;k<5;k++){
    const x=304+k*80,y=428+random()*26;
    rect(x,y,92,56,ink);
    shape([[x-5,y],[x+23,y-32],[x+63,y-32],[x+90,y]],ink);
    line(x-5,y,x+23,y-32,snow,4); line(x+23,y-32,x+63,y-32,snow,4);
    line(x+23,y-32,x+49,y,snow,2);
    for(let n=0;n<5;n++)rect(x+10+15*n,y+5,7,12,n%2?snow:red);
  }
  for(let k=0;k<68;k++){
    const x=90+random()*740;
    if(Math.abs(x-514)>72) pine(x,509,random()*125+57,ink,x<500?1:-1);
  }
  // Bank of snow with a winding red footpath and fine carved shadows.
  const bank = x=>477+13*Math.sin(x/64)-.0009*(x-535)**2;
  for(let x=0;x<841;x++)rect(x,bank(x),1,696,snow);
  for(let k=0;k<2200;k++){
    const x=random()*840,y=bank(x)+random()*255;
    line(x,y,x+random()**2*78,y-2-random()*3,'#5e504044',random()*1.7);
  }
  g.fillStyle=red;
  g.fill(new Path2D('M517 490 C390 532 713 507 552 556 C328 623 611 588 649 696 L306 696 C235 574 692 544 535 532 Q396 521 517 490'));
  for(let k=0;k<120;k++){
    const x=random()*840;
    const y=558+random()*180;
    if(Math.abs(x-498)<168+(y-560)*.35) continue;
    line(x,y,x+random()*50,y-12,ink,random()*6);
  }
  for(const [x,y,h] of [[317,512,204],[735,515,233],[232,533,190],[688,544,138],[760,595,320],[290,601,260],[204,628,340],[99,615,232],[831,623,484],[130,710,330],[347,679,157],[720,713,214],[808,698,256]]) {
    pine(x,y,h,ink,x<510?1:-1);
  }
  shape([[0,488],[255,570],[489,696],[0,696]],ink);
  shape([[840,531],[651,628],[536,696],[840,696]],ink);
  for(let i=0;i<570;i++){
    const x=random()*840,y=225+random()*470;
    dot(x,y,random()**4*2.5+.33,snow);
  }
  // A stippled plate, with flecks at the edges of the cut.
  const image=g.getImageData(0,0,canvas.width,canvas.height);
  const data=image.data;
  for(let i=0;i<data.length;i+=4){
    const grain=(random()-.5)*38+(random()>.985?random()*130-50:0);
    for(let j=0;j<3;j++)data[i+j]+=grain;
  }
  g.putImageData(image,0,0);
}
