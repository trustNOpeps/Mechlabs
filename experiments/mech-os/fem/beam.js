/* Beam: linear static 1D element kernel, SI. No DOM or shared mutable state.
 * Generalized couples My/Mz act on the slopes in y/z, respectively.
 * Positive internal moment gives positive curvature; V=dM/dx.
 * Positive N and T give positive axial strain and twist gradient.
 */
(function(root){
'use strict';
function check(ok,msg){if(!ok) throw new RangeError(msg)}
function num(x,label='input'){
  check(Number.isFinite(x),'Expected finite number: '+label);
  return x;
}
function pos(x,label){check(num(x,label)>0,label+' must be positive');return x}
const zeros=n=>new Float64Array(n);
const value=(a,t)=>a.reduceRight((r,c)=>r*t+c,0);
const deriv=a=>a.slice(1).map((c,i)=>c*(i+1));
const plus=(a,b)=>Array.from({length:Math.max(a.length,b.length)},(_,i)=>(a[i]??0)+(b[i]??0));
function product(a,b){
  const out=Array(a.length+b.length-1).fill(0);
  a.forEach((x,i)=>b.forEach((y,j)=>out[i+j]+=x*y));
  return out;
}
// Real roots on the normalized open interval. Derivative roots split the
// polynomial into monotone pieces. Retain tangencies and bracket sign changes.
function roots(a){
  let scale=Math.max(...a.map(Math.abs));
  if(!scale) return [];
  let p=a.map(x=>x/scale);
  while(p.length && Math.abs(p.at(-1))<1e-14) p.pop();
  if(p.length<2) return [];
  if(p.length===2){
    const r=-p[0]/p[1];
    return r>0 && r<1?[r]:[];
  }
  const grid=[0,...roots(deriv(p)),1], out=[];
  for(let i=1;i<grid.length;i++){
    let l=grid[i-1],r=grid[i],f=value(p,l),g=value(p,r);
    if(l && Math.abs(f)<1e-12) out.push(l);
    if(f*g>=0) continue;
    for(let j=0;j<52;j++){
      const m=(l+r)/2, fm=value(p,m);
      if(!fm){l=r=m;break}
      if(f*fm<0) r=m; else {l=m; f=fm}
    }
    out.push((l+r)/2);
  }
  return out.sort((x,y)=>x-y);
}
// Local exact solution for q(t)=q0+(q1-q0)t, t in [0,1].
// r'=M/EI, v'=r-V/S. Set 1/S=0 for Euler-Bernoulli.
// Eliminate the two unknown integration constants M(0), V(0) by compatibility.
function fields(e,u,q0=0,q1=0){
  const {h,EI,invS}=e,[v0,r0,v1,r1]=u;
  const b=q1-q0, h2=h*h;
  const rq=h2*h/EI*(q0/6+b/24);
  const vq=h2*h2/EI*(q0/24+b/120)-invS*h2*(q0/2+b/6);
  const A=EI/h*(r1-r0-rq), B=EI/h2*(v1-v0-h*r0-vq);
  const vh=(A/2-B)/(1/12+EI*invS/h2);
  const m=A-vh/2;
  const V=[vh/h,h*q0,h*b/2], M=[m,vh,h2*q0/2,h2*b/6];
  const r=[r0,...M.map((c,i)=>c*h/EI/(i+1))];
  const v=[v0,...r.map((c,i)=>h*(c-(V[i]??0)*invS)/(i+1))];
  return {V,M,r,v,f:[V[0],-m,-value(V,1),value(M,1)]};
}
// Jacobi-scaled band Cholesky. Two bending DOFs per node, half bandwidth 3.
function solveSystem(K,F,fixed){
  const n=F.length, d=zeros(n),scale=zeros(n),L=Array.from(F,()=>zeros(4)),rhs=F.slice();
  for(let i=0;i<n;i++){
    if(fixed.has(i)){d[i]=fixed.get(i); continue}
    scale[i]=1/Math.sqrt(pos(K[i][i],'Diagonal stiffness'));
    for(let j=Math.max(0,i-3);j<=Math.min(n-1,i+3);j++)
      if(fixed.has(j)) rhs[i]-=K[i][j]*fixed.get(j);
    rhs[i]*=scale[i];
  }
  for(let i=0;i<n;i++){
    if(fixed.has(i)) continue;
    for(let j=Math.max(0,i-3);j<=i;j++){
      if(fixed.has(j)) continue;
      let z=K[i][j]*scale[i]*scale[j];
      for(let k=Math.max(0,i-3);k<j;k++) z-=L[i][i-k]*L[j][j-k];
      if(j===i){
        check(z>1e-13,'Unstable or ill-conditioned shaft supports / element lengths');
        L[i][0]=Math.sqrt(z);
      }else{
        L[i][i-j]=z/L[j][0];
        rhs[i]-=L[i][i-j]*rhs[j];
      }
    }
    rhs[i]/=L[i][0];
  }
  for(let i=n-1;i>=0;i--){
    if(fixed.has(i)) continue;
    for(let j=i+1;j<=Math.min(n-1,i+3);j++) rhs[i]-=L[j][j-i]*rhs[j];
    rhs[i]/=L[i][0];
    d[i]=num(rhs[i]*scale[i],'solution');
  }
  return d;
}
function solve(p){
  const {segments,supports,loads=[]}=p;
  for(const [name,a,min] of [['segments',segments,1],['supports',supports,1],['loads',loads,0]])
    check(Array.isArray(a)&&a.length>=min&&a.length<=256,'Invalid '+name+' count (max 256)');
  const tim=p.theory==='Timoshenko';
  check(!p.theory||tim||['Euler-Bernoulli','EB'].includes(p.theory),'Unsupported beam theory');
  let length=0,mass=0,volume=0,first=0,polarInertia=0,surface=0;
  const warnings=[],xs=[0],temp=num(p.deltaT===undefined?0:p.deltaT,'deltaT');
  const sections=segments.map((s,segment)=>{
    const {L,D,d=0,E,G,rho}=s;
    for(const [name,v] of Object.entries({L,D,E,G,rho})) pos(v,name);
    check(num(d,'d')>=0&&d<D,'Bore must satisfy 0 ≤ d < D');
    const A=Math.PI*(D-d)*(D+d)/4,I=A*(D*D+d*d)/16,J=2*I;
    const eps=temp?temp*num(s.alpha,'thermal expansion coefficient'):0;
    volume+=A*L;mass+=rho*A*L;first+=rho*A*L*(length+L/2);polarInertia+=rho*J*L;
    surface+=Math.PI*(D+d)*L;
    length+=L; xs.push(length);
    return {segment,end:length,D,d,E,G,rho,A,I,J,eps,EI:E*I,invS:tim?1/(pos(s.kappa,'kappa')*G*A):0};
  });
  pos(length,'span');pos(mass,'mass');pos(volume,'volume');
  const tol=length*1e-13;
  function location(x){
    check(num(x,'station')>=-tol && x<=length+tol,'Station outside shaft');
    xs.push(Math.max(0,Math.min(x,length)));
  }
  for(const s of supports){
    location(s.x);
    check(['fixed','pin','spring'].includes(s.type),'Unknown support');
    if(s.type==='spring') pos(s.k,'support stiffness');
    if(s.kr!==undefined) check(num(s.kr)>=0,'Negative rotational stiffness');
  }
  for(const a of loads){
    location(a.x);
    for(const key of ['Fy','Fz','Fx','T','My','Mz','qy','qz','qyEnd','qzEnd','mass'])
      if(a[key]!==undefined) num(a[key],key);
    check(!a.mass||a.mass>=0,'Negative attachment mass');
    if(a.qy||a.qz||a.qyEnd||a.qzEnd){
      location(a.end);
      check(a.end>a.x+tol,'Distributed load must have positive length');
    }
  }
  xs.sort((a,b)=>a-b);
  // Compare with the last retained knot so a chain of tiny gaps cannot
  // silently swallow an entire interval or leave a load without a node.
  const nodes=[];
  for(const x of xs) if(!nodes.length||x-nodes.at(-1)>tol) nodes.push(x);
  check(sections.every((z,i)=>z.end-(sections[i-1]?.end??0)>1e-8*length),
    'Segment too short relative to shaft length');
  const node=x=>nodes.findIndex(v=>Math.abs(x-v)<=tol);
  const n=nodes.length;
  check(n<=768,'Too many distinct stations');
  const si=supports.map(s=>node(s.x));
  check(new Set(si).size===si.length,'Coincident supports');
  const reactions=supports.map(s=>({x:s.x,Fx:0,Fy:0,Fz:0,My:0,Mz:0}));
  const forces=nodes.map(()=>({Fx:0,Fy:0,Fz:0,T:0,My:0,Mz:0}));
  const residual={Fx:0,Fy:0,Fz:0,My:0,Mz:0,T:0}, norms={...residual};
  function accumulate(key,v){residual[key]+=v;norms[key]+=Math.abs(v)}
  for(const a of loads){
    const f=forces[node(a.x)];
    for(const key of Object.keys(f)){
      const v=(a[key]??0)-(key==='Fy'?(a.mass??0)*9.80665:0);
      f[key]+=v;
      accumulate(key,v);
      if(key==='Fy'||key==='Fz') accumulate('M'+key[1],v*a.x);
    }
  }
  check(Math.abs(residual.T)<=1e-10*Math.max(1,norms.T),'Unbalanced torque: supply equal input and output');
  const elements=nodes.slice(1).map((end,i)=>{
    const x=nodes[i],h=end-x;
    check(h>1e-8*length,'Stations too close for reliable solution');
    const s=sections.find(z=>z.end>x+tol);
    const e={...s,x,h};
    for(const axis of ['y','z']){
      let a0=p.gravity&&axis==='y'?-s.rho*s.A*9.80665:0,a1=a0;
      for(const a of loads){
        const q=a['q'+axis]??0,dq=(a['q'+axis+'End']??q)-q;
        if((q||dq)&&x>=a.x-tol&&end<=a.end+tol){
          a0+=q+dq*(x-a.x)/(a.end-a.x);
          a1+=q+dq*(end-a.x)/(a.end-a.x);
        }
      }
      e['q'+axis]=[a0,a1];
      const f=h*(a0+a1)/2;
      accumulate('F'+axis,f);
      accumulate('M'+axis,x*f);
      accumulate('M'+axis,h*h*(a0+2*a1)/6);
    }
    return e;
  });
  const K=Array.from({length:2*n},()=>zeros(2*n));
  elements.forEach((e,i)=>{
    for(let j=0;j<4;j++){
      const u=zeros(4);u[j]=1;
      fields(e,u).f.forEach((v,k)=>K[2*i+k][2*i+j]+=v);
    }
  });
  supports.forEach((s,j)=>{
    const i=si[j]*2;
    if(s.type==='spring') K[i][i]+=s.k;
    K[i+1][i+1]+=s.kr??0;
  });
  for(const axis of ['y','z']){
    const f='F'+axis,m='M'+axis;
    const F=Float64Array.from(forces.flatMap(z=>[z[f],z[m]])),fixed=new Map();
    supports.forEach((s,j)=>{
      const i=si[j]*2;
      if(s.type!=='spring') fixed.set(i,num(s[axis]??0));
      if(s.type==='fixed') fixed.set(i+1,num(s['s'+axis]??0));
    });
    elements.forEach((e,i)=>fields(e,zeros(4),...e['q'+axis]).f.forEach((v,k)=>F[2*i+k]-=v));
    const d=solveSystem(K,F,fixed);
    supports.forEach((s,j)=>{
      const i=si[j]*2;
      for(const [k,key] of [[i,f],[i+1,m]]){
        let force=0;
        if(fixed.has(k)){
          force=-F[k];
          for(let r=Math.max(0,k-3);r<=Math.min(2*n-1,k+3);r++) force+=K[k][r]*d[r];
        }else force=-d[k]*(key===f?s.k:(s.kr??0));
        reactions[j][key]=force;
        accumulate(key,force);
        if(key===f) accumulate(m,force*s.x);
      }
    });
    elements.forEach((e,i)=>e[axis]=fields(e,d.slice(2*i,2*i+4),...e['q'+axis]));
  }
  // Axial compatibility between successive locating bearings; free ends
  // use statics. Twist has a single arbitrary reference and no reaction.
  const axial=new Map(si.map((i,j)=>[i,j]).filter(([,j])=>j===0||supports[j].axial));
  let N=0,T=0,u=0,twist=0;
  elements.forEach((e,i)=>{
    if(axial.has(i)){
      const j=axial.get(i);
      let strain=0,flex=0,load=0,k=i;
      do {
        const z=elements[k],c=z.h/(z.E*z.A);
        load+=forces[k].Fx;flex+=c;strain+=z.eps*z.h-load*c;
        k++;
      }while(k<n-1&&!axial.has(k));
      const target=axial.has(k)?-strain/flex:load+forces[k].Fx;
      reactions[j].Fx=N-target;N=target;
    }
    N-=forces[i].Fx; T-=forces[i].T;
    Object.assign(e,{N,T,u,twist,du:e.h*(N/(e.E*e.A)+e.eps),dt:e.h*T/(e.G*e.J)});
    u+=e.du;twist+=e.dt;
  });
  if(axial.has(n-1)) reactions[axial.get(n-1)].Fx=N-forces[n-1].Fx;
  for(const r of reactions) accumulate('Fx',r.Fx);
  for(const key of Object.keys(residual)){
    const ref=Math.max(1,norms[key],key[0]==='M'?length*norms['F'+key[1]]:0);
    check(Math.abs(residual[key])<=1e-6*ref,'Equilibrium residual too large: '+key);
  }
  const base=elements[si[0]]??{u,twist},points=[];
  const div=Math.max(2,Math.ceil(120/elements.length));
  elements.forEach(e=>{
    const {x,h,y,z,N,T,D,d,A,I,J,segment}=e;
    const grid=Array.from({length:div+1},(_,k)=>k/div);
    for(const key of ['M','V','v','r']){
      const a=y[key],b=z[key];
      grid.push(...roots(a),...roots(b),...roots(deriv(a)),...roots(deriv(b)),
        ...roots(plus(product(a,deriv(a)),product(b,deriv(b)))));
    }
    grid.sort((a,b)=>a-b);
    let prev=-1;
    for(const t of grid){
      if(t!==1 && (t-prev<1e-12||1-t<1e-12)) continue;
      prev=t;
      points.push({x:x+h*t,side:t===0?'right':t===1?'left':'inside',segment,D,d,A,I,J,
        y:value(y.v,t),z:value(z.v,t),sy:value(y.r,t),sz:value(z.r,t),
        My:value(y.M,t),Mz:value(z.M,t),Vy:value(y.V,t),Vz:value(z.V,t),
        N,T,u:e.u-base.u+t*e.du,twist:e.twist-base.twist+t*e.dt});
    }
  });
  for(const point of points) for(const [k,v] of Object.entries(point)) if(k!=='side') num(v,k);
  if(length/Math.max(...sections.map(s=>s.D))<10) warnings.push('L/D < 10: review shear flexibility and local 3D effects.');
  if(points.some(a=>Math.hypot(a.y,a.z)>.01*length||Math.hypot(a.sy,a.sz)>.05))
    warnings.push('Review small-displacement assumption: displacement > 1% length or rotation > 0.05 rad.');
  // Exposed annular shoulders exclude the common material at an interface.
  let area=surface+sections[0].A+sections.at(-1).A;
  for(let i=1;i<sections.length;i++){
    const a=sections[i-1],b=sections[i],od=Math.min(a.D,b.D),id=Math.max(a.d,b.d);
    check(od>id,'Adjacent annuli do not share material');
    area+=a.A+b.A-Math.PI*(od-id)*(od+id)/2;
  }
  return {length,mass,volume,center:first/mass,polarInertia,lateralArea:surface,surfaceArea:area,
    reactions,points,residual,warnings,elements:elements.length};
}
const Beam={solve};
if(typeof module!=='undefined'&&module.exports) module.exports=Beam;
else root.Beam=Beam;
})(globalThis);
