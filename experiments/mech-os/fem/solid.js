// Structured conforming C3D8I extrusion, SI, CalculiX static analysis.
// The ring at every distinct diameter is continuous through all adjacent zones.
(function(root){
'use strict';
function deck(p,refine=1){
  const insist=(ok,msg)=>{if(!ok)throw Error('CalculiX: '+msg)};
  const {segments:segs,supports,loads=[]}=p;
  insist([1,2,3].includes(refine),'use refinement level 1, 2 or 3');
  insist(segs.length>0&&segs.length<=32&&loads.length<=100&&supports.length<=32,'check model size');
  insist(!p.deltaT,'remove thermal strain for this mechanical deck');
  const fixed=supports[0]?.type==='fixed';
  insist(fixed||supports.length>=2,'use two pins or a fixed first support');
  const round=x=>+x.toFixed(12);
  let L=0, last;
  const X=[0],radii=new Set();
  const zones=segs.map(({D,d=0,L:l,E,G,rho})=>{
    const nu=E/(2*G)-1;
    insist([D,d,l,E,G,rho].every(Number.isFinite)&&l>1e-8&&D-d>1e-8&&d>=0&&E>0&&rho>0&&nu>-.95&&nu<.49,'check isotropic properties and dimensions');
    if(last)insist(Math.min(last.D,D)>Math.max(last.d,d),'disconnected segments');
    L=round(L+l);X.push(L);radii.add(D/2);if(d)radii.add(d/2);
    return last={D,d,E,nu,rho,end:L};
  });
  const supportXs=new Set();
  supports.forEach((s,i)=>{
    insist((s.type==='pin'||(!i&&fixed))&&!(s.y||s.z||s.sy||s.sz||s.kr),'use stationary pins or one clamp as first support');
    insist(!supportXs.has(round(s.x)),'duplicate support');supportXs.add(round(s.x));
  });
  for(const {x} of [...supports,...loads]){
    insist(Number.isFinite(x)&&x>=0&&round(x)<=L,'station outside shaft');X.push(round(x));
  }
  let sum=0;
  for(const l of loads){
    insist(!l.qy&&!l.qz&&!l.qyEnd&&!l.qzEnd&&!l.unbalance,'use static point loads, moments, mass or gravity only');
    insist(['Fx','Fy','Fz','My','Mz','T','mass'].every(k=>Number.isFinite(l[k]??0))&&(l.mass??0)>=0,'invalid load');
    sum+=l.T??0;
  }
  insist(Math.abs(sum)<1e-7,'supply balanced torques');
  const cuts=[...new Set(X)].sort((a,b)=>a-b);
  const raw=[...radii].sort((a,b)=>a-b);
  const m=4*refine, n=4*m;
  const R=[];
  for(const r of raw){
    const prev=R.at(-1)??0;
    insist(r-prev>1e-9,'merge nearly coincident radii');
    const count=2*refine;
    for(let j=1;j<=count;j++)R.push(j===count?r:prev+(r-prev)*j/count);
  }
  const out=['*HEADING','MECH.OS SI m N Pa kg - verify convergence and support idealization','*NODE, NSET=ALLN'];
  const elements=[],nodes=new Map(),planes=new Map();
  const num=x=>x.toExponential(10);
  let nodeCount=0,elemCount=0;
  const angles=Array.from({length:n},(_,j)=>{
    const a=(j-m/2)*2*Math.PI/n;
    return [Math.cos(a),Math.sin(a)].map(x=>Math.abs(x)<1e-12?0:x);
  });
  function slice(x,s){
    if(!planes.has(x))planes.set(x,{ids:new Set(),r:Infinity});
    const plane=planes.get(x);
    function node(key,y,z){
      const id=x+'_'+key;
      if(!nodes.has(id)){
        insist(++nodeCount<=120000,'mesh limit exceeded, simplify or coarsen');
        nodes.set(id,nodeCount);out.push([nodeCount,num(x),num(y),num(z)].join(','));
        plane.ids.add(nodeCount);
      }
      return nodes.get(id);
    }
    const quads=[];
    let prev=[];
    if(!s.d){
      const grid=(i,j)=>node('g'+i+'_'+j,(i/m-.5)*R[0],(j/m-.5)*R[0]);
      for(let i=0;i<m;i++)for(let j=0;j<m;j++)quads.push([grid(i,j),grid(i+1,j),grid(i+1,j+1),grid(i,j+1)]);
      // Counter-clockwise from (+y,-z).
      for(let i=0;i<m;i++)prev.push(grid(m,i));
      for(let i=0;i<m;i++)prev.push(grid(m-i,m));
      for(let i=0;i<m;i++)prev.push(grid(0,m-i));
      for(let i=0;i<m;i++)prev.push(grid(i,0));
    }
    R.forEach((r,j)=>{
      if(r<s.d/2||r>s.D/2)return;
      const ring=angles.map(([c,t],i)=>node('r'+j+'_'+i,r*c,r*t));
      if(prev.length)for(let i=0;i<n;i++){
        const k=(i+1)%n;
        quads.push([prev[i],ring[i],ring[k],prev[k]]);
      }
      prev=ring;
    });
    if(s.D/2<plane.r){plane.r=s.D/2;plane.ring=prev}
    return quads;
  }
  for(let j=1;j<cuts.length;j++){
    const a=cuts[j-1],b=cuts[j],z=zones.findIndex(s=>s.end>=b),s=zones[z];
    const steps=Math.max(2,Math.ceil((b-a)*refine*3/s.D));
    insist(steps<3000&&b-a>1e-9,'check aspect ratio and station spacing');
    elements.push('*ELEMENT, TYPE=C3D8I, ELSET=ZONE'+z);
    let base=slice(a,s);
    for(let i=1;i<=steps;i++){
      const next=slice(i===steps?b:round(a+(b-a)*i/steps),s);
      base.forEach((q,k)=>elements.push([++elemCount,...q,...next[k]].join(',')));
      base=next;
    }
  }
  for(const line of elements)out.push(line);
  zones.forEach(({E,rho,nu},i)=>out.push('*MATERIAL, NAME=MAT'+i,'*ELASTIC',num(E)+','+num(nu),'*DENSITY',num(rho),'*SOLID SECTION, ELSET=ZONE'+i+', MATERIAL=MAT'+i));
  function equation(terms){
    out.push('*EQUATION',String(terms.length));
    for(let i=0;i<terms.length;i+=4)out.push(terms.slice(i,i+4).flat().join(','));
  }
  supports.forEach((s,i)=>{
    const {ring,ids}=planes.get(round(s.x));
    if(s.type==='fixed'){
      out.push('*BOUNDARY');for(const id of ids)out.push(id+',1,3');
      return;
    }
    // Averages block translation, leaving bending free. Pick a dependent
    // coordinate with zero tangential weight so twist does not reference it.
    for(const dir of (i===0||s.axial?[1,2,3]:[2,3])){
      const pivot=dir===3?3*m/2:m/2;
      equation(ring.map((_,j)=>[ring[(j+pivot)%n],dir,1]));
    }
    if(i===0){
      const terms=[];
      ring.forEach((id,j)=>{
        const [c,t]=angles[j];
        if(t)terms.push([id,2,num(-t)]);
        if(c)terms.push([id,3,num(c)]);
      });
      equation(terms.sort((a,b)=>Math.abs(b[2])-Math.abs(a[2])));
    }
  });
  const forces=new Map();
  for(const {x,Fx=0,Fy=0,Fz=0,T=0,My=0,Mz=0,mass=0} of loads){
    const {ring,r}=planes.get(round(x));
    ring.forEach((id,i)=>{
      const [c,t]=angles[i];
      const f=[Fx-2*(My*c+Mz*t)/r,Fy-9.80665*mass-T*t/r,Fz+T*c/r];
      f.forEach((value,k)=>{
        const key=id+','+(k+1);
        forces.set(key,(forces.get(key)??0)+value/n);
      });
    });
  }
  out.push('*STEP','*STATIC');
  if([...forces.values()].some(Boolean)){
    out.push('*CLOAD');
    for(const [key,v] of forces)if(v)out.push(key+','+num(v));
  }
  if(p.gravity){
    out.push('*DLOAD');zones.forEach((s,i)=>out.push('ZONE'+i+',GRAV,9.80665,0.,-1.,0.'));
  }
  out.push('*NODE FILE','U,RF','*EL FILE','S,E','*END STEP','');
  return out.join('\n');
}
root.Solid={deck};
if(typeof module!=='undefined'&&module.exports)module.exports=root.Solid;
})(globalThis);

