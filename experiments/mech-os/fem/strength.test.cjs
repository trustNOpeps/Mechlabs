const test=require('node:test'),assert=require('node:assert/strict');
const S=require('./strength.js'),{solve}=require('./beam.js');
const L=1,D=.03,E=2e11,G=8e10,rho=7850;
const seg={L,D,d:0,E,G,rho};
const model={rpm:1000,segments:[seg],supports:[{type:'pin',x:0},{type:'pin',x:L}],loads:[{x:.5,Fy:-1000}],gravity:false};
const evaluate=p=>S.evaluate(p,solve(p));
const near=(a,b)=>assert.ok(Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(b)),a+' vs '+b);
test('Central bending, shear, life and reaction',()=>{
  const r=evaluate(model),sig=32*250/(Math.PI*D**3);
  near(r['Surface von Mises (MPa)'],sig/1e6);
  near(r['Transverse web shear (MPa)'],16*500/(3*Math.PI*D**2)/1e6);
  near(r['Goodman factor'],S.defaults.Se/sig);
  near(r['Critical x (mm)'],500);
  near(r['Bearing L10 (h)'],40**3*1e6/60000);
  near(r['Bearing static factor'],20);
  near(r['Euler load (N)'],Math.PI**3*D**4*E/64);
});
test('Notch only acts where specified, q affects alternating load',()=>{
  const p={...model,design:{Kt:3,q:0,notchX:0}};
  near(evaluate(p)['Yield factor'],evaluate(model)['Yield factor']);
  p.design.notchX=.5;
  near(evaluate(p)['Yield factor'],evaluate(model)['Yield factor']/3);
  near(evaluate(p)['Goodman factor'],evaluate(model)['Goodman factor']);
  p.design.notchX=.30123;
  assert.throws(()=>evaluate(p));
});
test('Torsion of tube, key pressure, principal stress, cost',()=>{
  const p={...model,segments:[{...seg,d:D/2}],loads:[{x:0,T:90},{x:L,T:-90}],design:{priceKg:2,hourly:100,minutes:30,allowPressure:100e6,allowShear:50e6}};
  const r=evaluate(p),tau=16*90/(Math.PI*D**3*(1-1/16));
  near(r['Principal 1 (MPa)'],tau/1e6);
  near(r['Principal 3 (MPa)'],-tau/1e6);
  near(r['Surface von Mises (MPa)'],Math.sqrt(3)*tau/1e6);
  near(r['Surface Tresca (MPa)'],2*tau/1e6);
  near(r['Tooth shear (MPa)'],15);near(r['Flank pressure (MPa)'],37.5);
  near(r['Required engagement (mm)'],15);
  near(r['Direct cost'],solve(p).mass*2+50);
});
test('Thermal compression and column factor',()=>{
  const p={...model,loads:[],design:{deltaT:20,restraint:1}};
  const r=evaluate(p);
  near(r['Nominal axial (MPa)'],-48);
  near(r['Euler factor'],r['Euler load (N)']/(48e6*Math.PI*D**2/4));
  assert.throws(()=>evaluate({...p,design:{q:2}}));
  assert.equal(evaluate({...p,segments:[{...seg,D:.2}]})['Euler load (N)'],undefined);
});
test('Finite life interpolation, no extrapolation, cycle extraction, Miner',()=>{
  const sn=[[1e3,200e6],[1e5,50e6]];
  near(S.lifeCurve(sn)(100e6),1e4);
  assert.throws(()=>S.lifeCurve(sn)(30e6));
  const blocks=S.rainflow([-1e8,0,1e8,1e8,0,-1e8]);
  near(S.damage(blocks,sn,400e6).total,1e-4);
  assert.deepEqual(S.rainflow([0,5,2,6])[0],{amplitude:1.5,mean:3.5,count:1});
  near(evaluate({...model,design:{sn}})['S-N hours'],S.lifeCurve(sn)(32*250/(Math.PI*D**3))/60000);
});
test('Re-solved discrete mass optimum and infeasible load',()=>{
  const opt=S.optimize(model,solve);
  assert.ok(opt&&opt.summary['Deflection (mm)']<=1);
  near(solve(opt.project).mass,opt.mass);
  assert.equal(S.optimize({...model,design:{maxDeflection:1e-12}},solve),null);
});
test('Alternating torsion and repeated normal stress endpoints',()=>{
  const t=S.cycle({normal1:0,normal2:0,shear1:-20e6,shear2:20e6},{Kts:2,qs:.5});
  near(t.alt,Math.sqrt(3)*30e6);near(t.mean,0);near(t.peak,Math.sqrt(3)*40e6);
  const n=S.cycle({normal1:100e6,normal2:0,shear1:0,shear2:0});
  near(n.usage.Goodman,50/150+50/450);
  near(n.usage.Soderberg,50/150+50/250);
  near(n.usage.Elliptic,Math.hypot(50/150,50/250));
  const k=1/n.usage.Gerber;
  near(k*50/150+(k*50/450)**2,1);
});
