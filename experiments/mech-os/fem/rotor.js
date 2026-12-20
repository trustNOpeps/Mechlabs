/* Isotropic lateral shaft dynamics. SI throughout, except rpm and reported Hz. */
(function(root){
'use strict';
const PI=Math.PI, rpm=30/PI;
const vec=n=>new Float64Array(n);
const mat=n=>Array.from({length:n},()=>vec(n));
function check(ok,why){if(!ok)throw new Error('Rotor: '+why)}
function positive(x){return Number.isFinite(x)&&x>0}
function jeffcott(deltaM,g=9.80665){
  check(positive(deltaM)&&positive(g),'positive static sag and gravity required');
  const omega=Math.sqrt(g/deltaM);
  return {omega,rpm:omega*rpm};
}
function dot(a,b){let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s}
const mv=(A,x)=>Float64Array.from(A,row=>dot(row,x));
const tr=A=>Array.from(A[0],(_,i)=>Float64Array.from(A,r=>r[i]));
// Cholesky with a relative pivot test. Return inverse lower triangular factor.
function inverseLower(K){
  const n=K.length,L=mat(n),B=mat(n);
  for(let i=0;i<n;i++){
    for(let j=0;j<=i;j++){
      let s=K[i][j];
      for(let k=0;k<j;k++)s-=L[i][k]*L[j][k];
      if(i===j) check(positive(s)&&s>1e-12*K[i][i],'mechanism or poorly conditioned stiffness');
      L[i][j]=i===j?Math.sqrt(s):s/L[j][j];
    }
    B[i][i]=1/L[i][i];
    for(let j=0;j<i;j++){
      let s=0;
      for(let k=j;k<i;k++)s-=L[i][k]*B[k][j];
      B[i][j]=s/L[i][i];
    }
  }
  return B;
}
function congruence(A,B){
  const C=B.map(v=>mv(A,v));
  return C.map(v=>mv(B,v));
}
// Symmetric cyclic Jacobi rotations. Columns of V are eigenvectors.
function eigen(A){
  const n=A.length,V=mat(n),D=A.map(row=>row.slice());
  let scale=0;
  for(let i=0;i<n;i++){V[i][i]=1;for(const x of D[i])scale=Math.max(scale,Math.abs(x))}
  for(let iter=0;iter<50;iter++){
    let touched=false;
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
      const b=D[i][j];if(Math.abs(b)<=scale*1e-14)continue;
      touched=true;
      const z=(D[j][j]-D[i][i])/(2*b),t=(z<0?-1:1)/(Math.abs(z)+Math.sqrt(1+z*z));
      const c=1/Math.sqrt(1+t*t),s=t*c;
      D[i][i]-=t*b;D[j][j]+=t*b;D[j][i]=D[i][j]=0;
      for(let k=0;k<n;k++){
        if(k!==i&&k!==j){
          const x=D[k][i],y=D[k][j];
          D[i][k]=D[k][i]=c*x-s*y;D[j][k]=D[k][j]=s*x+c*y;
        }
        const x=V[k][i],y=V[k][j];V[k][i]=c*x-s*y;V[k][j]=s*x+c*y;
      }
    }
    if(!touched)return tr(V).map((v,i)=>({v,val:D[i][i]})).sort((a,b)=>b.val-a.val);
  }
  throw Error('Rotor: eigensolver failed to converge');
}
function assemble(p,count){
  check(Number.isInteger(count)&&count>=2&&count<=80,'mesh target outside range');
  check(Array.isArray(p.segments)&&p.segments.length&&p.segments.length<=80,'invalid segment count');
  const boundaries=[0],L=p.segments.reduce((a,{L,D,d=0,E,rho})=>{
    check([L,D,E].every(positive)&&Number.isFinite(d)&&d>=0&&d<D&&Number.isFinite(rho)&&rho>=0,'invalid section or density');
    boundaries.push(a+L);return a+L;
  },0);
  const supports=p.supports||[],discs=(p.loads||[]).filter(a=>['mass','Ip','Id','unbalance'].some(f=>a[f]!=null&&a[f]!==0));
  const stations=boundaries.concat([...supports,...discs].map(s=>s.x));
  check(stations.every(x=>Number.isFinite(x)&&x>=-L*1e-12&&x<=L*(1+1e-12)),'invalid station');
  const knots=stations.sort((a,b)=>a-b).filter((x,i,a)=>!i||x-a[i-1]>L*1e-12);
  const x=[0];
  for(let i=1;i<knots.length;i++){
    const a=knots[i-1],b=knots[i],n=Math.max(1,Math.round((b-a)*count/L));
    for(let j=1;j<=n;j++)x.push(a+(b-a)*j/n);
  }
  check(x.length<=100,'mesh exceeds 100 nodes');
  const index=a=>{const i=x.findIndex(t=>Math.abs(t-a)<=L*2e-12);check(i>=0,'unresolved station');return i*2};
  const n=x.length*2,K=mat(n),M=mat(n),G=mat(n),C=mat(n),fr=vec(n),fi=vec(n),blocked=new Set();
  let s=0,gyro=false;
  for(let i=0;i<x.length-1;i++){
    const h=x[i+1]-x[i],h2=h*h;
    while((x[i]+x[i+1])/2>boundaries[s+1])s++;
    const {D,d=0,E,rho}=p.segments[s],A=PI*(D*D-d*d)/4,I=A*(D*D+d*d)/16;
    const k=[[12,6*h,-12,6*h],[6*h,4*h2,-6*h,2*h2],[-12,-6*h,12,-6*h],[6*h,2*h2,-6*h,4*h2]];
    const m=[[156,22*h,54,-13*h],[22*h,4*h2,13*h,-3*h2],[54,13*h,156,-22*h],[-13*h,-3*h2,-22*h,4*h2]];
    const r=[[36,3*h,-36,3*h],[3*h,4*h2,-3*h,-h2],[-36,-3*h,36,-3*h],[3*h,-h2,-3*h,4*h2]];
    for(let a=0;a<4;a++)for(let b=0;b<4;b++){
      const u=2*i+a,v=2*i+b,R=p.rotary?rho*I*r[a][b]/(30*h):0;
      K[u][v]+=E*I*k[a][b]/h**3;M[u][v]+=rho*A*h*m[a][b]/420+R;
      G[u][v]+=2*R;if(R)gyro=true;
    }
  }
  for(const a of supports){
    const i=index(a.x);
    check(Number.isFinite(a.kr??0)&&(a.kr??0)>=0,'invalid rotational stiffness');
    K[i+1][i+1]+=a.kr??0;
    if(a.type==='spring'){
      check(positive(a.k)&&Number.isFinite(a.c??0)&&(a.c??0)>=0,'invalid bearing stiffness or damping');
      K[i][i]+=a.k;C[i][i]+=a.c??0;
    }else{
      check(a.type==='pin'||a.type==='fixed','unknown lateral boundary');
      blocked.add(i);if(a.type==='fixed')blocked.add(i+1);
    }
  }
  check(supports.some(a=>a.type==='fixed'||a.kr>0)||new Set(supports.map(a=>index(a.x))).size>=2,'unconstrained lateral rigid mode');
  for(const {x:at,mass=0,Id=0,Ip=0,unbalance=0,phase=0} of discs){
    check([mass,Id,Ip,unbalance].every(v=>Number.isFinite(v)&&v>=0)&&Ip<=2*Id&&Number.isFinite(phase),'invalid disc inertia, mass or unbalance');
    const i=index(at);
    M[i][i]+=mass;M[i+1][i+1]+=Id;G[i+1][i+1]+=Ip;
    gyro=gyro||Ip>0;
    fr[i]+=unbalance*Math.cos(phase);fi[i]+=unbalance*Math.sin(phase);
  }
  const free=Array.from({length:n},(_,i)=>i).filter(i=>!blocked.has(i));
  check(free.length,'all DOFs constrained');
  const reduce=v=>Float64Array.from(free,i=>v[i]),sub=A=>free.map(i=>reduce(A[i]));
  const B=inverseLower(sub(K)),map=tr(B),expand=v=>{
    const q=vec(n),f=mv(map,v);free.forEach((j,i)=>q[j]=f[i]);return q;
  };
  const H=congruence(sub(M),B),J=congruence(sub(G),B);
  const S=gyro?H.map((row,i)=>row.map((a,j)=>a-J[i][j])):H;
  const eig=eigen(S),valid=eig.filter(a=>a.val>eig[0].val*1e-11);
  check(valid.length,'no finite forward synchronous crossing');
  const speeds=valid.map(a=>rpm/Math.sqrt(a.val));
  return {x,H,J,S,B,expand,eig,speeds,gyro,C:congruence(sub(C),B),
    force:[mv(B,reduce(fr)),mv(B,reduce(fi))],gravity:mv(B,reduce(mv(M,Float64Array.from(fr,(_,i)=>i%2?0:1))))};
}
// Real block form of the complex synchronous equation, partial pivoting.
function response(a,speed){
  if(!a.force.some(v=>v.some(Boolean)))return null;
  const w=speed/rpm,n=a.H.length,m=n*2,A=mat(m),b=Float64Array.from([...a.force[0],...a.force[1]],u=>w*w*u);
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    A[i][j]=A[i+n][j+n]=+(i===j)-w*w*a.S[i][j];
    A[i+n][j]=w*a.C[i][j];A[i][j+n]=-A[i+n][j];
  }
  for(let i=0;i<m;i++){
    let r=i;for(let j=i+1;j<m;j++)if(Math.abs(A[j][i])>Math.abs(A[r][i]))r=j;
    if(Math.abs(A[r][i])<1e-10)return null;
    [A[r],A[i]]=[A[i],A[r]];[b[r],b[i]]=[b[i],b[r]];
    for(let j=i+1;j<m;j++){
      const f=A[j][i]/A[i][i];b[j]-=f*b[i];
      for(let k=i+1;k<m;k++)A[j][k]-=f*A[i][k];
    }
  }
  for(let i=m-1;i>=0;i--){
    for(let j=i+1;j<m;j++)b[i]-=A[i][j]*b[j];b[i]/=A[i][i];
  }
  const re=a.expand(b.slice(0,n)),im=a.expand(b.slice(n));
  return a.x.map((x,i)=>({x,amplitude:Math.hypot(re[2*i],im[2*i]),phase:Math.atan2(im[2*i],re[2*i])}));
}
function solve(p){
  const speed=Math.abs(p.rpm??0),count=p.rotorElements??16;
  check(Number.isFinite(speed)&&Number.isInteger(count)&&count>=4&&count<=80,'invalid speed or mesh target');
  const a=assemble(p,count),coarse=assemble(p,Math.floor(count/2)),{x,H,J,C,gravity:f,gyro,speeds}=a;
  const natural=gyro?eigen(H):a.eig,zero=natural.filter(t=>t.val>natural[0].val*1e-11).slice(0,6);
  const hz=zero.map(t=>1/(2*PI*Math.sqrt(t.val)));
  const modes=zero.map(({v,val})=>{
    const q=a.expand(v),y=x.map((_,i)=>q[2*i]),peak=Math.max(...y.map(Math.abs));
    const zeta=dot(v,mv(C,v))/(2*Math.sqrt(val));
    return {x,y:y.map(u=>peak?u/peak:0),zeta,dampedHz:zeta<1?Math.sqrt(1-zeta*zeta)/(2*PI*Math.sqrt(val)):null};
  });
  const nearestRpm=speeds.slice(0,6).reduce((r,s)=>Math.abs(s-speed)<Math.abs(r-speed)?s:r);
  const denom=dot(f,mv(H,f)),trace=H.reduce((s,r,i)=>s+r[i],0);
  const convergencePct=100*Math.abs(coarse.speeds[0]/speeds[0]-1);
  const orbit=response(a,speed),warnings=[];
  if(convergencePct>0.5)warnings.push('Refine mesh: first crossing moved >0.5%.');
  if(a.x.length===coarse.x.length)warnings.push('Mesh unchanged. Raise rotorElements for refinement.');
  if(!orbit&&a.force.some(v=>v.some(Boolean)))warnings.push('Singular forced response near resonance.');
  if(speed>=speeds[Math.min(5,speeds.length-1)])warnings.push('Check higher modes and refine mesh at this speed.');
  if(p.theory==='Timoshenko')warnings.push('Rotor uses Euler–Bernoulli bending without shear flexibility.');
  return {rpm:speeds.slice(0,6),hz,modes,nearestRpm,separationPct:100*(1-speed/nearestRpm),
    rayleighRpm:denom>0?rpm*Math.sqrt(dot(f,f)/denom):null,dunkerleyRpm:rpm/Math.sqrt(trace),
    convergencePct,elements:x.length-1,coarseElements:coarse.x.length-1,gyro,warnings,orbit,
    responseM:orbit?Math.max(...orbit.map(t=>t.amplitude)):null};
}
// Quadratic eigenproblem in reciprocal frequency. B B^T = H in stiffness coordinates.
function sweep(p,speeds){
  check(Array.isArray(speeds)&&speeds.length<=201&&speeds.every(v=>Number.isFinite(v)&&v>=0),'invalid speed grid');
  const a=assemble(p,p.rotorElements??16),n=a.H.length;
  check(n<=110,'reduce sweep mesh');
  const rootMass=eigen(a.H).map(({v,val})=>v.map(t=>t*Math.sqrt(Math.max(0,val))));
  return speeds.map(speed=>{
    const A=mat(2*n);
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      A[i][j]=-speed/rpm*a.J[i][j];A[i+n][j]=A[j][i+n]=rootMass[i][j];
    }
    const lambda=eigen(A).map(t=>t.val);
    const orbit=response(a,speed);
    return {speed,forwardHz:lambda.filter(u=>u>1e-12).slice(0,6).map(u=>1/(2*PI*u)),
      backwardHz:lambda.reverse().filter(u=>u< -1e-12).slice(0,6).map(u=>-1/(2*PI*u)),
      responseM:orbit?Math.max(...orbit.map(t=>t.amplitude)):null};
  });
}
root.Rotor={solve,jeffcott,sweep};
if(typeof module!=='undefined'&&module.exports)module.exports=root.Rotor;
})(globalThis);

