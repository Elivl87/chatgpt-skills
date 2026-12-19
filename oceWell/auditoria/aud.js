const {chromium}=require('playwright'); const I=require('./ind.js'); const fs=require('fs');
const rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.floor(Math.random()*a.length)];
function randState(base){ const s=JSON.parse(JSON.stringify(base)); s.depth=Math.round(rnd(800,12000)); s.holeTeo=pick([6.125,8.5,8.75,12.25,17.5]); s.holeEst=s.holeTeo*rnd(1,1.15); s.useEst=Math.random()<.3;
  const csgID={6.125:6.276,8.5:8.921,8.75:8.921,12.25:12.415,17.5:19.124}[s.holeTeo]; s.casings=[{name:"csg",od:csgID+0.7,id:csgID,top:0,shoe:Math.round(s.depth*rnd(.15,.8))}];
  if(Math.random()<.3) s.casings.push({name:"liner",od:csgID-1,id:csgID-1.5,top:Math.round(s.casings[0].shoe*.9),shoe:Math.round(s.casings[0].shoe*1.2)});
  const odB=s.holeTeo; s.string=[{name:"Broca",type:"bit",od:odB,id:1,len:1},{name:"DC",type:"dc",od:Math.min(odB-1.5,8),id:2.8,len:Math.round(rnd(90,600))},{name:"HW",type:"hwdp",od:Math.min(5,odB-2),id:3,len:Math.round(rnd(0,900))},{name:"DP",type:"dp",od:Math.min(5,odB-2),id:Math.min(4.276,odB-2.8),len:0}];
  s.bit=Math.random()<.4?Math.round(rnd(200,s.depth)):null; s.gpm=Math.round(rnd(100,900)); s.line=rnd(0,10); s.mw=rnd(8.4,16);
  s.pump={...s.pump,liner:pick([5,5.5,6,6.5,7]),stroke:pick([9,10,12]),eff:rnd(85,100),type:Math.random()<.15?"duplex":"triplex",rod:2,manual:false};
  s.pill={vol:rnd(5,80),stk:Math.random()<.5?null:Math.round(rnd(0,4000))}; s.cal={stk:Math.round(rnd(500,8000))};
  s.trip={...s.trip,stand:pick([90,93,95]),n:pick([1,3,5,10]),wet:Math.random()<.5,psi:rnd(25,150),slugLen:rnd(100,400),slugMW:s.mw+rnd(1,4),slugBy:"mw",dir:Math.random()<.5?"out":"in"};
  s.buoy={mw:s.mw,block:rnd(0,60000)}; s.cut={len:null,rop:rnd(10,200),por:rnd(0,35),tr:rnd(.5,1),sg:2.6};
  s.lodo={...s.lodo,vol:rnd(200,2000),obj:s.mw+rnd(.2,3),mat:"bar",fin:Math.random()<.5,dilObj:s.mw-rnd(.1,.8),dilMW:8.33,dilFin:Math.random()<.5};
  s.maasp={by:Math.random()<.5?"emw":"pres",emw:s.mw+rnd(.5,4),ptest:rnd(200,1500),mwtest:s.mw,tvd:Math.random()<.5?null:Math.round(s.casings[0].shoe*rnd(.8,1))};
  s.mc={tvd:Math.round(rnd(3000,10000)),mw:rnd(8.4,10),obj:rnd(10,13)}; s.mc.base=Math.round(s.mc.tvd*rnd(.2,.8)); s.neg={tvd:3000,mwi:rnd(10,17),mwf:rnd(8.3,10),base:Math.round(rnd(1000,9000))};
  s.npumps=1; s.flowBy="gpm"; return s; }
(async()=>{ const b=await chromium.launch(); const p=await b.newPage(); await p.goto('file://'+process.argv[2]); await p.waitForTimeout(500);
  const base=await p.evaluate(()=>JSON.parse(JSON.stringify(DEF)));
  const N=+process.argv[3]||3000, worst={}, fails=[]; const note=(k,a,e,s)=>{ const r=Math.abs(a-e)/Math.max(1e-6,Math.abs(e)), d=Math.abs(a-e); const bad=d>1e-6&&r>1e-6; if(!worst[k]||r>worst[k].r) worst[k]={r,a,e}; if(bad&&fails.length<15) fails.push({k,a,e,s:JSON.stringify({depth:s.depth,bit:s.bit,cas:s.casings,str:s.string.map(x=>x.len)})}); };
  for(let k=0;k<N;k++){ const s=k===0?base:randState(base);
    const A=await p.evaluate(s=>{ const doh=dOH(s), str=drillString(s), r=compute(s,str,doh), c=caliper(s), sp=spot(s), ts=tripSheet(s), tl=tripLevel(s), sl=slug(s), bu=buoy(s), ct=cuttings(s), wu=weightUp(s), dl=dilute(s), ma=maasp(s);
      const oldMC=S; S=s; const mc=mudcap(); S=oldMC;
      return {sysTot:(typeof systemVol==='function'?systemVol(s).total:null), tsTub:ts.llenadoTubN, tsTubTot:ts.llenadoTubTotal, auto:str.auto, cap:r.cap, vInt:r.vInt, vAnn:r.vAnn, stkBU:r.stkBU, stkBit:r.stkBit, stkTot:r.stkTot, minBU:r.minBU, line:r.line,
        calVReal:c.vReal, calD:c.d, calLoh:c.Loh, spotTop:sp.top, tsFirst:ts.porN, tsTotal:ts.total, tsB:ts.B, tlCaida:tl.seca.caidaN, tlPri:tl.seca.priCaida, tlLlena:tl.llena.caidaN, tlPm:tl.seca.paradasMax, tlTodo:tl.seca.todo, tlPsi:tl.seca.psiN, tlCc:tl.capCasing,
        slVol:sl.vol, slRet:sl.retorno, slPres:sl.presion, buAir:bu.air, buWet:bu.wet, buHook:bu.hook,
        ctVol:ct.vol, ctConc:ct.conc, ctLag:ct.stkLag, ctRopMax:ct.ropMax, ctMwA:ct.mwAnular, wuLb:wu.lb, wuV0:wu.v0, wuVf:wu.vf, dlLiq:dl.vLiq, dlV0:dl.v0, maM:ma.maasp, maEmw:ma.emw, maTvd:ma.tvd, mcMw:mc.mw}; },s);
    if(A.auto<0) continue; const dohI=s.useEst?s.holeEst:s.holeTeo, V=I.vols(s,dohI); if(!V) continue;
    const cap=I.pump(s.pump), q=s.gpm/42, line=s.line;
    note('cap bbl/stk',A.cap,cap,s); note('vol interno',A.vInt,V.vInt,s); note('vol anular',A.vAnn,V.vAnn,s); note('anular (integración numérica, tol 0.1%)',Math.round(A.vAnn*1000)/1000,Math.abs(A.vAnn-V.vAnnNum)/Math.max(1,V.vAnnNum)<1e-3?Math.round(A.vAnn*1000)/1000:V.vAnnNum,s);
    note('stk fondo arriba',A.stkBU,V.vAnn/cap,s); note('stk sup. a broca',A.stkBit,(V.vInt+line)/cap,s); note('stk circulación',A.stkTot,(V.vInt+line+V.vAnn)/cap,s); note('min fondo arriba',A.minBU,V.vAnn/q,s);
    // tamaño de hueco: real = stk·cap − línea; teórico con hueco teórico; diferencia repartida en el hueco abierto hasta la broca
    { const VT=I.vols(s,s.holeTeo); const sh=Math.max(...s.casings.filter(c=>+c.top<=0||true).map(c=>0)); const bz=new Set([0,VT.st.b]); s.casings.forEach(c=>[+c.top,+c.shoe].forEach(z=>{if(z>0&&z<VT.st.b)bz.add(z)})); const za=[...bz].sort((a,b)=>a-b); let Loh=0; for(let i=0;i<za.length-1;i++) if(I.holeD(s,(za[i]+za[i+1])/2,-1)===-1) Loh+=za[i+1]-za[i];
      const vReal=s.cal.stk*cap-line, d2=s.holeTeo**2+I.C*(vReal-(VT.vInt+VT.vAnn))/Loh; note('caliper vol real',A.calVReal,vReal,s); note('caliper hueco abierto ft (num)',Math.round(A.calLoh),Math.round(Loh),s);
      if(A.calD!=null) note('caliper diámetro',A.calD,Math.sqrt(d2),s); }
    // píldora colocada en el anular desde la broca hacia arriba: tope donde el volumen anular desde la broca = vol píldora
    { const st=V.st, toolAt=z=>st.tools.find(t=>z>=t.top&&z<t.bot), ca=z=>{const t=toolAt(z); if(!t) return 0; const h=I.holeD(s,z,dohI); return Math.max(0,(h*h-t.od*t.od)/I.C);};
      const cuts=new Set([0,st.b]); st.tools.forEach(t=>{cuts.add(t.top);cuts.add(t.bot)}); s.casings.forEach(c=>{[+c.top,+c.shoe].forEach(z=>{if(z>0&&z<st.b)cuts.add(z)})}); const zz=[...cuts].sort((a,b)=>b-a); let rem=s.pill.vol, lo=null;
      for(let i=0;i<zz.length-1&&rem>0;i++){ const bot=zz[i], top=zz[i+1], c=ca((bot+top)/2), v=c*(bot-top); if(v>=rem&&c>0){ lo=bot-rem/c; rem=0; } else rem-=v; }
      if(lo!=null){ note('píldora tope ft',A.spotTop,lo,s);} }
    // hoja de viaje: desplazamiento total y primeras n paradas
    { const st=V.st, wet=s.trip.wet, d=t=>{const stl=(t.od**2-t.id**2)/I.C; return wet?stl+t.id**2/I.C:stl;}; const tot=st.tools.reduce((a,t)=>a+d(t)*t.len,0); note('viaje total bbl',A.tsTotal,tot,s);
      const L=s.trip.stand*s.trip.n, out=s.trip.dir!=="in", a=out?0:Math.max(0,st.b-L), bb=out?Math.min(L,st.b):st.b; const first=st.tools.reduce((x,t)=>x+d(t)*Math.max(0,Math.min(bb,t.bot)-Math.max(a,t.top)),0); note('viaje primeras n paradas',A.tsFirst,first,s);
      if(!out&&wet&&A.tsTub!=null){ const ci=t=>t.id**2/I.C; note('meter con flotador: llenado primeras n paradas',A.tsTub,st.tools.reduce((x,t)=>x+ci(t)*Math.max(0,Math.min(bb,t.bot)-Math.max(a,t.top)),0),s); note('meter con flotador: llenado total sarta',A.tsTubTot,st.tools.reduce((x,t)=>x+ci(t)*t.len,0),s); }
      // caída de nivel sacando seco: volumen de acero retirado / (cap casing en superficie − acero de lo que queda), tramo a tramo
      const cc=I.holeD(s,0,dohI)**2/I.C, ds=t=>(t.od**2-t.id**2)/I.C, tl=st.tools.filter(t=>t.len>0).slice().reverse(); // de superficie hacia abajo; t.top/t.bot = ft desde superficie
      // modelo: V sacado entre x0 y x1; la sarta sube y arriba queda lo que sigue: se llena (cc − d) de cada pieza restante; sin tubería, cc
      const hcap=z=>I.holeD(s,z,dohI)**2/I.C, hb=s.casings.flatMap(c=>[+c.top,+c.shoe]).filter(z=>z>0);
      const Fh=(h,x1,dd)=>{ const pts=[...new Set([0,h,...hb.filter(z=>z<h),...tl.flatMap(t=>[t.top-x1,t.bot-x1]).filter(z=>z>0&&z<h)])].sort((a,b)=>a-b); let v=0; for(let i=0;i<pts.length-1;i++){ const m=(pts[i]+pts[i+1])/2, t=tl.find(t=>m>=t.top-x1&&m<t.bot-x1); v+=(hcap(m)-(t?dd(t):0))*(pts[i+1]-pts[i]); } return v; };
      const solve=(x0,x1,dd)=>{ const V=tl.reduce((a,t)=>a+dd(t)*Math.max(0,Math.min(x1,t.bot)-Math.max(x0,t.top)),0); if(V<=1e-12) return 0; let lo=0, hi=1; while(Fh(hi,x1,dd)<V){ hi*=2; if(hi>1e7) return null; } for(let i=0;i<200;i++){ const m=(lo+hi)/2; if(Fh(m,x1,dd)<V) lo=m; else hi=m; } return (lo+hi)/2; };
      const drop=(x0,x1)=>solve(x0,x1,ds);
      const Ln=s.trip.stand*s.trip.n; let worst=0; for(let x=0;x<st.b-1e-9;x+=Ln) worst=Math.max(worst,drop(x,Math.min(st.b,x+Ln)));
      const imposible=s.casings.some(c=>+c.id<=Math.max(...st.tools.map(t=>t.od))); const h=drop(0,Math.min(Ln,st.b)); if(!imposible) { note('caída de nivel seco, 1er renglón ft',A.tlPri,h,s); note('caída de nivel seco, peor renglón ft',A.tlCaida,worst,s);note('psi perdidos seco (peor)',A.tlPsi,0.052*s.mw*worst,s);}
      { const hM=s.trip.psi/(0.052*s.mw), L1=s.trip.stand; let pm=null; for(let x=0;x<st.b-1e-9;x+=L1){ let k=0, fin=false; for(;;){ const x1=Math.min(st.b,x+(k+1)*L1); if(drop(x,x1)>hM+1e-9) break; k++; if(x1>=st.b-1e-9){ fin=true; break; } } if(!fin&&(pm==null||k<pm)) pm=k; }
        note('paradas máx. sin llenar',A.tlPm==null?-1:A.tlPm,pm==null?(A.tlTodo?A.tlPm:-2):pm,s);
        const dw=t=>(t.od**2)/I.C; const dropW=(x0,x1)=>tl.some(t=>hcap(0)-dw(t)<=0)?null:solve(x0,x1,dw);
        let ww=0, okw=true; for(let x=0;x<st.b-1e-9;x+=Ln){ const v=dropW(x,Math.min(st.b,x+Ln)); if(v==null){ okw=false; break; } ww=Math.max(ww,v); } if(okw&&A.tlLlena!=null) note('caída de nivel mojada, peor ft',A.tlLlena,ww,s); } }
    // volumen del sistema: sarta + anular hasta la broca + hueco sin tubería de la broca a TD + línea + tanques
    if(A.sysTot!=null){ const hb2=[...new Set([V.st.b,+s.depth,...s.casings.flatMap(c=>[+c.top,+c.shoe]).filter(z=>z>V.st.b&&z<+s.depth)])].sort((a,b)=>a-b); let bajo=0; for(let i=0;i<hb2.length-1;i++){ const d=I.holeD(s,(hb2[i]+hb2[i+1])/2,dohI); bajo+=d*d/I.C*(hb2[i+1]-hb2[i]); }
      note('volumen del sistema hasta TD',A.sysTot,V.vInt+V.vAnn+bajo+(+s.line)+Math.max(0,+(s.lodo.tanks||0)),s); }
    // píldora pesada
    { const tt=V.st.tools.filter(t=>t.len>0), Ld=s.trip.slugLen, Lh=s.mw*Ld/(s.trip.slugMW-s.mw), ci=(a,b)=>tt.reduce((v,t)=>v+t.id**2/I.C*Math.max(0,Math.min(b,t.bot)-Math.max(a,t.top)),0);
      if(Ld+Lh<=V.st.b){ note('píldora pesada vol (por tramos)',A.slVol,ci(Ld,Ld+Lh),s); note('píldora pesada retorno extra (tubería seca)',A.slRet,ci(0,Ld),s); } note('píldora pesada psi',A.slPres,0.052*s.mw*s.trip.slugLen,s); }
    // boyancia (sin peso de ficha: 2.67·(OD²−ID²))
    { const air=V.st.tools.reduce((a,t)=>a+2.67*(t.od**2-t.id**2)*t.len,0), bf=1-s.buoy.mw/65.4; note('boyancia aire',A.buAir,air,s); note('boyancia en lodo',A.buWet,air*bf,s); note('peso en gancho',A.buHook,air*bf+s.buoy.block,s); }
    // cortes
    { const ls=Math.max(0,...s.casings.map(c=>Math.min(+c.shoe,s.depth))), L=s.depth-ls, por=s.cut.por/100, v=dohI**2/I.C*L*(1-por); note('cortes vol',A.ctVol,v,s);
      const qc=dohI**2/I.C*s.cut.rop*(1-por)*42/60, ca=qc/(qc+s.cut.tr*s.gpm); note('cortes conc %',A.ctConc,ca*100,s); note('cortes lag stk',A.ctLag,V.vAnn/cap/s.cut.tr,s);
      note('cortes MW anular',A.ctMwA,s.mw*(1-ca)+8.33*s.cut.sg*ca,s); // ROP máx: concentración 5 %
      const qcm=0.05*s.cut.tr*s.gpm/0.95; note('cortes ROP máx',A.ctRopMax,qcm*60/42/(dohI**2/I.C*(1-por)),s); }
    // lodo: densificar con barita 35 ppg; diluir
    if(k>0){ const w1=s.mw,w2=s.lodo.obj,r=35,V0=s.lodo.fin?s.lodo.vol*(r-w2)/(r-w1):s.lodo.vol; if(w2<r){ note('barita lb',A.wuLb,V0*42*r*(w2-w1)/(r-w2),s); note('barita vol inicial',A.wuV0,V0,s); note('barita vol final',A.wuVf,V0*(r-w1)/(r-w2),s);}
      const d2=s.lodo.dilObj, dw=8.33, D0=s.lodo.dilFin?s.lodo.vol*(d2-dw)/(w1-dw):s.lodo.vol; if(w1>d2&&d2>dw){ note('dilución agua',A.dlLiq,D0*(w1-d2)/(d2-dw),s); note('dilución vol inicial',A.dlV0,D0,s);} }
    // presiones
    { const ls=Math.max(0,...s.casings.map(c=>Math.min(+c.shoe,s.depth))), tvd=s.maasp.tvd>0?s.maasp.tvd:ls, emw=s.maasp.by==="pres"?s.maasp.mwtest+s.maasp.ptest/(0.052*tvd):s.maasp.emw;
      note('MAASP',A.maM,Math.max(0,(emw-s.mw)*0.052*tvd),s); note('EMW',A.maEmw,emw,s);
      const m=s.mc, pc=0.052*m.obj*m.tvd-0.052*m.mw*(m.tvd-m.base); if(pc>=0) note('mud cap MW',A.mcMw,pc/(0.052*m.base),s); }
  }
  Object.entries(worst).forEach(([k,v])=>console.log((v.r<1e-6?'OK   ':'DIF  ')+k.padEnd(40)+' máx. dif. relativa '+v.r.toExponential(1)));
  console.log('fallas',fails.length); fails.slice(0,6).forEach(x=>console.log(JSON.stringify(x)));
  await b.close(); })();
