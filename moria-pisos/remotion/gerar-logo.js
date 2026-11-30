// Gera o monograma (M em réguas de chevron) e os lockups com o texto convertido em curvas.
const fs=require('fs'), path=require('path');
const T=process.env.TOOLS||"../../tools"; // pasta com opentype.js e as fontes do fontsource
const opentype=require(T+'/node_modules/opentype.js');
const F=T+'/fontes/';
const ld=f=>{const b=fs.readFileSync(f);return opentype.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));};
const cg=ld(F+'fontsource-cormorant-garamond-5.3.0/files/cormorant-garamond-latin-600-normal.woff');
const mr=ld(F+'fontsource-manrope-5.3.0/files/manrope-latin-500-normal.woff');

// ---- geometria do M ----
const P=[[2,84],[25,10],[50,50],[75,10],[98,84]]; // eixo do M
const H=17, G=1.8, BOT=84, TOP=6;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]], add=(a,b)=>[a[0]+b[0],a[1]+b[1]], mul=(a,k)=>[a[0]*k,a[1]*k];
const norm=a=>{const l=Math.hypot(a[0],a[1]);return [a[0]/l,a[1]/l]};
function inter(p,d,q,e){const den=d[0]*e[1]-d[1]*e[0];const t=((q[0]-p[0])*e[1]-(q[1]-p[1])*e[0])/den;return add(p,mul(d,t));}
const segs=[];for(let i=0;i<4;i++){const a=P[i],b=P[i+1],d=norm(sub(b,a)),n=[-d[1],d[0]];segs.push({a,b,d,n});}
function offLine(s,k){return {p:add(s.a,mul(s.n,k*H/2)),d:s.d};}
// pontos de cada régua
const planks=segs.map((s,i)=>{
  const L=offLine(s,-1),R=offLine(s,1);
  const corners=[];
  // começo
  let sL,sR,eL,eR;
  if(i===0){sL=inter(L.p,L.d,[0,BOT],[1,0]);sR=inter(R.p,R.d,[0,BOT],[1,0]);}
  else{const pv=segs[i-1];const pL=offLine(pv,-1),pR=offLine(pv,1);sL=inter(L.p,L.d,pL.p,pL.d);sR=inter(R.p,R.d,pR.p,pR.d);}
  if(i===3){eL=inter(L.p,L.d,[0,BOT],[1,0]);eR=inter(R.p,R.d,[0,BOT],[1,0]);}
  else{const nx=segs[i+1];const nL=offLine(nx,-1),nR=offLine(nx,1);eL=inter(L.p,L.d,nL.p,nL.d);eR=inter(R.p,R.d,nR.p,nR.d);}
  // folga nas juntas (não nas pontas de baixo)
  if(i>0){sL=add(sL,mul(s.d,G/2));sR=add(sR,mul(s.d,G/2));}
  if(i<3){eL=add(eL,mul(s.d,-G/2));eR=add(eR,mul(s.d,-G/2));}
  return [sL,eL,eR,sR];
});
// caixa
const xs=planks.flat().map(p=>p[0]),ys=planks.flat().map(p=>p[1]);
const mx0=Math.min(...xs),mx1=Math.max(...xs),my0=Math.min(...ys),my1=Math.max(...ys);
const poly=pts=>'M'+pts.map(p=>p.map(v=>v.toFixed(2)).join(' ')).join('L')+'Z';
function mark(cols,x=0,y=0,s=1){ // cols: 4 cores ou 1
  return `<g transform="translate(${x} ${y}) scale(${s}) translate(${-mx0} ${-my0})">`+planks.map((p,i)=>`<path d="${poly(p)}" fill="${cols[i%cols.length]}"/>`).join('')+
  // veio: uma linha fina em cada régua
  (cols.length>1?planks.map((p,i)=>{const s0=segs[i];const c=mul(add(add(p[0],p[1]),add(p[2],p[3])),.25);const a=add(c,mul(s0.d,-18)),b=add(c,mul(s0.d,18));const o=mul(s0.n,H*0.18*(i%2?1:-1));return `<path d="M${add(a,o).join(' ')}L${add(b,o).join(' ')}" stroke="#000" stroke-opacity=".10" stroke-width=".7" stroke-linecap="round"/>`;}).join(''):'')+`</g>`;
}
const MW=mx1-mx0, MH=my1-my0;
// texto em curvas
function txt(font,str,size,track){ // track em em
  let x=0;const parts=[];const glyphs=font.stringToGlyphs(str);
  glyphs.forEach((g,i)=>{const p=g.getPath(x,0,size);parts.push(p.toPathData(2));x+=g.advanceWidth/font.unitsPerEm*size+(i<glyphs.length-1?track*size:0);});
  const bb=font.getPath(str,0,0,size).getBoundingBox();
  return {d:parts.join(''),w:x,asc:-bb.y1,desc:bb.y2};
}
const NOME=txt(cg,'MORIÁ',100,0.06), SUB=txt(mr,'PISOS',22,0.62), DESDE=txt(mr,'DESDE 2012',13,0.42);
// medidas reais do nome (com o acento)
const nb=(()=>{const g=cg.getPath('MORIÁ',0,0,100).getBoundingBox();return g})();
const capH=cg.getPath('M',0,0,100).getBoundingBox();const CAP=-capH.y1;

function lockV(c){ // vertical
  const W=520,ms=1.55,mw=MW*ms,mh=MH*ms;
  const ny=mh+70+CAP, sy=ny+52, dy=sy+34;
  return {W,H:dy+18,body:mark(c.planks,(W-mw)/2,18,ms)+
  `<path transform="translate(${(W-NOME.w)/2} ${ny})" d="${NOME.d}" fill="${c.nome}"/>`+
  `<path transform="translate(${(W-SUB.w)/2} ${sy})" d="${SUB.d}" fill="${c.sub}"/>`+
  (c.desde?`<path transform="translate(${(W-DESDE.w)/2} ${dy})" d="${DESDE.d}" fill="${c.desde}"/>`:'')};
}
function lockH(c){
  const ms=1.2,mw=MW*ms,mh=MH*ms;const gap=34;const tx=mw+gap;
  const ny=-nb.y1+6, sy=ny+42;const W=tx+Math.max(NOME.w,SUB.w)+6;
  const Hh=Math.max(mh,sy+6);
  return {W,H:Hh+4,body:mark(c.planks,0,(Hh-mh)/2+2,ms)+
  `<path transform="translate(${tx} ${ny+ (Hh-(sy+6))/2})" d="${NOME.d}" fill="${c.nome}"/>`+
  `<path transform="translate(${tx+3} ${sy+(Hh-(sy+6))/2})" d="${SUB.d}" fill="${c.sub}"/>`};
}
const COR={
  claro:{planks:['#B8875A','#8A5F3C','#C99A69','#9C6D45'],nome:'#2B1F17',sub:'#9C7A4E',desde:'#8C7B6A'},
  escuro:{planks:['#D4AA74','#A97C4E','#E0BA86','#B98C5C'],nome:'#F3ECE1',sub:'#C9A86A',desde:'#B3A592'},
  latao:{planks:['#C9A86A'],nome:'#C9A86A',sub:'#C9A86A',desde:'#C9A86A'},
  nogueira:{planks:['#2B1F17'],nome:'#2B1F17',sub:'#2B1F17',desde:'#2B1F17'},
  branco:{planks:['#FFFFFF'],nome:'#FFFFFF',sub:'#FFFFFF',desde:'#FFFFFF'},
};
const out=process.argv[2]||path.join(__dirname,'out/logos');fs.mkdirSync(out,{recursive:true});
const svg=(w,h,body,bg)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w.toFixed(1)} ${h.toFixed(1)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}">${bg?`<rect width="100%" height="100%" fill="${bg}"/>`:''}${body}</svg>`;
for(const [k,c] of Object.entries(COR)){
  const v=lockV(c),h=lockH(c);
  fs.writeFileSync(`${out}/logo-vertical-${k}.svg`,svg(v.W,v.H,v.body));
  fs.writeFileSync(`${out}/logo-horizontal-${k}.svg`,svg(h.W,h.H,h.body));
  fs.writeFileSync(`${out}/monograma-${k}.svg`,svg(MW+4,MH+4,mark(c.planks,2,2,1)));
}
fs.writeFileSync(`${out}/geo.json`,JSON.stringify({planks,MW,MH,mx0,my0}));
console.log('ok',MW.toFixed(1),MH.toFixed(1));
