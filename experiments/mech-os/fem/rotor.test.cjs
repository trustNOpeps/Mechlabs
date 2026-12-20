const {test}=require('node:test'),assert=require('node:assert/strict');
const rotor=require('./rotor.js');
const E=2e11,rho=7850,D=.05,pi=Math.PI,I=pi*D**4/64;
const shaft={segments:[{L:1,E,D,rho}],supports:[{type:'pin',x:0},{type:'pin',x:1}],rpm:1200};
const near=(a,b,tol=1e-8)=>assert.ok(Math.abs(a/b-1)<tol,a+' vs '+b);
test('16 Jeffcott gravity benchmark and separate FE massless central disc',()=>{
  const j=rotor.jeffcott(.001);near(j.rpm,945.65281526);near(j.omega,99.02853124);
  const mass=48*E*I*.001/9.80665;
  const p={...shaft,segments:[{L:1,E,D,rho:0}],loads:[{x:.5,mass,unbalance:.002}]};
  const r=rotor.solve(p);near(r.rpm[0],j.rpm);near(r.rayleighRpm,j.rpm);near(r.dunkerleyRpm,j.rpm);
  const w=40*pi;
  near(r.responseM,Math.abs(.002*w*w/(48*E*I-mass*w*w)));
  assert.equal(rotor.solve({...p,rpm:j.rpm}).responseM,null);
});
test('uniform simply supported modes, bounds and mesh refinement',()=>{
  const a=rotor.solve(shaft),b=rotor.solve({...shaft,rotorElements:32});
  const hz=pi/2*Math.sqrt(E*I/(rho*pi*D*D/4));
  near(a.hz[0],hz,2e-6);near(a.hz[1],4*hz,2e-5);
  assert.ok(a.dunkerleyRpm<a.rpm[0]&&a.rayleighRpm>a.rpm[0]);
  assert.ok(b.convergencePct<a.convergencePct);
  near(Math.abs(a.modes[0].y[8]),1);
});
test('cantilever frequency and independent Campbell crossing',()=>{
  const p={...shaft,supports:[{type:'fixed',x:0}]};
  near(rotor.solve(p).hz[0],1.8751040687**2/(2*pi)*Math.sqrt(E*I/(rho*pi*D*D/4)),1e-6);
  const g={...p,rotary:true,loads:[{mass:4,Ip:.04,Id:.023,x:1}]};
  const r=rotor.solve(g),[z,o]=rotor.sweep(g,[0,r.rpm[0]]);
  near(z.backwardHz[0],r.hz[0]);near(o.forwardHz[0],r.rpm[0]/60);
  assert.ok(o.backwardHz[0]<r.hz[0]&&r.hz[0]<o.forwardHz[0]);
});
test('spring damping and phase cancellation',()=>{
  const p={...shaft,supports:[0,1].map(x=>({x,type:'spring',k:5e6,c:200})),loads:[{x:.5,unbalance:.001},{x:.5,unbalance:.001,phase:pi}]};
  const r=rotor.solve(p);
  assert.ok(r.modes[0].zeta>0&&r.modes[0].dampedHz<r.hz[0]&&r.responseM<1e-16);
});
test('invalid constraints, disc, bore and input speed',()=>{
  assert.throws(()=>rotor.solve({...shaft,supports:[shaft.supports[0]]}));
  assert.throws(()=>rotor.solve({...shaft,loads:[{x:1,mass:-1}]}));
  assert.throws(()=>rotor.solve({...shaft,segments:[{L:1,E,D,d:D,rho}]}));
  assert.throws(()=>rotor.solve({...shaft,rpm:Infinity}));
});
test('Rayleigh beam with spin inertia against closed-form sine mode',()=>{
  const p={...shaft,rotary:true,rotorElements:32};
  const k=pi**4*E*I,m=rho*pi*D*D/4,mr=rho*I*pi*pi;
  const r=rotor.solve(p);
  near(r.hz[0],Math.sqrt(k/(m+mr))/(2*pi),2e-7);
  near(r.rpm[0],Math.sqrt(k/(m-mr))*30/pi,2e-7);
  const [row]=rotor.sweep(p,[p.rpm]),g=2*mr*40*pi;
  near(row.forwardHz[0],(Math.sqrt(g*g+4*(m+mr)*k)+g)/(4*pi*(m+mr)),2e-7);
  near(row.backwardHz[0],(Math.sqrt(g*g+4*(m+mr)*k)-g)/(4*pi*(m+mr)),2e-7);
});
test('complex synchronous response with parallel support dampers',()=>{
  const p={...shaft,segments:[{L:1,E,D,rho:0}],supports:[0,1].map(x=>({x,type:'spring',k:2e6,c:1500})),loads:[{x:.5,mass:10,unbalance:.001}]};
  const w=40*pi,K=48*E*I,a=4e6,b=w*3000;
  const ar=1/K+a/(a*a+b*b),ai=-b/(a*a+b*b);
  const expected=.001*w*w*Math.hypot(ar,ai)/Math.hypot(1-10*w*w*ar,10*w*w*ai);
  near(rotor.solve(p).responseM,expected);
});
