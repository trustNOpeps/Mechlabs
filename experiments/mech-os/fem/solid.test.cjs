const test=require('node:test'), assert=require('node:assert/strict');
const {deck}=require('./solid.js');
const segment=(L,D,d=0)=>({L,D,d,E:200e9,G:80e9,rho:7850});
const pin=x=>({type:'pin',x});
const sample={
  segments:[segment(.08,.04),segment(.16,.06,.02),segment(.08,.04,.01)],
  supports:[pin(0),pin(.32)],
  loads:[{x:0,T:-50},{x:.16,Fx:99,Fy:-500,Fz:35,My:13,Mz:3,T:50}]
};
const near=(a,b,t=1e-7)=>assert.ok(Math.abs(a-b)<t,a+' != '+b);
function parse(text){
  let keyword;
  const nodes=new Map(),elements=[],forces=new Map(),eq=[];
  for(const line of text.trim().split('\n')){
    if(line.startsWith('*')){
      keyword=line.split(',')[0];
      if(keyword==='*EQUATION')eq.push([]);
      continue;
    }
    const [id,...values]=line.split(',').map(Number);
    if(keyword==='*NODE')nodes.set(id,values);
    if(keyword==='*ELEMENT')elements.push(values);
    if(keyword==='*CLOAD'){
      if(!forces.has(id))forces.set(id,[0,0,0]);
      forces.get(id)[values[0]-1]+=values[1];
    }
    if(keyword==='*EQUATION'){assert.ok(values.length<12);eq.at(-1).push(id,...values)}
  }
  return {nodes,elements,forces,eq};
}
function audit(p,level){
  const {nodes,elements,forces,eq}=parse(deck(p,level));
  assert.ok(elements.length>0);
  let volume=0;
  for(const brick of elements){
    assert.equal(new Set(brick).size,8);
    const a=brick.map(id=>nodes.get(id));
    const length=a[4][0]-a[0][0];
    for(let j=0;j<4;j++){
      const [x,y,z]=a[j],[,u,v]=a[(j+1)%4],[,g,h]=a[(j+3)%4];
      assert.ok(length*((u-y)*(h-z)-(v-z)*(g-y))>0,'positive corner Jacobian');
      assert.deepEqual(a[j+4].slice(1),[y,z]);near(a[j+4][0]-x,length);
      volume+=length*(y*v-z*u)/2;
    }
  }
  const exact=p.segments.reduce((v,s)=>v+s.L*Math.PI*(s.D**2-s.d**2)/4,0);
  const angle=2*Math.PI/(16*level);
  near(volume/exact,Math.sin(angle)/angle);
  const dependent=new Set();
  for(const [n,...terms] of eq){
    assert.equal(terms.length,3*n);
    const key=terms[0]+'_'+terms[1];assert.ok(!dependent.has(key));dependent.add(key);
    for(let i=0;i<terms.length;i+=3)assert.ok(nodes.has(terms[i]));
  }
  return {nodes,forces,volume};
}
test('C3D8I stepped shared mesh, pin constraints, resultant wrench and refinement',()=>{
  const {nodes,forces,volume}=audit(sample,1);
  let total=[0,0,0,0,0,0],positive=0;
  for(const [id,[u,v,w]] of forces){
    const [x,y,z]=nodes.get(id);
    if(x>0)positive+=y*w-z*v;
    total=total.map((s,j)=>s+[u,v,w,y*w-z*v,x*v-y*u,x*w-z*u][j]);
  }
  [99,-500,35,0,13-500*.16,3+35*.16].forEach((v,j)=>near(v,total[j]));
  near(positive,50);
  const v2=audit(sample,2).volume; assert.ok(v2>volume && audit(sample,3).volume>v2);
});
test('Solid and tubular cantilevers, clamp and gravity',()=>{
  for(const d of [0,.03]){
    const p={segments:[segment(.32,.05,d)],loads:[{x:.32,Fy:45}],supports:[{x:0,type:'fixed'}],gravity:true};
    const text=deck(p); assert.ok(text.includes('*BOUNDARY')&&text.includes('GRAV'));audit(p,1);
  }
});
test('Unsupported conditions fail closed',()=>{
  for(const changes of [{supports:[pin(0)]},{deltaT:30},{loads:[{x:.2,qy:1}]},{loads:[{x:.1,T:1}]},{segments:[segment(.16,.06,.04),segment(.16,.04)]}])
    assert.throws(()=>deck({...sample,...changes}));
});

