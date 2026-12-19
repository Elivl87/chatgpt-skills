const {chromium}=require('playwright'); const I=require('./ind.js');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage(); await p.goto('file://'+process.argv[2]); await p.waitForTimeout(500);
 const res=await p.evaluate(()=>{ const out={}, R=(k,a,e)=>{ const r=Math.abs(a-e)/Math.max(1e-9,Math.abs(e)); if(!(k in out)||r>out[k]) out[k]=r; }, rnd=(a,b)=>a+Math.random()*(b-a);
  for(let k=0;k<3000;k++){ const s=JSON.parse(JSON.stringify(DEF));
   // varias bombas por spm
   s.npumps=2+(Math.random()<.5?1:0); s.flowBy="spm"; [s.pump,s.pump2,s.pump3].forEach(q=>{q.liner=rnd(5,7);q.stroke=rnd(8,12);q.eff=rnd(85,100);q.spm=rnd(0,130);q.on=Math.random()<.85;q.manual=false;q.type="triplex";});
   const ps=pumpSet(s), use=[s.pump,s.pump2,s.pump3].slice(0,s.npumps).filter(q=>q.on!==false), bpm=use.reduce((a,q)=>a+0.000243*q.liner**2*q.stroke*q.eff/100*q.spm,0);
   R('bombas: gpm total',ps.gpm,42*bpm); const spm=use.reduce((a,q)=>a+q.spm,0); if(spm>0) R('bombas: bbl/stk equivalente',ps.out,bpm/spm);
   // potencia hidráulica y carga en vástago
   const psi=rnd(500,5000), g=rnd(100,1000), ln=rnd(5,7); R('HHP',hhpOf(psi,g),psi*g/1714); R('carga vástago lb',rodLoad(psi,ln),psi*Math.PI/4*ln*ln);
   // mezcla de lodos
   const v1=rnd(50,500),w1=rnd(8.5,12),v2=rnd(50,500),w2=rnd(12.1,18),wf=rnd(w1+.05,w2-.05),vf=rnd(100,800);
   R('mezcla: peso',mixWeight(v1,w1,v2,w2),(v1*w1+v2*w2)/(v1+v2)); const vx=mixVolume(v1,w1,w2,wf); R('mezcla: vol lodo 2 para llegar al peso',(v1*w1+vx*w2)/(v1+vx),wf);
   const mf=mixFixed(vf,w1,w2,wf); R('mezcla: volumen final fijo (vol)',mf.v1+mf.v2,vf); R('mezcla: volumen final fijo (peso)',(mf.v1*w1+mf.v2*w2)/vf,wf);
   // bajada de casing: anular y desplazamiento
   s.run.depth=rnd(500,2318); s.run.od=7; s.run.id=6.276; s.run.ppf=Math.random()<.5?null:rnd(20,32); s.run.nbu=rnd(1,4); s.npumps=1; s.flowBy="gpm";
   const cs=casingString(s), r=compute(s,cs,dOH(s)); let ann=0; const D=s.run.depth, sh=581, idc=8.921; ann=(Math.min(D,sh)*(idc**2-49)+Math.max(0,D-sh)*(dOH(s)**2-49))/1029.4; R('casing: vol anular',r.vAnn,ann); R('casing: vol interno',r.vInt,6.276**2/1029.4*D);
   const bu=casingBU(s,s.run.nbu); R('casing: N fondos arriba vol',bu.vol,s.run.nbu*ann); const st=casingSteel(s); R('casing: acero bbl',st.steel,(s.run.ppf>0?s.run.ppf/2747:(49-6.276**2)/1029.4)*D);
   // strokes a una profundidad (Volúmenes): de la bomba hasta z por dentro; de la broca a z por el anular
   const str=drillString(s), rr=compute(s,str,dOH(s)), z=rnd(0,str.bottom), a=atDepth(rr,z); let vin=rr.line; str.comps.forEach(c=>{ vin+=c.id**2/1029.4*Math.max(0,Math.min(z,c.bot)-c.top); }); R('strokes a profundidad: bajando',a.stkDown,vin/rr.cap);
   let vup=0; rr.segs.forEach(g=>{ vup+=g.cap*Math.max(0,Math.min(z,g.bot)-g.top); }); R('strokes a profundidad: subiendo (z→superficie)',a.stkUp,vup/rr.cap);
   // prueba negativa
   const mi=rnd(9,17),mf2=rnd(8.3,9),bs=rnd(1000,9000); R('prueba negativa ΔP',0.052*mi*bs-0.052*mf2*bs,0.052*(mi-mf2)*bs);
  } return out; });
 Object.entries(res).forEach(([k,v])=>console.log((v<1e-9?'OK   ':'DIF  ')+k.padEnd(48)+v.toExponential(1))); await b.close(); })();
