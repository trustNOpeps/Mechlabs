'use strict';
// Section 28 analytical or independently evaluated SI fixtures.
// Absolute and relative tolerances fixed before executing any tests.
const test=require('node:test'), assert=require('node:assert/strict');
const Beam=require('./beam.js'), Strength=require('./strength.js'), Rotor=require('./rotor.js'), Project=require('./project.js');
const atol=1e-11,rtol=1e-9;
function compare(label,actual,expected){
  const error=Math.abs(actual-expected);
  console.log(label+' | actual '+actual+' | reference '+expected+' | abs error '+error);
  assert.ok(Number.isFinite(actual)&&error<=atol+rtol*Math.abs(expected),label);
}
const shaft={L:1,D:0.05,d:0,rho:7850,E:200e9,G:80e9};
const pin=x=>({x,type:'pin'}), clamp=x=>({x,type:'fixed'});
const project=(loads=[],extra={})=>({segments:[shaft],loads,supports:[pin(0),pin(1)],rpm:1000,...extra});
const report=p=>Strength.evaluate(p,Beam.solve(p));
const peak=(r,key)=>Math.max(...r.points.map(a=>Math.abs(a[key])));
const center=[{x:.5,Fy:-1000}], torque=T=>[{x:0,T:-T},{x:1,T}];
const drive={power:1e4,rpm:1500,ratio:1,eta:1,diameter:.2,pressure:20,helix:0,tight:900,slack:300,angle:0,service:1};
const material={Sy:250e6,Sut:500e6,Se:250e6};
const EI=2e11*Math.PI*.05**4/64;
test('B01 center force',()=>{
  const r=Beam.solve(project(center));
  compare('RA N',r.reactions[0].Fy,500);compare('RB N',r.reactions[1].Fy,500);
  compare('M Nm',peak(r,'My'),250);compare('v m',peak(r,'y'),1000/(48*EI));
});
test('B02 eccentric force',()=>{
  const r=Beam.solve(project([{x:.1,Fy:-1000}],{segments:[{...shaft,L:.4}],supports:[pin(0),pin(.4)]}));
  compare('RA N',r.reactions[0].Fy,750);compare('RB N',r.reactions[1].Fy,250);compare('M Nm',peak(r,'My'),75);
});
test('B03 uniform distributed load',()=>{
  const r=Beam.solve(project([{x:0,qy:-1000,end:1}]));
  compare('RA N',r.reactions[0].Fy,500);compare('RB N',r.reactions[1].Fy,500);
  compare('M Nm',peak(r,'My'),125);compare('v m',peak(r,'y'),5000/(384*EI));
});
test('B04 cantilever',()=>{
  const r=Beam.solve(project([{x:1,Fy:-1000}],{supports:[clamp(0)]}));
  compare('R N',r.reactions[0].Fy,1000);compare('M Nm',r.reactions[0].My,1000);
  compare('v m',peak(r,'y'),1000/(3*EI));
});
test('B05 pure torsion',()=>{
  const s=report(project(torque(500)));
  compare('tau MPa',s['Local torsion (MPa)'],16*500/(Math.PI*50**3)*1e3);
  compare('twist rad',s['Twist range (rad)'],500e3*1000/(8e4*Math.PI*50**4/32));
});
test('B06 pure bending',()=>{
  const s=report(project([{x:0,My:-500},{x:1,My:500}]));
  compare('sigma MPa',s['Nominal bending (MPa)'],32*500e3/(Math.PI*50**3));
});
test('B07 combined surface stress',()=>{
  const s=report(project([...torque(50*Math.PI*50**3/16/1000),{x:1,Fx:100*Math.PI*25**2}]));
  compare('von Mises MPa',s['Surface von Mises (MPa)'],132.28756555322954);
});
test('B08 hollow section',()=>{
  const a=Beam.solve(project([],{segments:[{...shaft,D:.06,d:.04}]})).points[0];
  compare('A mm2',a.A*1e6,Math.PI*500);compare('I mm4',a.I*1e12,Math.PI*162500);
  compare('J mm4',a.J*1e12,Math.PI*325000);
});
test('B09 power to torque',()=>compare('T Nm',Project.drive(drive).T,63.66197723675813));
test('B10 Modified Goodman',()=>compare('n',1/Strength.fatigue(100e6,50e6,material).Goodman,2));
test('B11 Soderberg',()=>compare('n',1/Strength.fatigue(100e6,50e6,material).Soderberg,5/3));
test('B12 ball bearing basic rating life',()=>{
  const s=report(project([{x:.5,Fy:-6000}],{design:{C:30000,exponent:3,X:1,Y:0}}));
  compare('P N',s['Bearing P (N)'],3000);
  compare('L10 million rev',s['Bearing L10 (Mrev)'],1000);
  compare('L10 h',s['Bearing L10 (h)'],16666.666666666668);
});
test('B13 tangential force',()=>compare('Ft N',Project.drive({...drive,power:5000*Math.PI}).Ft,1000));
test('B14 free thermal expansion',()=>{
  const p=project([],{segments:[{...shaft,alpha:12e-6}],deltaT:50});
  compare('expansion mm',Beam.solve(p).points.at(-1).u*1000,.6);
});
test('B15 shaft mass',()=>compare('mass kg',Beam.solve(project()).mass,7850*Math.PI*.025**2));
test('B16 Jeffcott single disc, 1 mm static sag',()=>{
  const m=Rotor.jeffcott(.001);
  compare('omega rad/s',m.omega,Math.sqrt(9806.65));
  compare('speed rpm',m.rpm,60*Math.sqrt(9806.65)/(2*Math.PI));
});
test('B17 fixed ends',()=>{
  const r=Beam.solve(project(center,{supports:[clamp(0),clamp(1)]}));
  r.reactions.forEach(b=>{compare('R N',b.Fy,500);compare('|M| Nm',Math.abs(b.My),125)});
  compare('midspan M Nm',r.points.find(a=>a.x===.5).My,125);compare('v m',peak(r,'y'),1000/(192*EI));
});
test('B18 two-plane resultant recovered through surface stress',()=>{
  const s=report(project([{x:.5,Fy:-1200,Fz:-1600}]));
  compare('M Nm',s['Nominal bending (MPa)']*Math.PI*50**3/32000,500);
});
test('B19 Miner damage',()=>compare('damage',Project.damage([{n:1e5,N:1e6},{n:2e5,N:5e5}]),.5));
test('B20 equivalent loads and dimensions',()=>{
  const u=Project.units;
  for(const [name,x,D,f,l,F] of [['N/mm',1000,50,1000,u.mm,u.N],['kN/m',1,.05,1,u.m,u.kN],
    ['SI',1,.05,1000,1,1],['lbf/in',39.37007874015748,1.968503937007874,224.8089430997105,u.in,u.lbf]]){
    const L=x*l;
    const r=Beam.solve(project([{x:L/2,Fy:-f*F}],{segments:[{...shaft,L,D:D*l}],supports:[pin(0),pin(L)]}));
    compare(name+' reaction N',r.reactions[0].Fy,500);
    compare(name+' deflection m',peak(r,'y'),1000/(48*EI));
  }
});
