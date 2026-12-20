'use strict';
const {solve}=require('./beam.js');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const E=2e11,G=8e10,D=.05,rho=7800,A=Math.PI*D**2/4,I=Math.PI*D**4/64,J=2*I;
const seg={D,L:1,E,G,rho},pin=x=>({type:'pin',x}),fixed=x=>({type:'fixed',x});
function run(loads,params={}){return solve({segments:[seg],supports:[pin(0),pin(1)],loads,...params})}
function near(x,y,tol=1e-9){
  assert.ok(Math.abs(x-y)<tol*Math.max(1e-5,Math.abs(y)),x+' ≠ '+y);
}
const peak=(r,k)=>Math.max(...r.points.map(z=>Math.abs(z[k])));
test('01 midpoint force, exact jump, reactions, curvature and deflection',()=>{
  const r=run([{x:.5,Fy:-1000}]);
  r.reactions.forEach(a=>near(a.Fy,500));
  near(peak(r,'My'),250);near(peak(r,'y'),1000/(48*E*I));
  const [a,b]=r.points.filter(a=>a.x===.5);
  near(a.Vy,500);near(b.Vy,-500);near(a.y,b.y);near(a.sy,b.sy);
});
test('02 off-center force on 400 mm span and stationary point',()=>{
  const r=run([{x:.1,Fy:-1000}],{segments:[{...seg,L:.4}],supports:[pin(0),pin(.4)]});
  near(r.reactions[0].Fy,750);near(r.reactions[1].Fy,250);near(peak(r,'My'),75);
  const max=r.points.reduce((a,b)=>a.y<b.y?a:b);
  near(max.x,.4-Math.sqrt((.4**2-.1**2)/3));
});
test('03 continuous UDL with no internal node, exact load bubble',()=>{
  const r=run([{x:0,end:1,qy:-1000}]);
  r.reactions.forEach(a=>near(a.Fy,500));near(peak(r,'My'),125);near(peak(r,'y'),5000/(384*E*I));
});
test('04 cantilever combined two-plane tip forces',()=>{
  const r=run([{x:1,Fy:-1000,Fz:300}],{supports:[fixed(0)]});
  near(r.reactions[0].Fy,1000);near(r.reactions[0].My,1000);near(r.reactions[0].Mz,-300);
  near(peak(r,'y'),1000/(3*E*I));near(peak(r,'z'),300/(3*E*I));
});
test('05 signed torsion and axial deformation',()=>{
  const r=run([{x:0,T:-500},{x:1,T:500,Fx:320}]);
  near(r.points.at(-1).twist,500/(G*J));near(r.points.at(-1).u,320/(E*A));
  near(r.points[0].T*D/(2*J),16*500/(Math.PI*D**3));
  near(r.reactions[0].Fx,-320);near(r.points[0].N,320);
});
test('06 pure bending under opposing couples',()=>{
  const r=run([{x:0,My:-500},{x:1,My:500}]);
  for(const a of r.points) near(a.My*D/(2*a.I),32*500/(Math.PI*D**3));
});
test('08 annulus, mass, polar inertia, segment properties and torque discontinuity',()=>{
  const s={...seg,D:.06,d:.04,L:.5},a=Math.PI*(.03**2-.02**2),i=Math.PI*(.03**4-.02**4)/4;
  const r=run([{x:0,T:-600},{x:.5,T:400},{x:1,T:200}],{segments:[s,{...seg,L:.5}]});
  near(r.points[0].A,a);near(r.points[0].I,i);near(r.points[0].J,2*i);near(r.mass,rho*(a+A)/2);
  near(r.polarInertia,rho*(i+I));near(r.points.at(-1).twist,300/(2*i*G)+100/(G*J));
});
test('14 free thermal expansion and fully restrained stress',()=>{
  const p={segments:[{...seg,alpha:12e-6}],deltaT:50};
  near(run([],p).points.at(-1).u,.0006);
  const r=run([],{...p,supports:[pin(0),{...pin(1),axial:true}]});
  near(r.points[0].N/A,-120e6);near(r.points.at(-1).u,0);
});
test('triangular load over a partial span, overhang, attached weight',()=>{
  const r=run([{x:.5,end:1,qzEnd:600},{x:1,mass:5}],{supports:[pin(.25),pin(.75)]});
  near(r.reactions[1].Fz,-150*(5/6-.25)/.5);near(r.reactions[1].Fy,5*9.80665*1.5);
  near(r.reactions[0].Fy,-5*9.80665*.5);
});
test('indeterminate two-span beam with self-weight',()=>{
  const r=run([],{supports:[pin(0),pin(.5),pin(1)],gravity:true});
  near(r.reactions[1].Fy,5/8*rho*A*9.80665);near(r.reactions[0].Fy,3/16*rho*A*9.80665);
});
test('spring reaction via compatibility and fixed-fixed midpoint',()=>{
  const k=1e6;
  const r=run([{x:.5,Fy:-1000}],{supports:[pin(0),{x:.5,type:'spring',k},pin(1)]});
  near(r.reactions[1].Fy,1000*k/(48*E*I+k));
  near(peak(run([{x:.5,Fy:-1000}],{supports:[fixed(0),fixed(1)]}),'y'),1000/(192*E*I));
});
test('Timoshenko beam tip load adds shear compliance without locking',()=>{
  const kappa=.87;
  const r=run([{x:1,Fy:1000}],{segments:[{...seg,kappa}],supports:[fixed(0)],theory:'Timoshenko'});
  near(r.points.at(-1).y,1000/(3*E*I)+1000/(kappa*G*A));
});
test('exact element refinement and energy identity under midpoint force',()=>{
  for(const n of [1,2,4,8,16,32]){
    const r=run([{x:.5,Fy:-1000}],{segments:Array.from({length:n},()=>({...seg,L:1/n}))});
    near(peak(r,'y'),1000/(48*E*I),1e-7);
    const half=r.points.find(a=>a.x===.5);
    near(-half.y*1000/2,2*500**2*.5**3/(6*E*I),1e-7);
  }
});
test('prescribed settlement produces straight chord on simple supports',()=>{
  const r=run([],{supports:[pin(0),{...pin(1),y:-.001}]});
  near(r.points[60].y,-.0005);near(r.points[60].sy,-.001);
});
test('invalid geometry, load domain, singular systems, unbalanced torque rejected',()=>{
  for(const p of [{supports:[pin(0)]},{supports:[pin(.5),pin(.5)]},{segments:[{...seg,d:D}]},
    {segments:[{...seg,L:NaN}]},{loads:[{x:.5,T:1}]},{loads:[{x:1.1}]},{loads:[{x:.5,qy:10,end:.4}]},
    {loads:[{x:0,Fy:Infinity}]},{theory:'Timoshenko'}]) assert.throws(()=>run([],p));
});
test('stepped cantilever with independently varying EI via virtual work',()=>{
  const s1={...seg,L:.4},s2={...seg,L:.6,D:.04,E:70e9};
  const r=run([{x:1,Fy:100}],{segments:[s1,s2],supports:[fixed(0)]});
  const expected=100/3*((1-.6**3)/(E*I)+.6**3/(70e9*Math.PI*.04**4/64));
  near(r.points.at(-1).y,expected);
  near(r.surfaceArea,Math.PI*(.05*.4+.04*.6+.05**2/2));
  assert.throws(()=>run([],{segments:[{...s1,d:.041},s2]}),/annuli/);
});
test('linear response invariants and mirrored supports',()=>{
  const result=(force,station,dia=D)=>run([{x:station,Fy:force}],{segments:[{...seg,D:dia}]});
  const ref=result(400,.333),y=peak(ref,'y');
  near(peak(result(800,.333),'y'),2*y);
  near(result(-400,.333).reactions[0].Fy,-ref.reactions[0].Fy);
  near(result(400,.667).reactions[1].Fy,ref.reactions[0].Fy);
  near(peak(result(400,.333,2*D),'y'),y/16);
  near(peak(result(0,.333),'y'),0);
});
test('multiple axial constraints and arbitrary twist datum',()=>{
  const r=run([{x:.25,Fx:400},{x:0,T:-100},{x:1,T:100}],{supports:[pin(1),{...pin(0),axial:true}]});
  near(r.reactions[0].Fx,-100);near(r.reactions[1].Fx,-300);
  near(r.points.at(-1).u,0);near(r.points.at(-1).twist,0);near(r.points[0].twist,-100/(G*J));
});
