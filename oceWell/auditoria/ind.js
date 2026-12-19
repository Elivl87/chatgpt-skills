// Recalculo independiente (no reutiliza código de la app). Profundidades en ft MD, diámetros in, bbl.
const C=1029.4;
function string(s){ // de la broca hacia arriba; el último tramo llena hasta superficie; si no cabe y la broca está fuera de fondo, se recorta por arriba
  const TD=+s.depth||0, b=s.bit==null?TD:Math.min(+s.bit>0?+s.bit:TD,TD); const fixed=s.string.slice(0,-1).reduce((a,c)=>a+Math.max(0,+c.len||0),0);
  let lens=s.string.map((c,i)=>i<s.string.length-1?Math.max(0,+c.len||0):b-fixed);
  if(b-fixed<0){ if(!(b<TD&&fixed<=TD)) return null; lens[lens.length-1]=0; let rem=b; for(let i=0;i<lens.length-1;i++){ lens[i]=Math.min(lens[i],rem); rem-=lens[i]; } }
  let z=b; const out=[]; s.string.forEach((c,i)=>{ out.push({...c,top:z-lens[i],bot:z,len:lens[i]}); z-=lens[i]; }); return {b,tools:out};
}
function holeD(s,z,doh){ let d=null; s.casings.forEach(c=>{ if(z>=+c.top&&z<+c.shoe&&+c.id>0) d=d==null?+c.id:Math.min(d,+c.id); }); return d==null?doh:d; }
function integ(f,a,b,n=4000){ if(b<=a) return 0; const h=(b-a)/n; let s=0; for(let i=0;i<n;i++) s+=f(a+(i+.5)*h); return s*h; } // numérico a propósito: otro método
function vols(s,doh){ const st=string(s); if(!st) return null; const toolAt=z=>st.tools.find(t=>z>=t.top&&z<t.bot);
  const vInt=st.tools.reduce((a,t)=>a+t.id*t.id/C*t.len,0);
  // anular: exacto por tramos (cortes en todos los bordes), comparado luego con integración numérica
  const cuts=new Set([0,st.b]); st.tools.forEach(t=>{cuts.add(t.top);cuts.add(t.bot)}); s.casings.forEach(c=>{[+c.top,+c.shoe].forEach(z=>{if(z>0&&z<st.b)cuts.add(z)})});
  const zs=[...cuts].sort((a,b)=>a-b); let vAnn=0; for(let i=0;i<zs.length-1;i++){ const m=(zs[i]+zs[i+1])/2, t=toolAt(m); if(!t) continue; const h=holeD(s,m,doh); vAnn+=Math.max(0,(h*h-t.od*t.od)/C)*(zs[i+1]-zs[i]); }
  const vAnnNum=integ(z=>{const t=toolAt(z); if(!t) return 0; const h=holeD(s,z,doh); return Math.max(0,(h*h-t.od*t.od)/C);},0,st.b,20000);
  return {st,vInt,vAnn,vAnnNum}; }
function pump(p){ const e=p.eff/100; return p.manual?+p.bbl:(p.type==="duplex"?0.000162*p.stroke*(2*p.liner**2-p.rod**2)*e:0.000243*p.liner**2*p.stroke*e); }
module.exports={C,string,holeD,vols,pump,integ};
