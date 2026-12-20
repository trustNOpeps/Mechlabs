/* SI, beam section screening only. No catalogue or material data. */
(function(root){
'use strict';
const defaults=Object.freeze({
  Sy:250e6,Sut:450e6,Se:150e6,Kt:1,Kts:1,q:1,qs:1,notchX:0,
  C:20000,C0:10000,X:1,Y:0,X0:1,Y0:0,exponent:3,
  keyWidth:0.01,keyHeight:0.008,keyLength:0.04,teeth:1,sharing:1,
  alpha:12e-6,deltaT:0,restraint:0,priceKg:0,hourly:0,minutes:0,
  staticTarget:2,fatigueTarget:1.5,maxDeflection:0.001,maxTwist:0.02
});
const {PI,sqrt,hypot,min,max,abs}=Math;
function check(a){
  for(const k of Object.keys(defaults)){
    if(!Number.isFinite(a[k]) || (!['deltaT','alpha'].includes(k) && a[k]<0)) throw Error('Invalid '+k);
  }
  for(const k of ['Sy','Sut','Se','C','C0','keyWidth','keyHeight','keyLength','teeth','sharing','staticTarget','fatigueTarget','maxDeflection','maxTwist'])
    if(!a[k]) throw Error('Expected positive '+k);
  if(a.Sy>a.Sut||a.Se>a.Sut)throw Error('Sy and Se cannot exceed Sut');
  if(a.Kt<1||a.Kts<1||max(a.q,a.qs,a.restraint,a.sharing)>1||!Number.isInteger(a.teeth))throw Error('Invalid concentration, sensitivity, restraint or tooth data');
  if(![3,10/3].some(v=>abs(a.exponent-v)<1e-5))throw Error('Bearing exponent 3 or 10/3 required');
}
function section(D,d=0){
  const A=PI*(D-d)*(D+d)/4,I=A*(D*D+d*d)/16;
  if(!(I>0&&d>=0&&D>d))throw Error('Invalid annular section');
  return {A,I,Z:2*I/D};
}
// Monotonic log-log interpolation. Reject extrapolation in both directions.
function lifeCurve(sn){
  if(!Array.isArray(sn)||sn.length<2||sn.length>10000)throw Error('Expected 2..10000 S-N pairs');
  let n=0,s=Infinity;
  for(const row of sn){
    if(!Array.isArray(row)||row.length!==2||!row.every(Number.isFinite)||!(row[0]>n&&row[1]>0&&row[1]<s))throw Error('S-N: increasing cycles and decreasing positive Pa required');
    [n,s]=row;
  }
  return function(amplitude){
    if(!(amplitude<=sn[0][1]&&amplitude>=s))throw Error('Alternating stress outside S-N bounds');
    let lo=0,hi=sn.length-1;
    while(hi-lo>1){
      const k=(lo+hi)>>1;
      if(sn[k][1]>amplitude)lo=k;else hi=k;
    }
    const [n0,s0]=sn[lo],[n1,s1]=sn[hi];
    return n0*(n1/n0)**(Math.log(amplitude/s0)/Math.log(s1/s0));
  };
}
function rainflow(history){
  if(!Array.isArray(history)||history.length<2||history.length>100000||!history.every(Number.isFinite))throw Error('Expected 2..100000 stress samples (Pa)');
  const reversals=[],stack=[],cycles=[];
  function count(a,b,n){
    cycles.push({amplitude:abs(a-b)/2,mean:(a+b)/2,count:n});
  }
  for(const v of history){
    const z=reversals.at(-1);
    if(v===z)continue;
    if(reversals.length>1 && (v>z)===(z>reversals.at(-2)))reversals.pop();
    reversals.push(v);
  }
  for(const v of reversals){
    stack.push(v);
    while(stack.length>=3){
      const x=stack.at(-3),y=stack.at(-2);
      if(abs(x-y)>abs(y-v))break;
      if(stack.length===3){count(x,y,0.5);stack.shift();}
      else{count(x,y,1);stack.splice(-3,2);}
    }
  }
  for(let i=1;i<stack.length;i++)count(stack[i-1],stack[i],0.5);
  return cycles;
}
function damage(blocks,sn,Sut){
  const life=lifeCurve(sn);
  if(!Number.isFinite(Sut)||Sut<=0||!Array.isArray(blocks))throw Error('Check fatigue data');
  let total=0;
  const rows=blocks.map(({amplitude,mean,count})=>{
    if(![amplitude,mean,count].every(Number.isFinite)||amplitude<=0||count<=0||mean>=Sut)throw Error('Invalid stress block');
    const equivalent=amplitude/(1-max(0,mean)/Sut),cycles=life(equivalent),fraction=count/cycles;
    total+=fraction;
    return {amplitude,mean,count,equivalent,cycles,fraction};
  });
  if(!Number.isFinite(total))throw Error('Nonfinite cumulative damage');
  return {total,rows};
}
function fatigue(alt,mean,a){
  const u=alt/a.Se,v=mean/a.Sut,w=mean/a.Sy;
  return {Goodman:u+v,Soderberg:u+w,Gerber:(u+hypot(u,2*v))/2,Elliptic:hypot(u,w)};
}
// Independent, proportional two-state section cycle (Pa). Signed endpoints.
function cycle({normal1,normal2,shear1,shear2},design={}){
  const a={...defaults,...design};check(a);
  if(![normal1,normal2,shear1,shear2].every(Number.isFinite))throw Error('Expected signed stress endpoints');
  const kf=1+a.q*(a.Kt-1),kfs=1+a.qs*(a.Kts-1);
  const alt=hypot(kf*(normal1-normal2),sqrt(3)*kfs*(shear1-shear2))/2;
  const mean=hypot(a.Kt*(normal1+normal2),sqrt(3)*a.Kts*(shear1+shear2))/2;
  const peak=max(hypot(a.Kt*normal1,sqrt(3)*a.Kts*shear1),hypot(a.Kt*normal2,sqrt(3)*a.Kts*shear2));
  return {alt,mean,peak,usage:fatigue(alt,mean,a),yieldUsage:peak/a.Sy};
}
function column(p,a,o,Nmin,Nmax){
  if(p.segments.length!==1 || abs(Nmax-Nmin)>1e-6*max(1,abs(Nmin)))return;
  const {D,d,E,L}=p.segments[0],{I,A}=section(D,d);
  const ends=[...p.supports].sort((a,b)=>a.x-b.x);
  let k;
  if(ends.length===1&&ends[0].type==='fixed'&&[0,L].includes(ends[0].x))k=2;
  if(ends.length===2&&ends[0].x===0&&abs(ends[1].x-L)<1e-9&&ends.every(s=>['pin','fixed'].includes(s.type)))
    k=[1,0.69915566,0.5][ends.filter(s=>s.type==='fixed').length];
  if(!k)return;
  o['Effective slenderness']=k*L/sqrt(I/A);
  const critical=PI**2*E*I/(L*k)**2;
  if(critical/A>a.Sy/2)return;
  o['Euler load (N)']=critical;
  if(Nmin<0)o['Euler factor']=critical/-Nmin;
}
function bearings(p,r,a,o){
  // Only radial seats without external reaction couples, using common custom ratings.
  let P=0,P0=0;
  for(const b of r.reactions){
    const radial=hypot(b.Fy,b.Fz),axial=abs(b.Fx||0);
    if(axial>0 && !(a.Y>0&&a.Y0>0) || radial>0 && !(a.X>0&&a.X0>0) ||
       hypot(b.My||0,b.Mz||0)>1e-7 || a.restraint*a.deltaT*a.alpha!==0)return;
    P=max(P,radial*a.X+axial*a.Y);
    P0=max(P0,radial*a.X0+axial*a.Y0);
  }
  if(P0)o['Bearing static factor']=a.C0/P0;
  if(P){
    o['Bearing P (N)']=P;
    const life=(a.C/P)**a.exponent;
    o['Bearing L10 (Mrev)']=life;
    if(p.rpm>0)o['Bearing L10 (h)']=life*1e6/(60*p.rpm);
  }
}
function evaluate(p,r){
  const a={...defaults,...p.design};check(a);
  const o={};
  let L=0,flex=0;
  for(const s of p.segments){
    L+=s.L;flex+=s.L/(s.E*section(s.D,s.d).A);
  }
  if(p.deltaT&&a.deltaT)throw Error('Choose one thermal model');
  if(a.deltaT&&a.restraint&&p.supports.slice(1).some(s=>s.axial))throw Error('Use beam deltaT for multiple axial restraints');
  const expansion=p.deltaT?p.segments.reduce((v,s)=>v+p.deltaT*s.alpha*s.L,0):L*a.alpha*a.deltaT;
  const thermal=p.deltaT?0:-expansion*a.restraint/flex;
  if(!r.points.length||a.notchX>L+1e-9)throw Error('Check section positions');
  if(expansion){
    o['Free expansion (mm)']=expansion*1000;
    if(!p.deltaT)o['Thermal end force (N)']=thermal;
  }
  const kf=1+a.q*(a.Kt-1),kfs=1+a.qs*(a.Kts-1);
  let found=false,vm=-1,tresca=0,tensile=0,compression=0,web=0,def=0,low=Infinity,high=-Infinity;
  let Nmin=Infinity,Nmax=-Infinity,pull=0,worst=0,worstX=0;
  const usage={Goodman:0,Soderberg:0,Elliptic:0,Gerber:0};
  for(const b of r.points){
    const {D,d,N,x}=b,{A,I,Z}=section(D,d);
    const local=abs(x-a.notchX)<1e-9;
    found ||= local;
    const kt=local?a.Kt:1,kts=local?a.Kts:1;
    const axial=(N+thermal)/A,bend=hypot(b.My,b.Mz)/Z,tau=b.T/(2*Z);
    const normal=kt*(axial+(axial<0?-bend:bend)),shear=kts*tau;
    const eq=hypot(normal,sqrt(3)*shear),radius=hypot(normal/2,shear);
    if(eq>vm){
      vm=eq;
      o['Critical x (mm)']=1000*x;
      o['Critical OD (mm)']=1000*D;
      o['Nominal axial (MPa)']=axial/1e6;
      o['Nominal bending (MPa)']=bend/1e6;
      o['Local torsion (MPa)']=shear/1e6;
      o['Principal 1 (MPa)']=(normal/2+radius)/1e6;
      o['Principal 3 (MPa)']=(normal/2-radius)/1e6;
      o['Max shear here (MPa)']=radius/1e6;
    }
    for(const sig of [kt*(axial-bend),kt*(axial+bend)]){
      const rad=hypot(sig/2,shear);
      tensile=max(tensile,sig/2+rad);
      compression=max(compression,rad-sig/2);
    }
    tresca=max(tresca,2*radius);
    // VQ/Ib at neutral axis. This is separate from the outer bending fibre.
    web=max(web,hypot(b.Vy,b.Vz)*(D*D+D*d+d*d)/(12*I));
    def=max(def,hypot(b.y,b.z));low=min(low,b.twist);high=max(high,b.twist);
    Nmin=min(Nmin,N+thermal);Nmax=max(Nmax,N+thermal);
    pull=max(pull,2*abs(b.T)/D);
    const alt=(local?kf:1)*bend,mean=hypot(kt*axial,sqrt(3)*kts*tau);
    const test=fatigue(alt,mean,a);
    const reversed=mean>=a.Sut?Infinity:alt/(1-mean/a.Sut);
    if(reversed>worst){worst=reversed;worstX=x;}
    if(test.Goodman>usage.Goodman){
      o['Goodman x (mm)']=x*1000;
      o['Equivalent alternating (MPa)']=alt/1e6;
      o['Equivalent mean (MPa)']=mean/1e6;
    }
    for(const k of Object.keys(usage))usage[k]=max(usage[k],test[k]);
  }
  if(!found&&(a.Kt>1||a.Kts>1))throw Error('notchX must match a sampled section, e.g. a shoulder or load');
  o['Kf']=kf;o['Kfs']=kfs;
  o['Surface von Mises (MPa)']=vm/1e6;
  o['Surface Tresca (MPa)']=tresca/1e6;
  o['Transverse web shear (MPa)']=web/1e6;
  o['Max principal tension (MPa)']=tensile/1e6;
  o['Max principal compression magnitude (MPa)']=compression/1e6;
  if(tensile)o['Tensile rupture screen']=a.Sut/tensile;
  if(tresca)o['Tresca factor']=a.Sy/tresca;
  if(vm)o['Yield factor']=a.Sy/vm;
  if(web)o['Web shear factor']=a.Sy/(sqrt(3)*web);
  for(const [criterion,u] of Object.entries(usage))if(u)o[criterion+' factor']=1/u;
  if(a.sn!==undefined&&worst>0&&vm<a.Sy&&p.rpm>0){
    const life=lifeCurve(a.sn)(worst);
    o['Life section (mm)']=worstX*1000;
    o['S-N cycles']=life;
    o['S-N hours']=life/(60*p.rpm);
  }
  o['Deflection (mm)']=1000*def;
  o['Twist range (rad)']=high-low;
  if(pull){
    const per=pull/(a.teeth*a.sharing);
    o['Connection pull (N)']=pull;
    o['Tooth shear (MPa)']=per/(a.keyLength*a.keyWidth)/1e6;
    o['Flank pressure (MPa)']=2*per/(a.keyLength*a.keyHeight)/1e6;
    if(a.allowShear!==undefined||a.allowPressure!==undefined){
      if(![a.allowShear,a.allowPressure].every(x=>Number.isFinite(x)&&x>0))throw Error('Provide positive shear and pressure limits (Pa)');
      o['Required engagement (mm)']=1000*per/min(a.keyWidth*a.allowShear,a.keyHeight*a.allowPressure/2);
    }
  }
  column(p,a,o,Nmin,Nmax);bearings(p,r,a,o);
  if(a.priceKg||a.hourly){
    o['Net stock cost']=r.mass*a.priceKg;
    o['Machining cost']=a.hourly*a.minutes/60;
    o['Direct cost']=o['Net stock cost']+o['Machining cost'];
  }
  if(!Object.values(o).every(Number.isFinite))throw Error('Nonfinite section result');
  return o;
}
function optimize(p,solve){
  const a={...defaults,...p.design};check(a);
  // With a fixed bore and positive densities mass increases monotonically with OD.
  for(let i=10;i<=40;i++){
    const scale=i/20;
    const project={...p,segments:p.segments.map(s=>({...s,D:s.D*scale}))};
    if(project.segments.some(s=>s.D<=(s.d??0)))continue;
    if(project.segments.some((s,i,v)=>i>0&&min(s.D,v[i-1].D)<=max(s.d??0,v[i-1].d??0)))continue;
    const r=solve(project),summary=evaluate(project,r);
    const ok=['Yield factor','Web shear factor','Euler factor'].every(k=>(summary[k]??Infinity)>=a.staticTarget)
      && (summary['Goodman factor']??Infinity)>=a.fatigueTarget
      && summary['Deflection (mm)']<=a.maxDeflection*1000 && summary['Twist range (rad)']<=a.maxTwist;
    if(ok)return {project,summary,mass:r.mass,scale};
  }
  return null;
}
const api=Object.freeze({evaluate,defaults,optimize,fatigue,cycle,lifeCurve,rainflow,damage});
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.Strength=api;
})(globalThis);
