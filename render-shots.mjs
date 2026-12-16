// MIDNIGHT DINER v2 screenshot renderer — stdlib only (zlib), no deps.
// Draws three 1280x720 posterised gameplay screenshots as PNGs.
import { deflateSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";

const W = 1280, H = 720;
const hex = s => [parseInt(s.slice(1,3),16), parseInt(s.slice(3,5),16), parseInt(s.slice(5,7),16)];
class Cv {
  constructor(){ this.p = new Uint8Array(W*H*3); }
  set(x,y,c){ x|=0; y|=0; if(x<0||y<0||x>=W||y>=H) return;
    const i=(y*W+x)*3; this.p[i]=c[0]; this.p[i+1]=c[1]; this.p[i+2]=c[2]; }
  rect(x,y,w,h,c){ for(let j=y;j<y+h;j++) for(let i=x;i<x+w;i++) this.set(i,j,c); }
  circle(cx,cy,r,c){ for(let j=cy-r;j<=cy+r;j++) for(let i=cx-r;i<=cx+r;i++)
    if((i-cx)**2+(j-cy)**2<=r*r) this.set(i,j,c); }
  ellipse(cx,cy,rx,ry,c){ for(let j=cy-ry;j<=cy+ry;j++) for(let i=cx-rx;i<=cx+rx;i++)
    if(((i-cx)/rx)**2+((j-cy)/ry)**2<=1) this.set(i,j,c); }
  ring(cx,cy,r,t,c){ for(let j=cy-r-t;j<=cy+r+t;j++) for(let i=cx-r-t;i<=cx+r+t;i++){
    const d=Math.hypot(i-cx,j-cy); if(d<=r&&d>=r-t) this.set(i,j,c); } }
  tri(x1,y1,x2,y2,x3,y3,c){ const minx=Math.min(x1,x2,x3),maxx=Math.max(x1,x2,x3),
    miny=Math.min(y1,y2,y3),maxy=Math.max(y1,y2,y3);
    const s=(ax,ay,bx,by,px,py)=>(px-bx)*(ay-by)-(ax-bx)*(py-by);
    for(let j=miny;j<=maxy;j++) for(let i=minx;i<=maxx;i++){
      const d1=s(x1,y1,x2,y2,i,j),d2=s(x2,y2,x3,y3,i,j),d3=s(x3,y3,x1,y1,i,j);
      if(!((d1<0||d2<0||d3<0)&&(d1>0||d2>0||d3>0))) this.set(i,j,c); } }
  line(x1,y1,x2,y2,t,c){ const n=Math.max(Math.abs(x2-x1),Math.abs(y2-y1),1);
    for(let i=0;i<=n;i++) this.circle(x1+(x2-x1)*i/n, y1+(y2-y1)*i/n, t/2, c); }
  text(str,x,y,scale,c,align="left"){
    const w=str.length*6*scale-scale;
    let cx = align==="center" ? x-w/2 : align==="right" ? x-w : x;
    for(const ch of str.toUpperCase()){
      const g=FONT[ch]||FONT[" "];
      for(let r=0;r<7;r++) for(let col=0;col<5;col++)
        if(g[r][col]==="#") this.rect(cx+col*scale, y+r*scale, scale, scale, c);
      cx+=6*scale;
    }
    return w;
  }
  png(path){
    const raw=Buffer.alloc(H*(1+W*3));
    for(let y=0;y<H;y++){ raw[y*(1+W*3)]=0;
      Buffer.from(this.p.buffer, y*W*3, W*3).copy(raw, y*(1+W*3)+1); }
    const chunk=(type,data)=>{ const len=Buffer.alloc(4); len.writeUInt32BE(data.length);
      const td=Buffer.concat([Buffer.from(type),data]);
      const crc=Buffer.alloc(4); crc.writeUInt32BE(crc32(td)>>>0);
      return Buffer.concat([len,td,crc]); };
    const ihdr=Buffer.alloc(13); ihdr.writeUInt32BE(W,0); ihdr.writeUInt32BE(H,4);
    ihdr[8]=8; ihdr[9]=2;
    writeFileSync(path, Buffer.concat([
      Buffer.from([137,80,78,71,13,10,26,10]), chunk("IHDR",ihdr),
      chunk("IDAT",deflateSync(raw,{level:9})), chunk("IEND",Buffer.alloc(0))]));
  }
}
const CRC_T=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;
  for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
function crc32(buf){let c=0xFFFFFFFF;for(const b of buf)c=CRC_T[(c^b)&255]^(c>>>8);
  return (c^0xFFFFFFFF)>>>0;}

// 5x7 bitmap font (authored for this renderer)
const F=(...r)=>r;
const FONT={
"A":F(" ### ","#   #","#   #","#####","#   #","#   #","#   #"),
"B":F("#### ","#   #","#   #","#### ","#   #","#   #","#### "),
"C":F(" ####","#    ","#    ","#    ","#    ","#    "," ####"),
"D":F("#### ","#   #","#   #","#   #","#   #","#   #","#### "),
"E":F("#####","#    ","#    ","#### ","#    ","#    ","#####"),
"F":F("#####","#    ","#    ","#### ","#    ","#    ","#    "),
"G":F(" ####","#    ","#    ","#  ##","#   #","#   #"," ####"),
"H":F("#   #","#   #","#   #","#####","#   #","#   #","#   #"),
"I":F("#####","  #  ","  #  ","  #  ","  #  ","  #  ","#####"),
"J":F("#####","    #","    #","    #","    #","#   #"," ### "),
"K":F("#   #","#  # ","# #  ","##   ","# #  ","#  # ","#   #"),
"L":F("#    ","#    ","#    ","#    ","#    ","#    ","#####"),
"M":F("#   #","## ##","# # #","# # #","#   #","#   #","#   #"),
"N":F("#   #","##  #","# # #","#  ##","#   #","#   #","#   #"),
"O":F(" ### ","#   #","#   #","#   #","#   #","#   #"," ### "),
"P":F("#### ","#   #","#   #","#### ","#    ","#    ","#    "),
"Q":F(" ### ","#   #","#   #","#   #","# # #","#  # "," ## #"),
"R":F("#### ","#   #","#   #","#### ","# #  ","#  # ","#   #"),
"S":F(" ####","#    ","#    "," ### ","    #","    #","#### "),
"T":F("#####","  #  ","  #  ","  #  ","  #  ","  #  ","  #  "),
"U":F("#   #","#   #","#   #","#   #","#   #","#   #"," ### "),
"V":F("#   #","#   #","#   #","#   #","#   #"," # # ","  #  "),
"W":F("#   #","#   #","#   #","# # #","# # #","## ##","#   #"),
"X":F("#   #"," # # ","  #  ","  #  ","  #  "," # # ","#   #"),
"Y":F("#   #","#   #"," # # ","  #  ","  #  ","  #  ","  #  "),
"Z":F("#####","    #","   # ","  #  "," #   ","#    ","#####"),
"0":F(" ### ","#  ##","# # #","##  #","#   #","#   #"," ### "),
"1":F("  #  "," ##  ","  #  ","  #  ","  #  ","  #  ","#####"),
"2":F(" ### ","#   #","    #","   # ","  #  "," #   ","#####"),
"3":F("#####","   # ","  #  ","   # ","    #","#   #"," ### "),
"4":F("   # ","  ## "," # # ","#  # ","#####","   # ","   # "),
"5":F("#####","#    ","#### ","    #","    #","#   #"," ### "),
"6":F(" ### ","#    ","#    ","#### ","#   #","#   #"," ### "),
"7":F("#####","    #","   # ","   # ","  #  ","  #  ","  #  "),
"8":F(" ### ","#   #","#   #"," ### ","#   #","#   #"," ### "),
"9":F(" ### ","#   #","#   #"," ####","    #","    #"," ### "),
" ":F("     ","     ","     ","     ","     ","     ","     "),
"!":F("  #  ","  #  ","  #  ","  #  ","  #  ","     ","  #  "),
"/":F("    #","    #","   # ","  #  "," #   ","#    ","#    "),
"-":F("     ","     ","     ","#####","     ","     ","     "),
":":F("     ","  #  ","     ","     ","     ","  #  ","     "),
".":F("     ","     ","     ","     ","     ","     ","  #  "),
"'":F("  #  ","  #  "," #   ","     ","     ","     ","     "),
">":F("#    "," #   ","  #  ","   # ","  #  "," #   ","#    "),
};
const C={ink:hex("#17202a"),cream:hex("#fff7e6"),red:hex("#ff2e2e"),
  green:hex("#1fae5f"),orange:hex("#ffb340"),cat:hex("#f59e42"),
  catD:hex("#d97c26"),pink:hex("#ff8fb2"),white:hex("#ffffff")};
const PAL=["#ff5a4e","#ffb340","#8ef0d2","#6ee7ff","#ff8fb2","#f9f871","#c39bff","#7ee081"].map(hex);
function rng(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}

// Big cat conductor: hero focal subject
function cat(cv,cx,cy,r,hat,scarf){
  cv.ellipse(cx,cy+r*0.95,r*0.78,r*0.55,scarf);                    // body/scarf
  for(const d of[-1,1]){                                           // ears
    cv.tri(cx+d*r*0.82,cy-r*0.45,cx+d*r*0.95,cy-r*1.25,cx+d*r*0.25,cy-r*0.82,C.cat);
    cv.tri(cx+d*r*0.74,cy-r*0.58,cx+d*r*0.84,cy-r*1.05,cx+d*r*0.38,cy-r*0.78,C.pink); }
  cv.circle(cx,cy,r,C.cat);
  cv.ellipse(cx,cy+r*0.38,r*0.52,r*0.36,C.cream);                 // muzzle
  cv.rect(cx-r*0.72,cy-r*1.18,r*1.44,r*0.42,hat);                  // conductor hat
  cv.rect(cx-r*0.88,cy-r*0.82,r*1.76,r*0.16,C.orange);
  cv.circle(cx,cy-r*0.97,r*0.14,C.orange);
  for(const d of[-1,1]){
    cv.circle(cx+d*r*0.36,cy-r*0.12,r*0.13,C.ink);
    cv.circle(cx+d*r*0.36+r*0.04,cy-r*0.17,r*0.045,C.white);
    cv.circle(cx+d*r*0.68,cy+r*0.28,r*0.14,C.pink);               // cheeks
    for(let j=0;j<3;j++) cv.line(cx+d*r*0.42,cy+r*(0.3+j*0.13),
      cx+d*r*1.12,cy+r*(0.14+j*0.2),Math.max(3,r*0.035),C.ink); } // whiskers
  cv.tri(cx-r*0.11,cy+r*0.18,cx+r*0.11,cy+r*0.18,cx,cy+r*0.34,C.red); // nose
  cv.line(cx,cy+r*0.34,cx-r*0.22,cy+r*0.44,Math.max(3,r*0.04),C.ink);
  cv.line(cx-r*0.22,cy+r*0.44,cx-r*0.34,cy+r*0.34,Math.max(3,r*0.04),C.ink);
  cv.line(cx,cy+r*0.34,cx+r*0.22,cy+r*0.44,Math.max(3,r*0.04),C.ink);
  cv.line(cx+r*0.22,cy+r*0.44,cx+r*0.34,cy+r*0.34,Math.max(3,r*0.04),C.ink);
  for(let j=-1;j<2;j++) cv.line(cx+j*r*0.3,cy-r*0.62,cx+j*r*0.3,cy-r*0.4,
    Math.max(4,r*0.06),C.catD);                                   // forehead stripes
}

// Dense diner-car panel. `swaps` = indices of objects the dark changed.
function panel(cv,x,y,w,h,theme,seed,swapped,rings){
  const r=rng(seed);
  cv.rect(x,y,w,h,theme.wall);
  // wallpaper: dense diamond/dot pattern so no wall reads empty
  for(let j=0;j<12;j++) for(let i=0;i<16;i++){
    const dx=x+20+i*(w-40)/15, dy=y+h*0.27+j*h*0.045;
    cv.circle(dx,dy,3,(i+j)%2?theme.trim:PAL[(i+j)%8]); }
  // bunting garland under the windows
  for(let i=0;i<14;i++){ const gx=x+24+i*(w-48)/13, gy=y+h*0.265+Math.sin(i/13*Math.PI)*10;
    cv.tri(gx-13,gy,gx+13,gy,gx,gy+22,PAL[i%8]); }
  cv.rect(x,y,w,h*0.24,theme.sky);                                 // window band
  for(let i=0;i<46;i++) cv.circle(x+r()*w,y+r()*h*0.22,2+r()*2.5,C.cream);
  cv.circle(x+w*0.86,y+h*0.11,26,hex("#ffe9a8"));                  // moon
  cv.circle(x+w*0.83,y+h*0.09,22,theme.sky);
  for(let i=0;i<7;i++){ const wx=x+18+i*(w-36)/6;                  // window mullions + hills
    cv.rect(wx,y,5,h*0.24,theme.trim);
    cv.tri(wx,y+h*0.24,wx+(w-36)/6,y+h*0.24,wx+(w-36)/12,y+h*0.13,hex("#123a4a")); }
  cv.rect(x,y+h*0.24,w,7,theme.trim);
  // menu board with dish lines
  cv.rect(x+16,y+h*0.28,w*0.34,h*0.2,C.ink);
  cv.rect(x+16,y+h*0.28,w*0.34,5,theme.trim);
  for(let i=0;i<5;i++){ cv.rect(x+26,y+h*0.32+i*h*0.032,w*(0.16+r()*0.12),5,C.cream);
    cv.circle(x+w*0.31,y+h*0.325+i*h*0.032,5,PAL[i%8]); }
  // shelves of jars (two rows, right side)
  const objs=[];
  for(let row=0;row<2;row++){
    const sy=y+h*(0.34+row*0.13);
    cv.rect(x+w*0.38,sy+22,w*0.58,6,hex("#3a2410"));
    for(let i=0;i<11;i++){ const jx=x+w*0.41+i*w*0.052, s=16+r()*9;
      objs.push({k:"jar",x:jx,y:sy,c:PAL[(r()*8)|0],s}); } }
  for(let i=0;i<6;i++) objs.push({k:"lamp",x:x+44+i*(w-88)/5,y:y+h*0.3,c:PAL[(r()*8)|0],s:15});
  for(let i=0;i<5;i++) objs.push({k:"art",x:x+52+i*(w-104)/4,y:y+h*0.56,c:PAL[(r()*8)|0],s:19+r()*8});
  for(let i=0;i<6;i++) objs.push({k:"plant",x:x+36+i*(w-72)/5,y:y+h*0.7,c:hex("#2fbf71"),s:15+r()*9});
  cv.rect(x,y+h*0.78,w,h*0.22,hex("#3a2410"));                     // counter
  cv.rect(x,y+h*0.78,w,8,theme.trim);
  for(let i=0;i<7;i++) objs.push({k:"plate",x:x+44+i*(w-88)/6,y:y+h*0.86,c:PAL[(r()*8)|0],s:19});
  for(let i=0;i<6;i++) objs.push({k:"cup",x:x+66+i*(w-120)/5,y:y+h*0.94,c:PAL[(r()*8)|0],s:12});
  for(let i=0;i<4;i++) objs.push({k:"person",x:x+w*(0.16+i*0.23),y:y+h*0.72,
    c:PAL[(r()*8)|0],s:25,skin:PAL[(r()*8)|0]});
  for(let i=0;i<5;i++) objs.push({k:"bag",x:x+40+i*(w-80)/4,y:y+h*0.985,c:PAL[(r()*8)|0],s:15});
  // subtle swaps: small colour change / shrink / vanish / grow
  const swapIdx=[3,14,24,31,40,47,55].filter(i=>i<objs.length);
  objs.forEach((o,i)=>{
    let {k,x:ox,y:oy,c,s}=o;
    if(swapped&&swapIdx.includes(i)){ const kind=swapIdx.indexOf(i)%4;
      if(kind===2&&k!=="person") return;
      if(kind===0) c=PAL[(PAL.indexOf(c)+3)%8];
      if(kind===1) s*=0.45; if(kind===3) s*=1.65; }
    if(k==="jar"){ cv.rect(ox-s/2,oy-s+8,s,s*1.35,c); cv.rect(ox-s/2,oy-s+8,s,5,C.cream);
      cv.circle(ox,oy+8,s*0.22,C.cream); }
    else if(k==="lamp"){ cv.line(ox,y+h*0.24,ox,oy-6,3,C.ink);
      cv.tri(ox-s,oy+10,ox+s,oy+10,ox,oy-10,c); cv.circle(ox,oy+14,7,hex("#ffe9a8")); }
    else if(k==="art"){ cv.rect(ox-s,oy-s*0.75,s*2,s*1.5,theme.trim);
      cv.rect(ox-s+4,oy-s*0.75+4,s*2-8,s*1.5-8,C.cream);
      cv.circle(ox,oy-4,s*0.4,c); cv.tri(ox-s*0.7,oy+s*0.6,ox+s*0.7,oy+s*0.6,ox,oy-s*0.1,PAL[(i+2)%8]); }
    else if(k==="plant"){ cv.tri(ox-11,oy+16,ox+11,oy+16,ox+7,oy+34,hex("#b3541e"));
      cv.tri(ox-11,oy+16,ox-7,oy+34,ox+7,oy+34,hex("#b3541e"));
      for(let j=-2;j<3;j++) cv.ellipse(ox+j*8,oy-4,6,s,c); }
    else if(k==="plate"){ cv.ellipse(ox,oy,s,s*0.42,c);
      cv.ellipse(ox,oy,s*0.58,s*0.25,C.cream); cv.circle(ox,oy-2,6,PAL[(i+3)%8]); }
    else if(k==="cup"){ cv.rect(ox-s/2,oy-s,s,s,c); cv.ring(ox+s/2+5,oy-s/2,6,3,c);
      cv.line(ox-3,oy-s-4,ox-6,oy-s-13,3,C.cream); cv.line(ox+4,oy-s-4,ox+1,oy-s-13,3,C.cream); }
    else if(k==="bag"){ cv.rect(ox-s,oy-s,s*2,s,c); cv.rect(ox-s,oy-s,s*2,5,C.cream);
      cv.line(ox-8,oy-s,ox-8,oy-s-9,4,C.ink); cv.line(ox+8,oy-s,ox+8,oy-s-9,4,C.ink);
      cv.line(ox-8,oy-s-9,ox+8,oy-s-9,4,C.ink); }
    else if(k==="person"){ cv.rect(ox-s*0.85,oy-s*0.3,s*1.7,s*1.25,c);
      cv.circle(ox,oy-s,s*0.62,hex("#f2c48d"));
      cv.ellipse(ox,oy-s*1.32,s*0.66,s*0.34,PAL[(i+1)%8]);          // hat
      cv.circle(ox-6,oy-s-2,2.8,C.ink); cv.circle(ox+6,oy-s-2,2.8,C.ink);
      cv.line(ox-5,oy-s+8,ox+5,oy-s+8,3,C.red);
      cv.circle(ox,oy+s*0.25,5,C.cream); }
  });
  if(rings) for(const i of swapIdx){ const o=objs[i];
    cv.ring(o.x,o.y,36,8,C.red);
    cv.circle(o.x+30,o.y-30,15,C.green);
    cv.line(o.x+22,o.y-30,o.x+28,o.y-23,6,C.white);
    cv.line(o.x+28,o.y-23,o.x+39,o.y-39,6,C.white); }
  cv.rect(x,y,w,5,theme.trim); cv.rect(x,y+h-5,w,5,theme.trim);
  cv.rect(x,y,5,h,theme.trim); cv.rect(x+w-5,y,5,h,theme.trim);
  return swapIdx.length;
}
function captionBand(cv,text,bg,fg){
  cv.rect(0,H-104,W,104,bg);
  cv.text(text,W/2,H-104+22,9,fg,"center");   // 63px type = 8.75% of frame height
}
function header(cv,left,giant,bg){
  cv.rect(0,0,W,92,bg);
  cv.text(left,36,24,6,C.cream);
  cv.text(giant,W-36,8,11,C.orange,"right");  // one giant HUD number
}

// ---- Shot 1: core loop, teal/orange, cat hero centre
{
  const cv=new Cv(); cv.rect(0,0,W,H,hex("#0b2b33"));
  header(cv,"MIDNIGHT DINER","0/7",hex("#08303a"));
  const theme={wall:hex("#0e5a63"),sky:hex("#0a2440"),trim:C.orange};
  panel(cv,28,108,596,492,theme,42,false,false);
  panel(cv,656,108,596,492,theme,42,true,true);
  cat(cv,640,468,118,hex("#123a4a"),C.red);
  captionBand(cv,"SPOT WHAT SWAPPED!",C.orange,C.ink);
  cv.png("screenshots/1-play.png");
}
// ---- Shot 2: different car (plum/pink), denser & harder, new dominant colour
{
  const cv=new Cv(); cv.rect(0,0,W,H,hex("#2b0f2e"));
  header(cv,"PLUM DUMPLING CAR","5/7",hex("#3d1440"));
  const theme={wall:hex("#5b2150"),sky:hex("#1c0f38"),trim:C.pink};
  panel(cv,28,108,596,492,theme,777,false,false);
  panel(cv,656,108,596,492,theme,777,true,true);
  cat(cv,640,468,118,hex("#3d1440"),hex("#6ee7ff"));
  captionBand(cv,"HARDER EVERY CAR!",C.pink,C.ink);
  cv.png("screenshots/2-cars.png");
}
// ---- Shot 3: progression — varied dish/passenger collection behind hero cat,
//      readable rank ladder, nothing clipped, no identical tiles
{
  const cv=new Cv(); cv.rect(0,0,W,H,hex("#0e4a3a"));
  header(cv,"COLLECT THE NIGHT","96",hex("#0a382c"));
  const r=rng(99);
  // collection shelves behind the icons + star wallpaper
  for(let i=0;i<70;i++) cv.circle(420+r()*830,110+r()*490,2.5,C.cream);
  for(let row=0;row<4;row++) cv.rect(416,196+row*104,836,8,hex("#3a2410"));
  cv.rect(416,104,836,6,C.orange);
  // varied collection wall: dishes & passenger faces, every icon different
  for(let row=0;row<4;row++) for(let col=0;col<9;col++){
    const x=452+col*88, y=150+row*104, kind=(row*9+col)%6, c=PAL[(r()*8)|0];
    if(kind===0){ cv.ellipse(x,y,34,15,c); cv.ellipse(x,y,20,9,C.cream); cv.circle(x,y-4,8,PAL[(col+2)%8]); }
    else if(kind===1){ cv.circle(x,y,26,hex("#f2c48d")); cv.ellipse(x,y-22,28,12,c);
      cv.circle(x-8,y-2,3,C.ink); cv.circle(x+8,y-2,3,C.ink); cv.line(x-7,y+10,x+7,y+10,4,C.red); }
    else if(kind===2){ cv.rect(x-16,y-26,32,52,c); cv.rect(x-16,y-26,32,8,C.cream); cv.circle(x,y+4,9,C.cream); }
    else if(kind===3){ cv.tri(x-32,y+24,x+32,y+24,x,y-30,c); cv.circle(x,y-34,9,C.red); cv.circle(x,y+6,7,C.cream); }
    else if(kind===4){ cv.circle(x,y,28,c); cv.circle(x-10,y-8,7,C.cream); cv.circle(x+12,y+6,6,PAL[(row+3)%8]); cv.line(x,y-28,x+8,y-42,5,hex("#2fbf71")); }
    else { cv.rect(x-24,y-18,48,38,c); cv.ring(x+30,y,11,5,c); cv.line(x-8,y-26,x-14,y-42,4,C.cream); cv.line(x+8,y-26,x+2,y-42,4,C.cream); }
  }
  // rank ladder, fully inside frame with margins
  cv.rect(28,108,368,492,hex("#083026"));
  cv.rect(28,108,368,6,C.orange); cv.rect(28,594,368,6,C.orange);
  cv.text("RANKS",212,126,6,C.orange,"center");
  const ranks=["STOWAWAY","DISHWASHER","BUSSER","SERVER","SOUS CHEF","LINE COOK",
    "HEAD WAITER","MENU KEEPER","CAR CAPTAIN","NIGHT CHEF","DEPUTY","MASTER"];
  ranks.forEach((name,i)=>{
    const y=182+i*34;
    cv.rect(44,y-2,40,24,i<5?C.green:PAL[i%8]);
    cv.text(String(i+1),64,y+3,2,C.ink,"center");
    cv.text(name,98,y,3,C.cream);
  });
  cat(cv,1068,478,104,hex("#123a4a"),C.red);
  captionBand(cv,"COLLECT 96 DISHES!",C.orange,C.ink);
  cv.png("screenshots/3-ranks.png");
}
console.log("rendered 3 screenshots");
